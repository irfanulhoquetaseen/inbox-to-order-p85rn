"use client";
import PageHeader from "@/components/PageHeader";
import { useMemo, useState } from "react";
import { useWorkspace } from "@/components/useWorkspace";
import ResetButton from "@/components/ResetButton";
import { variantLabel } from "@/lib/domain";
import { LIVE_SAMPLES, MAX_COMMENT, draftLiveClaim, projectQueue, type QueuedComment } from "@/lib/modules/liveSale";

const CHIP: Record<string, [string, string]> = {
  draft_claim: ["green", "Draft claim"], waitlist: ["amber", "Waitlist"], unclear: ["red", "Unclear"],
  question: ["blue", "Question"], other: ["", "Other"],
};

export default function LivePage() {
  const { ws, mutate, lang } = useWorkspace();
  const [queue, setQueue] = useState<QueuedComment[]>([]);
  const [paste, setPaste] = useState("");
  const [drafted, setDrafted] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState("");

  const push = (texts: string[]) => {
    const at = new Date().toISOString();
    const add = texts.map((t) => t.trim().slice(0, MAX_COMMENT)).filter(Boolean)
      .map((text, i) => ({ id: `${Date.now()}-${queue.length + i}`, text, at }));
    setQueue((q) => [...q, ...add]);
  };
  const rows = useMemo(() => (ws ? projectQueue(queue, ws.stock, lang) : []), [queue, ws, lang]);

  const createDraft = async (id: string, variantId: string, qty: number) => {
    try {
      await mutate((w) => draftLiveClaim(w, variantId, qty));
      setDrafted((d) => ({ ...d, [id]: true }));
      setMsg(`Draft recorded for ${variantId} ×${qty} (simulation, audited). Stock unchanged.`);
    } catch (e) { setMsg(String((e as Error).message)); }
  };

  return (
    <div className="container">
      <PageHeader eyebrowEn="Studio · Rules mode" eyebrowBn="স্টুডিও · রুলস মোড" en="Live Sale Agent" bn="লাইভ সেল এজেন্ট" actions={<ResetButton />} />
      <p className="notice">No stock is reserved before seller approval. The queue below is a projection against current stock.</p>
      <div className="grid-2" style={{ marginTop: 12 }}>
        <div className="card">
          <h2>Comments</h2>
          <div className="quick">{LIVE_SAMPLES.map((s) => <button key={s} onClick={() => push([s])}>{s}</button>)}</div>
          <label htmlFor="paste" style={{ display: "block", marginTop: 12 }}>Paste comments (one per line, max {MAX_COMMENT} chars each)</label>
          <textarea id="paste" rows={5} style={{ width: "100%", boxSizing: "border-box" }} value={paste} onChange={(e) => setPaste(e.target.value)} />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn small" onClick={() => { push(paste.split(/\r?\n/)); setPaste(""); }}>Add to queue</button>
            <button className="btn ghost small" onClick={() => { setQueue([]); setDrafted({}); }}>Clear queue</button>
          </div>
          {ws && <p className="small muted">Stock now: {Object.entries(ws.stock).map(([k, v]) => `${k} ${v}`).join(" · ")}</p>}
        </div>
        <div className="card">
          <h2>Claim queue (arrival order)</h2>
          {msg && <p className="notice ok">{msg}</p>}
          {rows.length === 0 && <p className="muted small">No comments yet.</p>}
          {rows.map((r, i) => {
            const [color, label] = CHIP[r.allocation];
            return (
              <div key={r.id} style={{ borderBottom: "1px solid var(--line)", padding: "8px 0" }}>
                <div className="spread">
                  <span>#{i + 1} “{r.text}”</span>
                  <span className={`chip ${color}`}>{label}</span>
                </div>
                {r.c.variantId && r.c.kind === "claim" && <div className="small muted">{variantLabel(r.c.variantId, lang)} ×{r.c.qty}</div>}
                {r.allocation === "unclear" && <div className="small muted">Missing: {r.c.missing?.join(", ")} — ask the buyer.</div>}
                {r.allocation === "waitlist" && <div className="small muted">Beyond remaining stock — waitlist.</div>}
                {r.reply && <div className="small" style={{ whiteSpace: "pre-wrap" }}>Reply draft (Rules): {r.reply}</div>}
                {r.allocation === "draft_claim" && r.c.variantId && (
                  <button className="btn secondary small" style={{ marginTop: 4 }} disabled={!ws || drafted[r.id]} onClick={() => createDraft(r.id, r.c.variantId!, r.c.qty!)}>
                    {drafted[r.id] ? "Draft created" : "Create draft"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
