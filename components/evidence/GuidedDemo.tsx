"use client";
import { useState } from "react";
import { useWorkspace } from "@/components/useWorkspace";
import { runBuyerTurn, approveDraftAction } from "@/lib/agents/client";
import type { Draft, Workspace } from "@/lib/domain";

const CONV = "c-messenger";

interface Step { n: number; title: string; text?: string; kind: "reset" | "buyer" | "approve"; expected: string }

const STEPS: Step[] = [
  { n: 0, title: "Reset", kind: "reset", expected: "Fixture stock: BLACK-M 1, BLACK-L 0, NAVY-L 2. Empty chats, sample history orders only." },
  { n: 1, title: "Buyer asks price, stock, delivery", kind: "buyer", text: "apu কালো M আছে? outside Dhaka delivery koto?", expected: "Reply: BDT 790, stock 1, shipping outside Dhaka BDT 120. Stock unchanged." },
  { n: 2, title: "Buyer wants two", kind: "buyer", text: "কালো M দুইটা দেন", expected: "2 requested, only 1 available. Draft blocked; seller confirm disabled." },
  { n: 3, title: "Buyer splits sizes", kind: "buyer", text: "একটা M, একটা L হবে", expected: "Same draft, two lines. BLACK-L unavailable; NAVY-L offered as alternative." },
  { n: 4, title: "Buyer accepts alternative", kind: "buyer", text: "ঠিক আছে, L নেভি দিন", expected: "Draft: BLACK-M ×1 + NAVY-L ×1, total BDT 1,700 (1,580 + 120 shipping)." },
  { n: 5, title: "Seller approves latest draft", kind: "approve", expected: "Order created with a ref. Stock BLACK-M 0, NAVY-L 1." },
  { n: 6, title: "Approve the same revision again", kind: "approve", expected: "Same order ref returned (duplicate). No further stock change." },
];

function latestDraft(ws: Workspace | null): Draft | undefined {
  if (!ws) return undefined;
  const ds = ws.drafts.filter((d) => d.conversationId === CONV);
  ds.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  return ds[0];
}

export default function GuidedDemo() {
  const { ws, mutate, reset } = useWorkspace();
  const [busy, setBusy] = useState<number | null>(null);
  const [log, setLog] = useState<Record<number, string>>({});
  const [approvedDraft, setApprovedDraft] = useState<{ id: string; revision: number } | null>(null);

  const note = (n: number, s: string) => setLog((l) => ({ ...l, [n]: s }));

  async function run(step: Step) {
    setBusy(step.n);
    try {
      if (step.kind === "reset") {
        await reset();
        setApprovedDraft(null);
        setLog({ 0: "Workspace reset to fixture." });
      } else if (step.kind === "buyer" && step.text) {
        const r = await runBuyerTurn(mutate, CONV, step.text);
        note(step.n, `Sent. Mode: ${r.mode === "live" ? "Live AI" : "Rules"}.`);
      } else if (step.n === 5) {
        const pending = ws?.drafts.filter((d) => d.conversationId === CONV && d.status !== "confirmed")
          .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))[0];
        if (!pending) { note(5, "No unconfirmed draft for c-messenger. Run steps 1–4 first."); return; }
        const r = await approveDraftAction(mutate, pending.id, pending.revision);
        setApprovedDraft({ id: pending.id, revision: pending.revision });
        note(5, r.ok ? `Approved draft rev ${pending.revision} → order ${r.order?.ref ?? "?"}${r.duplicate ? " (duplicate)" : ""}.` : `Not approved: ${r.reason ?? "unknown reason"}`);
      } else {
        const target = approvedDraft ?? (() => { const d = latestDraft(ws); return d ? { id: d.id, revision: d.revision } : null; })();
        if (!target) { note(6, "No draft to re-approve. Run step 5 first."); return; }
        const r = await approveDraftAction(mutate, target.id, target.revision);
        note(6, r.ok ? `Re-approved rev ${target.revision} → order ${r.order?.ref ?? "?"}${r.duplicate ? " (duplicate: same ref, no stock change)" : ""}.` : `Not approved: ${r.reason ?? "unknown reason"}`);
      }
    } catch (e) {
      note(step.n, `Error: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(null);
    }
  }

  const conv = ws?.conversations.find((c) => c.id === CONV);
  const lastAssistant = conv ? [...conv.messages].reverse().find((m) => m.role === "assistant") : undefined;
  const draft = latestDraft(ws);
  const liveOrders = ws ? ws.orders.filter((o) => !o.sample) : [];

  return (
    <div className="grid-2">
      <div className="grid">
        {STEPS.map((s) => (
          <div className={`card demo-step${log[s.n] ? " done" : ""}`} key={s.n}>
            <span className="n" aria-hidden="true">{s.n}</span>
            <div style={{ minWidth: 0 }}>
            <div className="spread">
              <strong>{s.title}</strong>
              <button className={`btn small ${s.kind === "reset" ? "danger" : s.kind === "approve" ? "secondary" : ""}`} disabled={!ws || busy !== null} onClick={() => run(s)}>
                {busy === s.n ? "Running…" : s.kind === "reset" ? "Reset" : s.kind === "approve" ? "Approve" : "Send"}
              </button>
            </div>
            {s.text ? <p lang="bn" style={{ margin: "6px 0", fontSize: 17, fontWeight: 500 }}>“{s.text}”</p> : null}
            <p className="small" style={{ marginBottom: 8 }}><span className="muted">Expected:</span> {s.expected}</p>
            {log[s.n] ? <p className="small notice ok" role="status" style={{ margin: 0 }}>{log[s.n]}</p> : null}
            </div>
          </div>
        ))}
      </div>
      <div>
        <div className="card" style={{ position: "sticky", top: 72 }}>
          <h2 style={{ marginTop: 0 }}>Observed state</h2>
          {!ws ? <p className="muted">Loading workspace…</p> : (
            <>
              <h3>Last assistant reply</h3>
              {lastAssistant ? (
                <div className="bubble assistant" style={{ maxWidth: "100%" }}>
                  {lastAssistant.text}
                  <div className="meta"><span className="chip">{lastAssistant.mode === "live" ? "Live AI" : lastAssistant.mode === "rules" ? "Rules" : "Seller"}</span>{lastAssistant.kbRefs.map((k) => <span key={k} className="chip blue">{k}</span>)}</div>
                </div>
              ) : <p className="muted small">No assistant reply yet.</p>}
              <h3>Stock</h3>
              <div className="row">
                {["BLACK-M", "BLACK-L", "NAVY-L"].map((id) => {
                  const n = ws.stock[id] ?? 0;
                  return <span key={id} className={`chip ${n === 0 ? "red" : n === 1 ? "amber" : "green"}`}>{id}: {n}</span>;
                })}
              </div>
              <h3>Draft (c-messenger)</h3>
              {draft ? (
                <div className="small">
                  <div className="row"><span className="chip blue">rev {draft.revision}</span><span className="chip">{draft.status}</span></div>
                  <ul>{draft.lines.map((l, i) => <li key={i}>{l.variantId} ×{l.qty}{l.issue ? ` — ${l.issue}` : ""}{l.alternatives?.length ? ` (alt: ${l.alternatives.join(", ")})` : ""}</li>)}</ul>
                </div>
              ) : <p className="muted small">No draft yet.</p>}
              <h3>Orders</h3>
              <p className="small">{liveOrders.length} demo order(s) created (plus {ws.orders.length - liveOrders.length} sample history).
                {liveOrders.length ? ` Latest: ${liveOrders[liveOrders.length - 1].ref}` : ""}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
