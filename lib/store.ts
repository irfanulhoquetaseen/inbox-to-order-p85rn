import { fixtureWorkspace, type Workspace } from "./domain";

/**
 * One Store interface. Every mutation is a pure-ish function applied to a cloned
 * workspace inside ONE atomic transaction (IndexedDB readwrite tx / in-memory lock).
 * If the mutator throws, nothing is written.
 */
export interface Store {
  readonly kind: "indexeddb" | "memory";
  readonly label: string;
  load(): Promise<Workspace>;
  transact<T>(mutator: (ws: Workspace) => T): Promise<{ ws: Workspace; result: T }>;
  reset(): Promise<Workspace>;
  replace(ws: Workspace): Promise<void>;
  subscribe(cb: (ws: Workspace) => void): () => void;
}

export class MemoryStore implements Store {
  readonly kind = "memory" as const;
  readonly label = "In-memory (tests)";
  private ws: Workspace;
  private subs = new Set<(ws: Workspace) => void>();
  private chain: Promise<unknown> = Promise.resolve();
  constructor(sessionId = "test-session") { this.ws = fixtureWorkspace(sessionId); }
  async load() { return structuredClone(this.ws); }
  transact<T>(mutator: (ws: Workspace) => T) {
    const run = async () => {
      const draft = structuredClone(this.ws);
      const result = mutator(draft); // throws → original untouched
      this.ws = draft;
      this.subs.forEach((s) => s(structuredClone(draft)));
      return { ws: structuredClone(draft), result };
    };
    const p = this.chain.then(run, run);
    this.chain = p.catch(() => undefined);
    return p;
  }
  async reset() { this.ws = fixtureWorkspace(this.ws.sessionId); return structuredClone(this.ws); }
  async replace(ws: Workspace) { this.ws = structuredClone(ws); }
  subscribe(cb: (ws: Workspace) => void) { this.subs.add(cb); return () => { this.subs.delete(cb); }; }
}
