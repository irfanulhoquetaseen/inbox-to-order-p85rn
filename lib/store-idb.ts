"use client";
import { fixtureWorkspace, rid, type Workspace } from "./domain";
import type { Store } from "./store";

const DB_NAME = "inbox-to-order";
const STORE = "workspace";
const KEY = "current";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => { req.result.createObjectStore(STORE); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/**
 * IndexedDB adapter: the whole workspace (orders, stock, payments, audit…) lives in one
 * record, and every mutation reads + writes it inside ONE readwrite transaction, so
 * order, stock, payment and audit are committed together or not at all. IndexedDB
 * serialises overlapping readwrite transactions on the same store, which also makes
 * two tabs racing for the last unit safe. Tabs share the workspace and are notified
 * through BroadcastChannel.
 */
export class IndexedDbStore implements Store {
  readonly kind = "indexeddb" as const;
  readonly label = "This browser's demo (IndexedDB)";
  private dbp = openDb();
  private subs = new Set<(ws: Workspace) => void>();
  private bc = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("ito-sync") : null;
  constructor() {
    if (this.bc) this.bc.onmessage = () => { this.load().then((ws) => this.subs.forEach((s) => s(ws))); };
  }
  private emit(ws: Workspace) { this.subs.forEach((s) => s(ws)); this.bc?.postMessage("changed"); }

  async load(): Promise<Workspace> {
    const db = await this.dbp;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      const os = tx.objectStore(STORE);
      const g = os.get(KEY);
      let ws: Workspace;
      g.onsuccess = () => {
        ws = g.result as Workspace | undefined ?? fixtureWorkspace(rid("S-", 12));
        if (!g.result) os.put(ws, KEY);
      };
      tx.oncomplete = () => resolve(ws);
      tx.onerror = () => reject(tx.error);
    });
  }

  async transact<T>(mutator: (ws: Workspace) => T): Promise<{ ws: Workspace; result: T }> {
    const db = await this.dbp;
    const out = await new Promise<{ ws: Workspace; result: T }>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      const os = tx.objectStore(STORE);
      const g = os.get(KEY);
      let ws: Workspace; let result: T; let err: unknown;
      g.onsuccess = () => {
        try {
          ws = structuredClone(g.result as Workspace | undefined ?? fixtureWorkspace(rid("S-", 12)));
          result = mutator(ws);
          os.put(ws, KEY);
        } catch (e) { err = e; tx.abort(); }
      };
      tx.oncomplete = () => resolve({ ws, result });
      tx.onabort = () => reject(err ?? tx.error);
      tx.onerror = () => reject(err ?? tx.error);
    });
    this.emit(out.ws);
    return out;
  }

  async reset(): Promise<Workspace> {
    const cur = await this.load();
    const fresh = fixtureWorkspace(cur.sessionId);
    await this.replace(fresh);
    return fresh;
  }
  async replace(ws: Workspace): Promise<void> {
    const db = await this.dbp;
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(ws, KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    this.emit(ws);
  }
  subscribe(cb: (ws: Workspace) => void) { this.subs.add(cb); return () => { this.subs.delete(cb); }; }
}
