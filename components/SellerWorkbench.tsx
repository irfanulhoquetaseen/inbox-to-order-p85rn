"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useWorkspace } from "./useWorkspace";
import { ModeBadge } from "./BuyerChat";
import ResetButton from "./ResetButton";
import { approveDraftAction } from "@/lib/agents/client";
import { activeDraft, approvalBlocker, draftTotals, issueText, sellerEditDraft, sellerMessage } from "@/lib/agents/order";
import { newTraceId } from "@/lib/audit";
import { VARIANTS, bdt, variantLabel, type Draft } from "@/lib/domain";

export default function SellerWorkbench() {
  const { ws, mutate, lang, setLang, ai } = useWorkspace();
  const [convId, setConvId] = useState("c-messenger");
  const [notice, setNotice] = useState<{ kind: "ok" | "error" | ""; text: string }>({ kind: "", text: "" });
  const [reply, setReply] = useState("");
  const [openRev, setOpenRev] = useState<{ id: string; rev: number } | null>(null);
  const en = lang === "en";
  const pinned = ws ? activeDraft(ws, convId) : undefined;
  // Pin the revision the seller opened; later buyer revisions make the open view stale until reloaded.
  useEffect(() => {
    if (pinned && (!openRev || openRev.id !== pinned.id)) setOpenRev({ id: pinned.id, rev: pinned.revision });
  }, [pinned?.id, pinned?.revision, openRev]);
  if (!ws) return <p className="muted">Loading workspace…</p>;
  const conv = ws.conversations.find((c) => c.id === convId)!;
  const draft = activeDraft(ws, convId);
  const lastConfirmed = [...ws.drafts].reverse().find((d) => d.conversationId === convId && d.status === "confirmed");
  const shown: Draft | undefined = draft ?? lastConfirmed;
  // Track the revision the seller is looking at; a newer revision arriving makes it stale.
  const viewingRev = openRev && shown && openRev.id === shown.id ? openRev.rev : shown?.revision;
  const stale = !!(shown && viewingRev !== undefined && viewingRev !== shown.revision);
  const blocker = shown ? (stale ? `You are viewing revision ${viewingRev}; latest is ${shown.revision}. Load the latest revision.` : approvalBlocker(ws, shown, lang)) : null;
  const msgText = (id: string) => conv.messages.find((m) => m.id === id)?.text ?? (id === "seller" ? "(seller edit)" : "—");

  async function approve() {
    if (!shown) return;
    const res = await approveDraftAction(mutate, shown.id, viewingRev ?? shown.revision);
    if (res.ok) setNotice({ kind: "ok", text: `${res.duplicate ? "Already confirmed — same reference returned" : "Order confirmed"}: ${res.order.ref} · ${bdt(res.order.total)}` });
    else setNotice({ kind: "error", text: res.reason });
  }
  async function edit(e: Parameters<typeof sellerEditDraft>[3]) {
    if (!shown) return;
    if (stale) { setNotice({ kind: "error", text: "Load the latest revision before editing." }); return; }
    try { const d = await mutate((w) => sellerEditDraft(w, shown.id, viewingRev ?? shown.revision, e, newTraceId())); setOpenRev({ id: d.id, rev: d.revision }); setNotice({ kind: "", text: "" }); }
    catch (err) { setNotice({ kind: "error", text: (err as Error).message }); }
  }

  return (
    <div>
      <div className="spread" style={{ marginBottom: 8 }}>
        <div className="row"><span className="chip">{ai.mode === "live" ? "Live AI" : "Rules mode"}</span><span className="chip">This browser&apos;s demo (IndexedDB)</span></div>
        <div className="row"><button className="btn ghost small" onClick={() => setLang(en ? "bn" : "en")}>{en ? "বাংলা" : "English"}</button><ResetButton /></div>
      </div>
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "minmax(0,1fr)" }} className="wb">
        <style>{`@media (min-width: 1000px){ .wb { grid-template-columns: 240px minmax(0,1fr) minmax(0,1.1fr) !important; } }`}</style>
        <aside aria-label="Inbox" className="grid" style={{ alignContent: "start" }}>
          <h2 style={{ margin: 0 }}>{en ? "Inbox" : "ইনবক্স"}</h2>
          {ws.conversations.map((c) => {
            const d = activeDraft(ws, c.id);
            return (
              <button key={c.id} className="inbox-item" aria-current={c.id === convId} onClick={() => { setConvId(c.id); setOpenRev(null); setNotice({ kind: "", text: "" }); }}>
                <strong>{c.label}</strong>
                <div className="small muted" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.messages.at(-1)?.text ?? "No messages"}</div>
                <div className="row" style={{ marginTop: 4 }}>
                  {c.needsReview && <span className="chip red">needs review</span>}
                  {d && <span className={`chip ${d.status === "ready" ? "green" : "amber"}`}>draft · {d.status}</span>}
                </div>
              </button>
            );
          })}
          <Link href="/demo-user" className="small">→ Buyer view</Link>
        </aside>

        <section aria-label="Conversation" className="card" style={{ maxHeight: 640, overflowY: "auto" }}>
          <h2 style={{ marginTop: 0 }}>{conv.label}</h2>
          {conv.messages.length === 0 && <p className="muted small">No messages yet — send some from the <Link href="/demo-user">buyer chat</Link>.</p>}
          <div className="grid" style={{ gap: 6 }}>
            {conv.messages.map((m) => (
              <div key={m.id} className={`bubble ${m.role}`} style={{ maxWidth: "100%" }}>
                {m.text}
                <div className="meta"><ModeBadge m={m} />{m.agent && <span>{m.agent}</span>}{m.kbRefs.map((k) => <span key={k} className="chip blue">{k}</span>)}</div>
              </div>
            ))}
          </div>
          <form className="row" style={{ marginTop: 10 }} onSubmit={async (e) => { e.preventDefault(); if (!reply.trim()) return; await mutate((w) => sellerMessage(w, convId, reply, newTraceId())); setReply(""); }}>
            <label htmlFor="sreply" className="sr-only">Reply as seller</label>
            <input id="sreply" style={{ flex: 1, minWidth: 0 }} value={reply} maxLength={400} onChange={(e) => setReply(e.target.value)} placeholder={en ? "Ask the buyer a question…" : "ক্রেতাকে প্রশ্ন পাঠান…"} />
            <button className="btn secondary">{en ? "Send as seller" : "সেলার হিসেবে পাঠান"}</button>
          </form>
        </section>

        <section aria-label="Draft" className="card">
          <div className="spread"><h2 style={{ margin: 0 }}>{en ? "Order draft" : "অর্ডার ড্রাফট"}</h2>
            {shown && <span className={`chip ${shown.status === "ready" || shown.status === "confirmed" ? "green" : shown.status === "blocked" ? "red" : "amber"}`}>{shown.status} · revision {shown.revision}</span>}</div>
          {!shown && <p className="muted small">No draft yet. Purchase intent in this conversation creates an editable draft here.</p>}
          {shown && (
            <>
              <p className="small muted">Draft {shown.id} · interpreted in <strong>{shown.mode === "live" ? "Live AI" : shown.mode === "seller" ? "Seller edit" : "Rules"}</strong> mode{shown.changedFields.length > 0 && <> · changed: {shown.changedFields.join(", ")}</>}</p>
              {stale && <div className="notice error">Revision {viewingRev} is outdated (latest {shown.revision}). <button className="btn small" onClick={() => setOpenRev({ id: shown.id, rev: shown.revision })}>Load latest</button></div>}
              <div className="table-wrap"><table>
                <thead><tr><th>SKU</th><th>Qty</th><th>Stock</th><th>Source message</th>{shown.status !== "confirmed" && <th></th>}</tr></thead>
                <tbody>
                  {shown.lines.map((l, i) => {
                    const ch = shown.changedFields.includes(`line:${i}`) || shown.changedFields.includes("lines");
                    return (
                      <tr key={i} className={ch ? "changed" : undefined}>
                        <td>
                          {shown.status === "confirmed" ? variantLabel(l.variantId, lang) : (
                            <select aria-label={`SKU line ${i + 1}`} value={l.variantId} onChange={(e) => edit({ index: i, variantId: e.target.value })}>
                              {VARIANTS.map((v) => <option key={v.id} value={v.id}>{v.id}</option>)}
                            </select>)}
                          {l.issue && <div className="chip red" style={{ marginTop: 4 }}>{issueText(lang, l)}</div>}
                          {l.issue && l.alternatives?.length ? <div className="small">Alternatives: {l.alternatives.map((a) => <button key={a} className="btn ghost small" style={{ margin: 2 }} onClick={() => edit({ index: i, variantId: a })}>{a}</button>)}</div> : null}
                        </td>
                        <td>{shown.status === "confirmed" ? l.qty : <input aria-label={`Quantity line ${i + 1}`} type="number" min={1} max={10} value={l.qty} style={{ width: 64 }} onChange={(e) => edit({ index: i, qty: Math.max(1, Number(e.target.value) || 1) })} />}</td>
                        <td><span className={`chip ${(ws.stock[l.variantId] ?? 0) >= l.qty ? "green" : "red"}`}>{ws.stock[l.variantId] ?? 0}</span></td>
                        <td className="small muted">“{msgText(l.sourceMessageId)}”</td>
                        {shown.status !== "confirmed" && <td><button className="btn ghost small" aria-label={`Remove line ${i + 1}`} onClick={() => edit({ index: i, remove: true })}>✕</button></td>}
                      </tr>
                    );
                  })}
                </tbody>
              </table></div>
              <div className={shown.changedFields.includes("zone") ? "changed" : undefined} style={{ marginTop: 8 }}>
                <label htmlFor="zone">Zone</label>{" "}
                <select id="zone" value={shown.zone ?? ""} disabled={shown.status === "confirmed"} onChange={(e) => edit({ zone: e.target.value as "inside" | "outside" })}>
                  <option value="" disabled>unknown</option><option value="inside">Inside Dhaka (BDT 70)</option><option value="outside">Outside Dhaka (BDT 120)</option>
                </select>
                {shown.zoneSourceMessageId && <span className="small muted"> from “{msgText(shown.zoneSourceMessageId)}”</span>}
              </div>
              {(() => { const t = draftTotals(ws, shown); return (
                <div style={{ marginTop: 8 }}>
                  <div>Subtotal {bdt(t.subtotal)} · Delivery {shown.zone ? bdt(t.shipping) : "—"}{shown.resellerCode && <> · Reseller {shown.resellerCode} (commission {bdt(t.commission)})</>}</div>
                  <div style={{ fontSize: 18 }}><strong>Total {bdt(t.total)}</strong></div>
                </div>); })()}
              <div className="row" style={{ marginTop: 10 }}>
                <button className="btn" onClick={approve} disabled={!!blocker && shown.status !== "confirmed"} aria-describedby="approve-reason">
                  {shown.status === "confirmed" ? "Confirm again (idempotent)" : "Approve order"}
                </button>
              </div>
              {blocker && shown.status !== "confirmed" && <p id="approve-reason" className="notice" style={{ marginTop: 8 }}>Approve disabled: {blocker}</p>}
            </>
          )}
          {notice.text && <p className={`notice ${notice.kind}`} role="status" style={{ marginTop: 8 }}>{notice.text}</p>}
          <h3>Orders</h3>
          <div className="table-wrap"><table>
            <thead><tr><th>Ref</th><th>Total</th><th>Payment</th><th>Fulfillment</th></tr></thead>
            <tbody>{[...ws.orders].reverse().slice(0, 8).map((o) => <tr key={o.ref}><td>{o.ref}{o.sample && <span className="chip"> sample</span>}</td><td>{bdt(o.total)}</td><td><span className={`chip ${o.payment === "paid" ? "green" : "amber"}`}>{o.payment}</span></td><td>{o.fulfillment}</td></tr>)}</tbody>
          </table></div>
        </section>
      </div>
    </div>
  );
}
