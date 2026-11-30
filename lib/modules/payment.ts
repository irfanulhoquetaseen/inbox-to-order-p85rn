// Payment Agent — parses pasted SMS text, masks identifiers, proposes a match. Never moves money.
import { nowIso, rid, type Order, type PaymentRecord, type Workspace } from "../domain";
import { addAudit, newTraceId } from "../audit";
import { toLatinDigits } from "./util";

export const PAYMENT_SAMPLES = [
  { label: "bKash · Tk 1,700", text: "You have received Tk 1,700.00 from 01712345678. Ref 0. Fee Tk 0.00. Balance Tk 5,230.00. TrxID BK7X9Q2M1A at 30/11/2026 16:40" },
  { label: "Nagad · Tk 910", text: "Nagad: Money Received. Amount: Tk 910.00 Sender: 01898765432 Ref: N/A TxnID: 7NG4K2P9XZ Balance: Tk 2,110.00 30/11/2026 17:05" },
  { label: "bKash · Tk 555 (no match)", text: "You have received Tk 555.00 from 01611223344. Ref 0. Fee Tk 0.00. Balance Tk 1,045.00. TrxID BK3M8R5T2Z at 30/11/2026 18:10" },
];

export interface ParsedPayment { provider: string; amount: number | null; trxMasked: string; senderMasked: string }

export const maskTrx = (t: string) => (t.length <= 6 ? "••••" : `${t.slice(0, 4)}••••${t.slice(-2)}`);
export const maskPhone = (p: string) => `${p.slice(0, 3)}•••••${p.slice(-3)}`;

export function parsePaymentText(raw: string): ParsedPayment {
  const text = toLatinDigits(raw.slice(0, 1000));
  const trx = text.match(/(?:TrxID|TxnID|Trx\s*ID|Txn\s*ID)[:\s]*([A-Z0-9]{6,})/i)?.[1]?.toUpperCase() ?? "";
  const provider = /nagad/i.test(text) ? "Nagad" : /bkash/i.test(text) || /^BK/.test(trx) || /TrxID/i.test(text) ? "bKash" : "unknown";
  const amt = text.match(/(?:Tk\.?|BDT|৳)\s*([\d,]+(?:\.\d+)?)/i)?.[1];
  const amount = amt ? Math.round(Number(amt.replace(/,/g, ""))) : null;
  const phone = text.match(/(?:\+?88)?(01\d{9})/)?.[1] ?? "";
  return {
    provider, amount: amount !== null && Number.isFinite(amount) ? amount : null,
    trxMasked: trx ? maskTrx(trx) : "—", senderMasked: phone ? maskPhone(phone) : "—",
  };
}

/** Unpaid (incl. possible_match) orders whose total equals the amount, newest first. */
export function proposeMatch(ws: Workspace, parsed: ParsedPayment): Order[] {
  if (parsed.amount === null) return [];
  return ws.orders.filter((o) => o.payment !== "paid" && o.total === parsed.amount)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Records a masked PaymentRecord and flags the newest matching order as possible_match. */
export function ingestPayment(ws: Workspace, raw: string): { record: PaymentRecord; candidates: string[] } {
  const p = parsePaymentText(raw);
  if (p.amount === null) throw new Error("No amount found in the text");
  const candidates = proposeMatch(ws, p);
  const record: PaymentRecord = { id: rid("PAY-"), provider: p.provider, amount: p.amount, trxMasked: p.trxMasked, senderMasked: p.senderMasked, at: nowIso(), status: "unmatched" };
  const top = candidates[0];
  if (top) {
    record.status = "possible_match"; record.matchedRef = top.ref;
    const before = top.payment;
    top.payment = "possible_match";
    top.paymentMatch = { trxMasked: p.trxMasked, amount: p.amount, provider: p.provider };
    addAudit(ws, { type: "payment_possible_match", agent: "Payment Agent", role: "system", mode: "rules", ref: top.ref, traceId: newTraceId(), before: { payment: before }, after: { payment: "possible_match", amount: p.amount, provider: p.provider } });
  } else {
    addAudit(ws, { type: "payment_unmatched", agent: "Payment Agent", role: "system", mode: "rules", ref: record.id, traceId: newTraceId(), after: { amount: p.amount, provider: p.provider } });
  }
  ws.payments.push(record);
  return { record, candidates: candidates.map((c) => c.ref) };
}

/** Seller-only action after verifying in the bKash/Nagad app. */
export function markPaid(ws: Workspace, ref: string, paymentId?: string): void {
  const o = ws.orders.find((x) => x.ref === ref);
  if (!o) throw new Error("Order not found");
  if (o.payment === "paid") return;
  const before = o.payment;
  o.payment = "paid";
  const rec = paymentId ? ws.payments.find((p) => p.id === paymentId) : ws.payments.find((p) => p.matchedRef === ref && p.status !== "paid");
  if (rec) { rec.status = "paid"; rec.matchedRef = ref; }
  addAudit(ws, { type: "payment_marked_paid", agent: "Payment Agent", role: "seller", mode: "seller", ref, traceId: newTraceId(), before: { payment: before }, after: { payment: "paid", amount: o.total } });
}
