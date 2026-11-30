"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Workspace } from "@/lib/domain";
import type { Store } from "@/lib/store";
import { IndexedDbStore } from "@/lib/store-idb";

export interface AiStatus { mode: "live" | "rules"; provider: string; reason?: string }
interface Ctx {
  ws: Workspace | null; store: Store | null; ai: AiStatus;
  mutate: <T>(fn: (ws: Workspace) => T) => Promise<T>;
  reset: () => Promise<void>; lang: "bn" | "en"; setLang: (l: "bn" | "en") => void;
  setAi: (a: AiStatus) => void;
}
const WorkspaceCtx = createContext<Ctx | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store | null>(null);
  const [ws, setWs] = useState<Workspace | null>(null);
  const [ai, setAi] = useState<AiStatus>({ mode: "rules", provider: "rules" });
  const [lang, setLangState] = useState<"bn" | "en">("bn");
  useEffect(() => {
    const s = new IndexedDbStore();
    setStore(s);
    s.load().then(setWs);
    const unsub = s.subscribe(setWs);
    try { const l = localStorage.getItem("ito-lang"); if (l === "en" || l === "bn") setLangState(l); } catch {}
    fetch("/api/health").then((r) => r.json()).then((h) => setAi({ mode: h.aiMode, provider: h.provider })).catch(() => {});
    return unsub;
  }, []);
  const mutate = useCallback(async <T,>(fn: (w: Workspace) => T) => {
    if (!store) throw new Error("Store not ready");
    const { ws: next, result } = await store.transact(fn);
    setWs(next);
    return result;
  }, [store]);
  const reset = useCallback(async () => { if (store) setWs(await store.reset()); }, [store]);
  const setLang = (l: "bn" | "en") => { setLangState(l); try { localStorage.setItem("ito-lang", l); } catch {} };
  const value = useMemo(() => ({ ws, store, ai, mutate, reset, lang, setLang, setAi }), [ws, store, ai, mutate, reset, lang]);
  return <WorkspaceCtx.Provider value={value}>{children}</WorkspaceCtx.Provider>;
}

export function useWorkspace(): Ctx {
  const c = useContext(WorkspaceCtx);
  if (!c) throw new Error("useWorkspace outside provider");
  return c;
}
