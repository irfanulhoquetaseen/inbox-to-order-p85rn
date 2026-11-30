"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useWorkspace } from "./useWorkspace";
import { ModeBadge } from "./BuyerChat";
import ResetButton from "./ResetButton";
import { approveDraftAction } from "@/lib/agents/client";
import { activeDraft, approvalBlocker, draftTotals, issueText, sellerEditDraft, sellerMessage } from "@/lib/agents/order";
import { newTraceId } from "@/lib/audit";
import { VARIANTS, variantLabel, type Draft } from "@/lib/domain";
import { changedLabel, convLabel, localizeText, money, num, statusLabel } from "./i18n";

export default function SellerWorkbench() {
  const { ws, mutate, lang, ai } = useWorkspace();
  const [convId, setConvId] = useState("c-messenger");
  const [notice, setNotice] = useState<{ kind: "ok" | "error" | ""; text: string }>({ kind: "", text: "" });
  const [reply, setReply] = useState("");
  const [openRev, setOpenRev] = useState<{ id: string; rev: number } | null>(null);
  const en = lang === "en";
  const t = (e: string, b: string) => (en ? e : b);
  const m = (x: number) => money(x, lang);
  const n = (x: number) => num(x, lang);
  const pinned = ws ? activeDraft(ws, convId) : undefined;
  // Pin the revision the seller opened; later buyer revisions make the open view stale until reloaded.
  useEffect(() => {
    if (pinned && (!openRev || openRev.id !== pinned.id)) setOpenRev({ id: pinned.id, rev: pinned.revision });
  }, [pinned?.id, pinned?.revision, openRev]);
  if (!ws) return <p className="muted">{t("Loading workspace…", "ওয়ার্কস্পেস লোড হচ্ছে…")}</p>;
  const conv = ws.conversations.find((c) => c.id === convId)!;
  const draft = activeDraft(ws, convId);
  const lastConfirmed = [...ws.drafts].reverse().find((d) => d.conversationId === convId && d.status === "confirmed");
  const shown: Draft | undefined = draft ?? lastConfirmed;
  // Track the revision the seller is looking at; a newer revision arriving makes it stale.
  const viewingRev = openRev && shown && openRev.id === shown.id ? openRev.rev : shown?.revision;
  const stale = !!(shown && viewingRev !== undefined && viewingRev !== shown.revision);
  const blocker = shown ? (stale ? t(`You are viewing revision ${viewingRev}; latest is ${shown.revision}. Load the latest revision.`, `আপনি রিভিশন ${n(viewingRev ?? 0)} দেখছেন; সর্বশেষ ${n(shown.revision)}। সর্বশেষ রিভিশন লোড করুন।`) : localizeText(approvalBlocker(ws, shown, lang) ?? "", lang) || null) : null;
  const msgText = (id: string) => conv.messages.find((m) => m.id === id)?.text ?? (id === "seller" ? t("(seller edit)", "(বিক্রেতার সম্পাদনা)") : "—");

  async function approve() {
    if (!shown) return;
    const res = await approveDraftAction(mutate, shown.id, viewingRev ?? shown.revision);
    if (res.ok) setNotice({ kind: "ok", text: `${res.duplicate ? t("Already confirmed — same reference returned", "আগেই কনফার্মড — একই রেফারেন্স ফেরত") : t("Order confirmed", "অর্ডার কনফার্মড")}: ${res.order.ref} · ${m(res.order.total)}` });
    else setNotice({ kind: "error", text: localizeText(res.reason, lang) });
  }
  async function edit(e: Parameters<typeof sellerEditDraft>[3]) {
    if (!shown) return;
    if (stale) { setNotice({ kind: "error", text: t("Load the latest revision before editing.", "সম্পাদনার আগে সর্বশেষ রিভিশন লোড করুন।") }); return; }
    try { const d = await mutate((w) => sellerEditDraft(w, shown.id, viewingRev ?? shown.revision, e, newTraceId())); setOpenRev({ id: d.id, rev: d.revision }); setNotice({ kind: "", text: "" }); }
    catch (err) { setNotice({ kind: "error", text: (err as Error).message }); }
  }

  return (
    <div>
      <div className="spread" style={{ marginBottom: 16 }}>
        <div className="row"><span className={`chip ${ai.mode === "live" ? "blue" : ""}`}>{ai.mode === "live" ? "Live AI" : t("Rules mode", "রুলস মোড")}</span><span className="chip">{t("This browser's demo (IndexedDB)", "এই ব্রাউজারের ডেমো (IndexedDB)")}</span></div>
        <ResetButton />
      </div>
      <div className="wb">
        <aside aria-label={t("Inbox", "ইনবক্স")} className="grid" style={{ alignContent: "start" }}>
          <h2 style={{ margin: 0, fontSize: 17 }}>{en ? "Inbox" : "ইনবক্স"}</h2>
          {ws.conversations.map((c) => {
            const d = activeDraft(ws, c.id);
            return (
              <button key={c.id} className="inbox-item" aria-current={c.id === convId} onClick={() => { setConvId(c.id); setOpenRev(null); setNotice({ kind: "", text: "" }); }}>
                <strong className="truncate" style={{ display: "block" }}>{convLabel(c.label, lang)}</strong>
                <div className="small muted truncate">{c.messages.at(-1)?.text ?? t("No messages", "কোনো মেসেজ নেই")}</div>
                <div className="row" style={{ marginTop: 4 }}>
                  {c.needsReview && <span className="chip red">{t("needs review", "রিভিউ দরকার")}</span>}
                  {d && <span className={`chip ${d.status === "ready" ? "green" : "amber"}`}>{t("draft", "ড্রাফট")} · {statusLabel(d.status, lang)}</span>}
                </div>
              </button>
            );
          })}
          <Link href="/demo-user" className="small">→ {t("Buyer view", "ক্রেতার ভিউ")}</Link>
        </aside>

        <section aria-label={t("Conversation", "কথোপকথন")} className="card wb-panel">
          <h2 style={{ marginTop: 0, fontSize: 17 }}>{convLabel(conv.label, lang)}</h2>
          {conv.messages.length === 0 && <p className="muted small">{t("No messages yet — send some from the ", "এখনো মেসেজ নেই — পাঠান ")}<Link href="/demo-user">{t("buyer chat", "ক্রেতার চ্যাট")}</Link>{t(".", " থেকে।")}</p>}
          <div className="convo">
            {conv.messages.map((m) => (
              <div key={m.id} className={`bubble ${m.role}`}>
                {m.text}
                <div className="meta"><ModeBadge m={m} lang={lang} />{m.agent && <span>{m.agent}</span>}{m.kbRefs.map((k) => <span key={k} className="chip blue">{k}</span>)}</div>
              </div>
            ))}
          </div>
          <form className="row" style={{ marginTop: 10 }} onSubmit={async (e) => { e.preventDefault(); if (!reply.trim()) return; await mutate((w) => sellerMessage(w, convId, reply, newTraceId())); setReply(""); }}>
            <label htmlFor="sreply" className="sr-only">{t("Reply as seller", "বিক্রেতা হিসেবে উত্তর")}</label>
            <input id="sreply" style={{ flex: 1, minWidth: 0 }} value={reply} maxLength={400} onChange={(e) => setReply(e.target.value)} placeholder={en ? "Ask the buyer a question…" : "ক্রেতাকে প্রশ্ন পাঠান…"} />
            <button className="btn secondary">{en ? "Send as seller" : "সেলার হিসেবে পাঠান"}</button>
          </form>
        </section>

        <section aria-label={t("Draft", "ড্রাফট")} className="card">
          <div className="card-head"><h2 style={{ fontSize: 17 }}>{en ? "Order draft" : "অর্ডার ড্রাফট"}</h2>
            {shown && <span className={`chip ${shown.status === "ready" || shown.status === "confirmed" ? "green" : shown.status === "blocked" ? "red" : "amber"}`}>{statusLabel(shown.status, lang)} · {t("revision", "রিভিশন")} {n(shown.revision)}</span>}</div>
          {!shown && <p className="muted small">{t("No draft yet. Purchase intent in this conversation creates an editable draft here.", "এখনো ড্রাফট নেই। এই কথোপকথনে কেনার আগ্রহ দেখা দিলে এখানে সম্পাদনযোগ্য ড্রাফট তৈরি হবে।")}</p>}
          {shown && (
            <>
              <p className="small muted">{t("Draft", "ড্রাফট")} {shown.id} · {t("interpreted in", "ব্যাখ্যা:")} <strong>{shown.mode === "live" ? "Live AI" : shown.mode === "seller" ? t("Seller edit", "বিক্রেতার সম্পাদনা") : t("Rules", "রুলস")}</strong>{t(" mode", " মোড")}{shown.changedFields.length > 0 && <> · {t("changed", "পরিবর্তিত")}: {shown.changedFields.map((f) => changedLabel(f, lang)).join(", ")}</>}</p>
              {stale && <div className="notice error">{t(`Revision ${viewingRev} is outdated (latest ${shown.revision}).`, `রিভিশন ${n(viewingRev ?? 0)} পুরনো (সর্বশেষ ${n(shown.revision)})।`)} <button className="btn small" onClick={() => setOpenRev({ id: shown.id, rev: shown.revision })}>{t("Load latest", "সর্বশেষটি লোড করুন")}</button></div>}
              <div className="table-wrap draft-table"><table>
                <colgroup><col /><col style={{ width: 76 }} /><col style={{ width: 64 }} />{shown.status !== "confirmed" && <col style={{ width: 48 }} />}</colgroup>
                <thead><tr><th>SKU</th><th>{t("Qty", "পরিমাণ")}</th><th>{t("Stock", "স্টক")}</th>{shown.status !== "confirmed" && <th><span className="sr-only">{t("Remove", "বাদ দিন")}</span></th>}</tr></thead>
                {shown.lines.map((l, i) => {
                  const ch = shown.changedFields.includes(`line:${i}`) || shown.changedFields.includes("lines");
                  const cols = shown.status !== "confirmed" ? 4 : 3;
                  return (
                    <tbody key={i} className={ch ? "changed" : undefined}>
                      <tr>
                        <td>
                          {shown.status === "confirmed" ? variantLabel(l.variantId, lang) : (
                            <select aria-label={t(`SKU line ${i + 1}`, `লাইন ${n(i + 1)}-এর SKU`)} value={l.variantId} onChange={(e) => edit({ index: i, variantId: e.target.value })}>
                              {VARIANTS.map((v) => <option key={v.id} value={v.id}>{v.id}</option>)}
                            </select>)}
                        </td>
                        <td>{shown.status === "confirmed" ? n(l.qty) : <input aria-label={t(`Quantity line ${i + 1}`, `লাইন ${n(i + 1)}-এর পরিমাণ`)} type="number" min={1} max={10} value={l.qty} style={{ width: 60 }} onChange={(e) => edit({ index: i, qty: Math.max(1, Number(e.target.value) || 1) })} />}</td>
                        <td><span className={`chip ${(ws.stock[l.variantId] ?? 0) >= l.qty ? "green" : "red"}`}>{n(ws.stock[l.variantId] ?? 0)}</span></td>
                        {shown.status !== "confirmed" && <td className="remove-cell"><button className="btn ghost small icon" aria-label={t(`Remove line ${i + 1}`, `লাইন ${n(i + 1)} বাদ দিন`)} title={t("Remove line", "লাইন বাদ দিন")} onClick={() => edit({ index: i, remove: true })}>✕</button></td>}
                      </tr>
                      <tr className="sub-row">
                        <td colSpan={cols}>
                          {l.issue && <div className="chip red" style={{ marginBottom: 4 }}>{issueText(lang, l)}</div>}
                          {l.issue && l.alternatives?.length ? <div className="small" style={{ marginBottom: 4 }}>{t("Alternatives", "বিকল্প")}: {l.alternatives.map((a) => <button key={a} className="btn ghost small" style={{ margin: 2 }} onClick={() => edit({ index: i, variantId: a })}>{a}</button>)}</div> : null}
                          <div className="source-msg"><span className="muted">{t("Source message", "উৎস মেসেজ")}:</span> <q lang="bn">{msgText(l.sourceMessageId)}</q></div>
                        </td>
                      </tr>
                    </tbody>
                  );
                })}
              </table></div>
              <div className={shown.changedFields.includes("zone") ? "changed row" : "row"} style={{ marginTop: 12, padding: 4, borderRadius: 8 }}>
                <label htmlFor="zone">{t("Zone", "জোন")}</label>{" "}
                <select id="zone" value={shown.zone ?? ""} disabled={shown.status === "confirmed"} onChange={(e) => edit({ zone: e.target.value as "inside" | "outside" })}>
                  <option value="" disabled>{t("unknown", "অজানা")}</option><option value="inside">{statusLabel("inside", lang)} ({m(70)})</option><option value="outside">{statusLabel("outside", lang)} ({m(120)})</option>
                </select>
                {shown.zoneSourceMessageId && <span className="small muted"> {t("from", "উৎস:")} “{msgText(shown.zoneSourceMessageId)}”</span>}
              </div>
              {(() => { const tt = draftTotals(ws, shown); return (
                <div style={{ marginTop: 12 }}>
                  <div className="small num">{t("Subtotal", "সাবটোটাল")} {m(tt.subtotal)} · {t("Delivery", "ডেলিভারি")} {shown.zone ? m(tt.shipping) : "—"}{shown.resellerCode && <> · {t("Reseller", "রিসেলার")} {shown.resellerCode} ({t("commission", "কমিশন")} {m(tt.commission)})</>}</div>
                  <div className="total-line">{t("Total", "মোট")} {m(tt.total)}</div>
                </div>); })()}
              <div className="row" style={{ marginTop: 12 }}>
                <button className="btn" onClick={approve} disabled={!!blocker && shown.status !== "confirmed"} aria-describedby="approve-reason">
                  {shown.status === "confirmed" ? t("Confirm again (idempotent)", "আবার কনফার্ম (একই রেফারেন্স)") : t("Approve order", "অর্ডার অনুমোদন দিন")}
                </button>
              </div>
              {blocker && shown.status !== "confirmed" && <p id="approve-reason" className="notice" style={{ marginTop: 8 }}>{t("Approve disabled", "অনুমোদন বন্ধ")}: {blocker}</p>}
            </>
          )}
          {notice.text && <p className={`notice ${notice.kind}`} role="status" style={{ marginTop: 8 }}>{notice.text}</p>}
          <h3>{t("Orders", "অর্ডার")}</h3>
          <div className="table-wrap"><table>
            <thead><tr><th>Ref</th><th>{t("Total", "মোট")}</th><th>{t("Payment", "পেমেন্ট")}</th><th>{t("Fulfillment", "ফুলফিলমেন্ট")}</th></tr></thead>
            <tbody>{[...ws.orders].reverse().slice(0, 8).map((o) => <tr key={o.ref}><td className="nowrap">{o.ref}{o.sample && <span className="chip"> {t("sample", "নমুনা")}</span>}</td><td className="nowrap">{m(o.total)}</td><td><span className={`chip ${o.payment === "paid" ? "green" : "amber"}`}>{statusLabel(o.payment, lang)}</span></td><td>{statusLabel(o.fulfillment, lang)}</td></tr>)}</tbody>
          </table></div>
        </section>
      </div>
    </div>
  );
}
