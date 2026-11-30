"use client";
import PageHeader from "@/components/PageHeader";
import { useState } from "react";
import { useWorkspace } from "@/components/useWorkspace";
import ResetButton from "@/components/ResetButton";
import { bdt } from "@/lib/domain";
import { PAYMENT_SAMPLES, ingestPayment, markPaid, parsePaymentText } from "@/lib/modules/payment";

export default function PaymentsPage() {
  const { ws, mutate } = useWorkspace();
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const preview = text.trim() ? parsePaymentText(text) : null;

  const check = async () => {
    try {
      const r = await mutate((w) => ingestPayment(w, text));
      setText(""); // raw SMS is never stored
      setMsg(r.candidates.length ? { ok: true, text: `Possible match: ${r.candidates.join(", ")}. Verify in your app, then mark paid.` } : { ok: false, text: "No unpaid order with this amount." });
    } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
  };
  const pay = async (ref: string, paymentId?: string) => {
    try { await mutate((w) => markPaid(w, ref, paymentId)); setMsg({ ok: true, text: `${ref} marked paid (seller action, audited).` }); }
    catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
  };
  const unpaid = ws?.orders.filter((o) => o.payment !== "paid") ?? [];

  return (
    <div className="container">
      <PageHeader eyebrowEn="Studio · Rules mode" eyebrowBn="স্টুডিও · রুলস মোড" en="Payment Agent" bn="পেমেন্ট এজেন্ট" actions={<ResetButton />} />
      <p className="notice error">Never moves money. Fake SMS text is possible — verify in your bKash/Nagad app before marking paid.</p>
      <div className="grid-2" style={{ marginTop: 12 }}>
        <div className="card">
          <h2>Paste confirmation SMS</h2>
          <div className="quick">{PAYMENT_SAMPLES.map((s) => <button key={s.label} onClick={() => setText(s.text)}>{s.label}</button>)}</div>
          <textarea rows={4} value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} style={{ width: "100%", boxSizing: "border-box", marginTop: 8 }} aria-label="SMS text" />
          {preview && (
            <p className="small">Provider: <b>{preview.provider}</b> · Amount: <b>{preview.amount !== null ? bdt(preview.amount) : "—"}</b> · TrxID: {preview.trxMasked} · Sender: {preview.senderMasked}</p>
          )}
          <button className="btn small" disabled={!ws || !preview || preview.amount === null} onClick={check}>Find matching order</button>
          <p className="small muted">Only masked TrxID and sender are saved; the pasted text is discarded.</p>
          {msg && <p className={`notice ${msg.ok ? "ok" : "error"}`}>{msg.text}</p>}
        </div>
        <div className="card">
          <h2>Unpaid orders</h2>
          <div className="table-wrap"><table>
            <thead><tr><th>Ref</th><th>Total</th><th>Status</th><th></th></tr></thead>
            <tbody>{unpaid.map((o) => (
              <tr key={o.ref}>
                <td>{o.ref}{o.sample && <span className="chip"> sample</span>}</td><td>{bdt(o.total)}</td>
                <td><span className={`chip ${o.payment === "possible_match" ? "blue" : "amber"}`}>{o.payment}</span>
                  {o.paymentMatch && <div className="small muted">{o.paymentMatch.provider} {o.paymentMatch.trxMasked}</div>}</td>
                <td>{o.payment === "possible_match" && <button className="btn small" onClick={() => pay(o.ref)}>Mark paid</button>}</td>
              </tr>))}
              {unpaid.length === 0 && <tr><td colSpan={4} className="muted">All orders paid.</td></tr>}
            </tbody>
          </table></div>
          <h2>Payment records</h2>
          <div className="table-wrap"><table>
            <thead><tr><th>Provider</th><th>Amount</th><th>TrxID</th><th>Sender</th><th>Status</th></tr></thead>
            <tbody>{ws?.payments.slice().reverse().map((p) => (
              <tr key={p.id}><td>{p.provider}</td><td>{bdt(p.amount)}</td><td>{p.trxMasked}</td><td>{p.senderMasked}</td><td>{p.status}{p.matchedRef ? ` → ${p.matchedRef}` : ""}</td></tr>))}
            </tbody>
          </table></div>
        </div>
      </div>
    </div>
  );
}
