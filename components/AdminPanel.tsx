"use client";
import { useState } from "react";
import { useWorkspace } from "./useWorkspace";
import ResetButton from "./ResetButton";
import { buildInsights } from "@/lib/modules/insights";
import { approveOutbox, runAutomationTick } from "@/lib/modules/automations";
import { addAudit, newTraceId } from "@/lib/audit";
import { VARIANTS, bdt, fixtureWorkspace, variantLabel, type Automations } from "@/lib/domain";

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const csvCell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

const AUTOMATION_LABELS: Record<keyof Automations, string> = {
  lowStock: "Low-stock alert (stock ≤ 1)",
  followUp: "Follow-up draft for idle drafts (30 min)",
  unpaidReminder: "Reminder draft for orders unpaid 24h",
  autoCourier: "On confirmation: courier draft + payment-pending record",
};

export default function AdminPanel() {
  const { ws, mutate, store, ai, lang } = useWorkspace();
  const [msg, setMsg] = useState("");
  if (!ws) return <p className="muted">Loading workspace…</p>;
  const ins = buildInsights(ws);
  const en = lang === "en";

  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="spread">
        <div className="row">
          <span className="chip">{ai.mode === "live" ? `Live AI (${ai.provider})` : "AI mode: Rules (no provider key)"}</span>
          <span className="chip">Persistence: {store?.label ?? "…"}</span>
          <span className="chip">Session {ws.sessionId}</span>
        </div>
        <ResetButton />
      </div>

      <section className="card">
        <div className="card-head"><h2>{en ? "Insights brief" : "ইনসাইট সারাংশ"}</h2><span className="chip">Rules · numbers computed in code</span></div>
        <p>{en ? ins.briefEn : ins.briefBn}</p>
        <div className="grid-3" style={{ margin: "12px 0" }}>
          <div className="stat"><span className="label">{en ? "Sales (all orders)" : "বিক্রি (সব অর্ডার)"} · {ins.orderCount}</span><span className="value">{bdt(ins.salesTotal)}</span></div>
          <div className="stat"><span className="label">{en ? "Pending drafts" : "অপেক্ষমাণ ড্রাফট"}</span><span className="value">{ins.pendingDrafts}</span></div>
          <div className="stat"><span className="label">{en ? "Unpaid orders" : "বকেয়া অর্ডার"}</span><span className="value">{ins.unpaidOrders}</span></div>
        </div>
        {ins.lowStock.length > 0 && <p className="small">Low stock: {ins.lowStock.map((l) => <span key={l.variantId} className="chip amber" style={{ marginRight: 4 }}>{l.variantId}: {l.stock}</span>)}</p>}
        {ins.topQuestions.length > 0 && <p className="small">Top questions: {ins.topQuestions.map((q) => `${q.topic} (${q.count})`).join(", ")}</p>}
        {ins.suggestions.length > 0 && <ul className="small">{ins.suggestions.map((s) => <li key={s}>{s}</li>)}</ul>}
      </section>

      <div className="grid-2">
        <section className="card">
          <h2 style={{ marginTop: 0 }}>{en ? "Stock" : "স্টক"}</h2>
          <div className="table-wrap"><table><thead><tr><th>SKU</th><th>Item</th><th>Price</th><th>Stock</th></tr></thead>
            <tbody>{VARIANTS.map((v) => <tr key={v.id}><td>{v.id}</td><td>{variantLabel(v.id, lang)}</td><td>{bdt(v.price)}</td><td><span className={`chip ${ws.stock[v.id] > 1 ? "green" : ws.stock[v.id] === 1 ? "amber" : "red"}`}>{ws.stock[v.id]}</span></td></tr>)}</tbody></table></div>
        </section>
        <section className="card">
          <h2 style={{ marginTop: 0 }}>{en ? "Automations" : "অটোমেশন"}</h2>
          <p className="small muted">All toggles are audited. No automation messages a buyer without seller approval — they create drafts in the outbox.</p>
          {(Object.keys(AUTOMATION_LABELS) as (keyof Automations)[]).map((k) => (
            <label key={k} className="row" style={{ fontWeight: 400, marginBottom: 6 }}>
              <input type="checkbox" checked={ws.settings.automations[k]} onChange={(e) => mutate((w) => {
                w.settings.automations[k] = e.target.checked;
                addAudit(w, { type: "automation_toggled", agent: "Orchestrator", role: "seller", mode: "seller", ref: k, traceId: newTraceId(), after: { [k]: e.target.checked } });
              })} />
              {AUTOMATION_LABELS[k]}
            </label>
          ))}
          <button className="btn secondary small" onClick={async () => { const r = await mutate((w) => runAutomationTick(w)); setMsg(`Automation tick: ${r.length ? r.join("; ") : "nothing to do"}`); }}>Run automation tick now</button>
          {msg && <p className="small">{msg}</p>}
          <h3>Outbox (drafts awaiting seller)</h3>
          {ws.outbox.length === 0 ? <p className="small muted">Empty.</p> : (
            <ul className="small">{ws.outbox.slice(-8).reverse().map((o) => (
              <li key={o.id}><span className="chip">{o.kind}</span> {o.text} <span className={`chip ${o.status === "sent" ? "green" : "amber"}`}>{o.status}</span>
                {o.status === "draft" && <button className="btn ghost small" style={{ marginLeft: 4 }} onClick={() => mutate((w) => approveOutbox(w, o.id))}>Approve (simulated send)</button>}</li>
            ))}</ul>)}
        </section>
      </div>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>{en ? "Orders" : "অর্ডার"}</h2>
        <div className="table-wrap"><table>
          <thead><tr><th>Ref</th><th>Created</th><th>Items</th><th>Subtotal</th><th>Delivery</th><th>Total</th><th>Commission</th><th>Payment</th><th>Fulfillment</th></tr></thead>
          <tbody>{[...ws.orders].reverse().map((o) => (
            <tr key={o.ref}><td>{o.ref} {o.sample && <span className="chip">Sample history</span>}</td><td>{new Date(o.createdAt).toLocaleString()}</td>
              <td>{o.lines.map((l) => `${l.variantId}×${l.qty}`).join(", ")}</td><td>{bdt(o.subtotal)}</td><td>{bdt(o.shipping)}</td><td><strong>{bdt(o.total)}</strong></td>
              <td>{o.commission ? `${bdt(o.commission)} (${o.resellerCode})` : "—"}</td>
              <td><span className={`chip ${o.payment === "paid" ? "green" : o.payment === "possible_match" ? "blue" : "amber"}`}>{o.payment}</span></td><td>{o.fulfillment}</td></tr>
          ))}</tbody>
        </table></div>
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>{en ? "Your data" : "আপনার ডেটা"}</h2>
        <p className="small muted">The seller owns this workspace. It lives in this browser&apos;s IndexedDB; nothing is stored on our server.</p>
        <div className="row">
          <button className="btn secondary small" onClick={() => download(`workspace-${ws.sessionId}.json`, JSON.stringify(ws, null, 2), "application/json")}>Export workspace JSON</button>
          <button className="btn secondary small" onClick={() => download("orders.csv", [["ref", "createdAt", "items", "subtotal", "shipping", "total", "commission", "payment", "fulfillment"].join(","), ...ws.orders.map((o) => [o.ref, o.createdAt, o.lines.map((l) => `${l.variantId}x${l.qty}`).join(" "), o.subtotal, o.shipping, o.total, o.commission, o.payment, o.fulfillment].map(csvCell).join(","))].join("\n"), "text/csv")}>Export orders CSV</button>
          <button className="btn danger small" onClick={async () => {
            if (!store || !confirm("Delete ALL workspace data (orders, chats, audit, memory)? Catalog fixture stock is restored.")) return;
            const empty = { ...fixtureWorkspace(ws.sessionId), orders: [], audit: [] };
            await store.replace(empty); setMsg("All data deleted.");
          }}>Delete all</button>
        </div>
      </section>
    </div>
  );
}
