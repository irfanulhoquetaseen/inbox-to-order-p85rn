"use client";
import { useState } from "react";
import { useWorkspace } from "./useWorkspace";
import ResetButton from "./ResetButton";
import ConfirmButton from "./ConfirmButton";
import { buildInsights } from "@/lib/modules/insights";
import { approveOutbox, runAutomationTick } from "@/lib/modules/automations";
import { addAudit, newTraceId } from "@/lib/audit";
import { KB, VARIANTS, fixtureWorkspace, variantLabel, type Automations } from "@/lib/domain";
import { dateTime, localizeText, money, num, statusLabel, storeLabel } from "./i18n";

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const csvCell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

const AUTOMATION_LABELS: Record<keyof Automations, [string, string]> = {
  lowStock: ["Low-stock alert (stock ≤ 1)", "কম স্টকের সতর্কতা (স্টক ≤ ১)"],
  followUp: ["Follow-up draft for idle drafts (30 min)", "৩০ মিনিট পড়ে থাকা ড্রাফটের জন্য ফলো-আপ ড্রাফট"],
  unpaidReminder: ["Reminder draft for orders unpaid 24h", "২৪ ঘণ্টা বকেয়া অর্ডারের জন্য রিমাইন্ডার ড্রাফট"],
  autoCourier: ["On confirmation: courier draft + payment-pending record", "কনফার্ম হলে: কুরিয়ার ড্রাফট + পেমেন্ট-বাকি রেকর্ড"],
};
const OUTBOX_KIND: Record<string, string> = { lowStock: "কম স্টক", followUp: "ফলো-আপ", unpaidReminder: "রিমাইন্ডার", autoCourier: "কুরিয়ার" };
const FULFILL: Record<string, string> = { ready: "প্রস্তুত", courier_draft: "কুরিয়ার ড্রাফট" };

export default function AdminPanel() {
  const { ws, mutate, store, ai, lang } = useWorkspace();
  const [msg, setMsg] = useState("");
  const [delMsg, setDelMsg] = useState("");
  const en = lang === "en";
  const t = (e: string, b: string) => (en ? e : b);
  if (!ws) return <p className="muted">{t("Loading workspace…", "ওয়ার্কস্পেস লোড হচ্ছে…")}</p>;
  const ins = buildInsights(ws);
  const n = (x: number) => num(x, lang);
  const m = (x: number) => money(x, lang);

  // Suggestions rebuilt from the computed insight numbers so they can be shown in either language.
  const pending = ws.drafts.filter((d) => d.status !== "confirmed");
  const unpaid = ws.orders.filter((o) => o.payment !== "paid");
  const suggestions = [
    ...ins.lowStock.map((l) => l.stock === 0
      ? t(`Restock ${l.variantId} (out of stock)`, `${l.variantId} আবার স্টকে আনুন (স্টক শেষ)`)
      : t(`Restock ${l.variantId} (${l.stock} left)`, `${l.variantId} আবার স্টকে আনুন (${n(l.stock)}টি বাকি)`)),
    ...pending.slice(0, 3).map((d) => t(`Follow up draft ${d.id} (${statusLabel(d.status, "en")})`, `ড্রাফট ${d.id} ফলো-আপ করুন (${statusLabel(d.status, "bn")})`)),
    ...unpaid.slice(0, 3).map((o) => t(`Check payment for ${o.ref} (${m(o.total)})`, `${o.ref}-এর পেমেন্ট যাচাই করুন (${m(o.total)})`)),
  ];
  const topic = (s: string) => {
    if (en) return s;
    if (s.startsWith("Agent: ")) return `এজেন্ট: ${s.slice(7)}`;
    return KB.find((k) => k.titleEn === s)?.titleBn ?? s;
  };

  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="spread">
        <div className="row">
          <span className="chip">{ai.mode === "live" ? `Live AI (${ai.provider})` : t("AI mode: Rules (no provider key)", "AI মোড: রুলস (প্রোভাইডার কী নেই)")}</span>
          <span className="chip">{t("Persistence", "সংরক্ষণ")}: {store ? storeLabel(store.label, lang) : "…"}</span>
          <span className="chip">{t("Session", "সেশন")} {ws.sessionId}</span>
        </div>
        <ResetButton />
      </div>

      <section className="card">
        <div className="card-head"><h2>{t("Insights brief", "ইনসাইট সারাংশ")}</h2><span className="chip">{t("Rules · numbers computed in code", "রুলস · সংখ্যা কোডে হিসাব করা")}</span></div>
        <p>{en ? ins.briefEn : localizeText(ins.briefBn, "bn")}</p>
        <div className="grid-3" style={{ margin: "12px 0" }}>
          <div className="stat"><span className="label">{t("Sales (all orders)", "বিক্রি (সব অর্ডার)")} · {n(ins.orderCount)}</span><span className="value">{m(ins.salesTotal)}</span></div>
          <div className="stat"><span className="label">{t("Pending drafts", "অপেক্ষমাণ ড্রাফট")}</span><span className="value">{n(ins.pendingDrafts)}</span></div>
          <div className="stat"><span className="label">{t("Unpaid orders", "বকেয়া অর্ডার")}</span><span className="value">{n(ins.unpaidOrders)}</span></div>
        </div>
        {ins.lowStock.length > 0 && <p className="small">{t("Low stock", "কম স্টক")}: {ins.lowStock.map((l) => <span key={l.variantId} className="chip amber" style={{ marginRight: 4 }}>{l.variantId}: {n(l.stock)}</span>)}</p>}
        {ins.topQuestions.length > 0 && <p className="small">{t("Top questions", "সবচেয়ে বেশি প্রশ্ন")}: {ins.topQuestions.map((q) => `${topic(q.topic)} (${n(q.count)})`).join(", ")}</p>}
        {suggestions.length > 0 && <><p className="small" style={{ marginBottom: 0 }}>{t("Suggestions", "পরামর্শ")}:</p><ul className="small">{suggestions.map((s) => <li key={s}>{s}</li>)}</ul></>}
      </section>

      <div className="grid-2">
        <section className="card">
          <h2 style={{ marginTop: 0 }}>{t("Stock", "স্টক")}</h2>
          <div className="table-wrap"><table><thead><tr><th>SKU</th><th>{t("Item", "পণ্য")}</th><th>{t("Price", "দাম")}</th><th>{t("Stock", "স্টক")}</th></tr></thead>
            <tbody>{VARIANTS.map((v) => <tr key={v.id}><td>{v.id}</td><td>{variantLabel(v.id, lang)}</td><td className="nowrap">{m(v.price)}</td><td><span className={`chip ${ws.stock[v.id] > 1 ? "green" : ws.stock[v.id] === 1 ? "amber" : "red"}`}>{n(ws.stock[v.id])}</span></td></tr>)}</tbody></table></div>
        </section>
        <section className="card">
          <h2 style={{ marginTop: 0 }}>{t("Automations", "অটোমেশন")}</h2>
          <p className="small muted">{t("All toggles are audited. No automation messages a buyer without seller approval — they create drafts in the outbox.",
            "প্রতিটি টগল অডিটে লেখা হয়। বিক্রেতার অনুমোদন ছাড়া কোনো অটোমেশন ক্রেতাকে মেসেজ পাঠায় না — শুধু আউটবক্সে ড্রাফট তৈরি করে।")}</p>
          {(Object.keys(AUTOMATION_LABELS) as (keyof Automations)[]).map((k) => (
            <label key={k} className="row" style={{ fontWeight: 400, marginBottom: 6 }}>
              <input type="checkbox" checked={ws.settings.automations[k]} onChange={(e) => mutate((w) => {
                w.settings.automations[k] = e.target.checked;
                addAudit(w, { type: "automation_toggled", agent: "Orchestrator", role: "seller", mode: "seller", ref: k, traceId: newTraceId(), after: { [k]: e.target.checked } });
              })} />
              {AUTOMATION_LABELS[k][en ? 0 : 1]}
            </label>
          ))}
          <button className="btn secondary small" onClick={async () => {
            const r = await mutate((w) => runAutomationTick(w));
            setMsg(r.length ? t(`Automation tick: ${r.join("; ")}`, `অটোমেশন চালানো হলো: ${r.join("; ")}`) : t("Automation tick: nothing to do", "অটোমেশন চালানো হলো: করার কিছু নেই"));
          }}>{t("Run automation tick now", "এখনই অটোমেশন চালান")}</button>
          {msg && <p className="small" role="status">{msg}</p>}
          <h3>{t("Outbox (drafts awaiting seller)", "আউটবক্স (বিক্রেতার অনুমোদনের অপেক্ষায় ড্রাফট)")}</h3>
          {ws.outbox.length === 0 ? <p className="small muted">{t("Empty.", "খালি।")}</p> : (
            <ul className="small">{ws.outbox.slice(-8).reverse().map((o) => (
              <li key={o.id}><span className="chip">{en ? o.kind : (OUTBOX_KIND[o.kind] ?? o.kind)}</span> {o.text} <span className={`chip ${o.status === "sent" ? "green" : "amber"}`}>{statusLabel(o.status, lang)}</span>
                {o.status === "draft" && <button className="btn ghost small" style={{ marginLeft: 4 }} onClick={() => mutate((w) => approveOutbox(w, o.id))}>{t("Approve (simulated send)", "অনুমোদন দিন (সিমুলেটেড পাঠানো)")}</button>}</li>
            ))}</ul>)}
        </section>
      </div>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>{t("Orders", "অর্ডার")}</h2>
        <div className="table-wrap"><table>
          <thead><tr><th>Ref</th><th>{t("Created", "তৈরি")}</th><th>{t("Items", "পণ্য")}</th><th>{t("Subtotal", "সাবটোটাল")}</th><th>{t("Delivery", "ডেলিভারি")}</th><th>{t("Total", "মোট")}</th><th>{t("Commission", "কমিশন")}</th><th>{t("Payment", "পেমেন্ট")}</th><th>{t("Fulfillment", "ফুলফিলমেন্ট")}</th></tr></thead>
          <tbody>{[...ws.orders].reverse().map((o) => (
            <tr key={o.ref}><td className="nowrap">{o.ref} {o.sample && <span className="chip">{t("Sample history", "নমুনা ইতিহাস")}</span>}</td><td className="nowrap">{dateTime(o.createdAt, lang)}</td>
              <td>{o.lines.map((l) => `${l.variantId}×${n(l.qty)}`).join(", ")}</td><td className="nowrap">{m(o.subtotal)}</td><td className="nowrap">{m(o.shipping)}</td><td className="nowrap"><strong>{m(o.total)}</strong></td>
              <td className="nowrap">{o.commission ? `${m(o.commission)} (${o.resellerCode})` : "—"}</td>
              <td><span className={`chip ${o.payment === "paid" ? "green" : o.payment === "possible_match" ? "blue" : "amber"}`}>{statusLabel(o.payment, lang)}</span></td><td>{en ? o.fulfillment : (FULFILL[o.fulfillment] ?? o.fulfillment)}</td></tr>
          ))}</tbody>
        </table></div>
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>{t("Your data", "আপনার ডেটা")}</h2>
        <p className="small muted">{t("The seller owns this workspace. It lives in this browser's IndexedDB; nothing is stored on our server.",
          "এই ওয়ার্কস্পেসের মালিক বিক্রেতা। ডেটা এই ব্রাউজারের IndexedDB-তে থাকে; আমাদের সার্ভারে কিছু রাখা হয় না।")}</p>
        <div className="row">
          <button className="btn secondary small" onClick={() => download(`workspace-${ws.sessionId}.json`, JSON.stringify(ws, null, 2), "application/json")}>{t("Export workspace JSON", "ওয়ার্কস্পেস JSON এক্সপোর্ট")}</button>
          <button className="btn secondary small" onClick={() => download("orders.csv", [["ref", "createdAt", "items", "subtotal", "shipping", "total", "commission", "payment", "fulfillment"].join(","), ...ws.orders.map((o) => [o.ref, o.createdAt, o.lines.map((l) => `${l.variantId}x${l.qty}`).join(" "), o.subtotal, o.shipping, o.total, o.commission, o.payment, o.fulfillment].map(csvCell).join(","))].join("\n"), "text/csv")}>{t("Export orders CSV", "অর্ডার CSV এক্সপোর্ট")}</button>
          <ConfirmButton disabled={!store} label={t("Delete all", "সব মুছুন")}
            question={t("Delete ALL workspace data (orders, chats, audit, memory)? Catalog fixture stock is restored.",
              "ওয়ার্কস্পেসের সব ডেটা (অর্ডার, চ্যাট, অডিট, মেমোরি) মুছবেন? ক্যাটালগের শুরুর স্টক ফিরে আসবে।")}
            confirmLabel={t("Yes, delete all", "হ্যাঁ, সব মুছুন")}
            onConfirm={async () => {
              if (!store) return;
              const empty = { ...fixtureWorkspace(ws.sessionId), orders: [], audit: [] };
              await store.replace(empty); setDelMsg(t("All data deleted.", "সব ডেটা মুছে ফেলা হয়েছে।"));
            }} />
        </div>
        {delMsg && <p className="small" role="status">{delMsg}</p>}
      </section>
    </div>
  );
}
