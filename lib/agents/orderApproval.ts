import { DELIVERY_FEE, RESELLERS, nowIso, rid, variantById, type Order, type Workspace } from "../domain";
import { addAudit } from "../audit";
import { getConversation, summarizeLines, validateLines } from "./order";

const bnDigits = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

export type ApproveResult =
  | { ok: true; order: Order; duplicate: boolean }
  | { ok: false; code: "not_found" | "stale_revision" | "not_ready" | "stock" | "zone" | "empty"; reason: string; latestRevision?: number };

export const idempotencyKey = (sessionId: string, draftId: string, revision: number) => `${sessionId}:${draftId}:r${revision}`;

function newRef(ws: Workspace): string {
  let ref: string;
  do { ref = rid("NS-", 6); } while (ws.orders.some((o) => o.ref === ref));
  return ref;
}

/**
 * Seller approval. Runs inside ONE store transaction: re-validates SKU, stock, quantity,
 * revision and delivery rate against the live workspace, then writes order, stock,
 * payment-pending, buyer confirmation and audit together. Validation failures return
 * before any mutation, so stock is never partially deducted.
 */
export function approveDraft(ws: Workspace, draftId: string, revision: number, traceId: string): ApproveResult {
  const key = idempotencyKey(ws.sessionId, draftId, revision);
  const existing = ws.orders.find((o) => o.idempotencyKey === key);
  if (existing) {
    addAudit(ws, { type: "duplicate_confirmation_ignored", agent: "Order Agent", role: "seller", mode: "seller", ref: existing.ref, traceId, after: { revision } });
    return { ok: true, order: existing, duplicate: true };
  }
  const d = ws.drafts.find((x) => x.id === draftId);
  if (!d) return { ok: false, code: "not_found", reason: "Draft not found" };
  if (d.status === "confirmed") {
    const o = ws.orders.find((x) => x.draftId === draftId);
    if (o) return { ok: true, order: o, duplicate: true };
  }
  if (d.revision !== revision) {
    addAudit(ws, { type: "approval_blocked_stale_revision", agent: "Order Agent", role: "seller", mode: "seller", ref: d.id, traceId, before: { revision }, after: { latest: d.revision } });
    return { ok: false, code: "stale_revision", reason: `Revision ${revision} is outdated — latest is revision ${d.revision}. Reload the latest draft.`, latestRevision: d.revision };
  }
  if (!d.lines.length) return { ok: false, code: "empty", reason: "Draft has no items" };
  if (!d.zone || !(d.zone in DELIVERY_FEE)) return { ok: false, code: "zone", reason: "Delivery zone unknown" };
  const fresh = validateLines(ws, d.lines);
  const bad = fresh.find((l) => l.issue);
  if (bad) {
    addAudit(ws, { type: "approval_blocked_stock", agent: "Order Agent", role: "seller", mode: "seller", ref: d.id, traceId, after: { variant: bad.variantId, issue: bad.issue! } });
    return { ok: false, code: "stock", reason: `Stock check failed for ${bad.variantId} (${bad.issue})` };
  }
  // Aggregate by variant (same SKU on two lines must not oversell)
  const need = new Map<string, number>();
  for (const l of d.lines) need.set(l.variantId, (need.get(l.variantId) ?? 0) + l.qty);
  for (const [vid, q] of need) if ((ws.stock[vid] ?? 0) < q) return { ok: false, code: "stock", reason: `Stock check failed for ${vid}` };

  // ---- all checks passed: write everything together
  const lines = d.lines.map((l) => ({ variantId: l.variantId, qty: l.qty, unitPrice: variantById(l.variantId)!.price }));
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);
  const shipping = DELIVERY_FEE[d.zone];
  const rate = RESELLERS.find((r) => r.code === d.resellerCode)?.rate ?? 0;
  const order: Order = {
    ref: newRef(ws), draftId: d.id, conversationId: d.conversationId, revision: d.revision, idempotencyKey: key, lines,
    subtotal, shipping, total: subtotal + shipping, commission: Math.round(subtotal * rate), resellerCode: d.resellerCode,
    zone: d.zone, payment: "unpaid", fulfillment: "ready", createdAt: nowIso(),
  };
  addAudit(ws, { type: "draft_approved", agent: "Order Agent", role: "seller", mode: "seller", ref: order.ref, traceId, after: { draft: d.id, revision: d.revision, lines: summarizeLines(d.lines) } });
  for (const [vid, q] of need) {
    const before = ws.stock[vid];
    ws.stock[vid] = before - q;
    addAudit(ws, { type: "stock_changed", agent: "Order Agent", role: "seller", mode: "seller", ref: order.ref, traceId, before: { [vid]: before }, after: { [vid]: ws.stock[vid] } });
  }
  ws.orders.push(order);
  d.status = "confirmed"; d.changedFields = [];
  addAudit(ws, { type: "order_created", agent: "Order Agent", role: "seller", mode: "seller", ref: order.ref, traceId, after: { subtotal, shipping, total: order.total, commission: order.commission } });
  addAudit(ws, { type: "payment_pending", agent: "Payment Agent", role: "system", mode: "rules", ref: order.ref, traceId, after: { payment: "unpaid", amount: order.total } });
  if (ws.settings.automations.autoCourier) {
    order.fulfillment = "courier_draft";
    addAudit(ws, { type: "courier_draft_created", agent: "Courier Agent", role: "system", mode: "rules", ref: order.ref, traceId, after: { cod: order.total, zone: order.zone } });
  }
  if (ws.settings.automations.lowStock) {
    for (const vid of need.keys()) if ((ws.stock[vid] ?? 0) <= 1) {
      ws.outbox.push({ id: rid("O-", 8), kind: "low_stock_alert", text: `Low stock: ${vid} has ${ws.stock[vid]} left`, ref: vid, status: "draft", at: nowIso(), agent: "Insights Agent" });
      addAudit(ws, { type: "low_stock_alert", agent: "Insights Agent", role: "system", mode: "rules", ref: vid, traceId, after: { stock: ws.stock[vid] } });
    }
  }
  // Buyer confirmation in chat (seller-approved event)
  const c = getConversation(ws, d.conversationId);
  const bn = ws.settings.lang !== "en";
  c.messages.push({
    id: rid("M-", 10), conversationId: c.id, channel: c.channel, role: "seller", mode: "seller", kbRefs: [], at: nowIso(), agent: "Order Agent",
    text: bn
      ? `✅ অর্ডার কনফার্ম হয়েছে! অর্ডার নম্বর: ${order.ref}\nমোট: ৳${bnDigits(order.total.toLocaleString("en-US"))} (ডেলিভারি ৳${bnDigits(shipping)} সহ)। পেমেন্ট: ক্যাশ অন ডেলিভারি / বিকাশ / নগদ।`
      : `✅ Order confirmed! Reference: ${order.ref}\nTotal: BDT ${order.total.toLocaleString("en-US")} (incl. delivery BDT ${shipping}). Payment: COD / bKash / Nagad.`,
  });
  addAudit(ws, { type: "buyer_confirmation_sent", agent: "Order Agent", role: "seller", mode: "seller", ref: order.ref, traceId });
  if (!c.memoryAsked) {
    c.memoryAsked = true; c.context.pendingQuestion = "memory_optin";
    c.messages.push({ id: rid("M-", 10), conversationId: c.id, channel: c.channel, role: "assistant", mode: "rules", kbRefs: [], at: nowIso(), agent: "Orchestrator",
      text: bn ? "পরের বার সুবিধার জন্য আপনার সাইজ ও এলাকা মনে রাখব? (৯০ দিন রাখা হবে, নাম/ফোন/ঠিকানা কখনো নয়)" : "Shall I remember your size and area for next time? (kept 90 days; never names, phones or addresses)",
      quickReplies: ["হ্যাঁ, মনে রাখুন", "না, দরকার নেই"] });
  }
  c.context.draftId = undefined; c.context.draftRevision = undefined;
  return { ok: true, order, duplicate: false };
}

export function setBuyerMemory(ws: Workspace, conversationId: string, consent: boolean, traceId: string) {
  const c = getConversation(ws, conversationId);
  c.context.pendingQuestion = undefined;
  if (!consent) { addAudit(ws, { type: "memory_declined", agent: "Orchestrator", role: "buyer", mode: "rules", ref: conversationId, traceId }); return; }
  const last = [...ws.orders].reverse().find((o) => o.conversationId === conversationId);
  const sizes = last?.lines.map((l) => variantById(l.variantId)?.attrs.size).filter((s) => s && s !== "ONE");
  ws.buyerMemory = ws.buyerMemory.filter((m) => m.conversationId !== conversationId);
  const now = new Date();
  ws.buyerMemory.push({ conversationId, preferredSize: sizes?.[0], zone: last?.zone ?? c.context.zone, lastOrderRef: last?.ref, savedAt: now.toISOString(), expiresAt: new Date(now.getTime() + 90 * 864e5).toISOString() });
  addAudit(ws, { type: "memory_saved", agent: "Orchestrator", role: "buyer", mode: "rules", ref: conversationId, traceId, after: { fields: "size,zone,lastOrderRef", retentionDays: 90 } });
}
export function deleteBuyerMemory(ws: Workspace, conversationId: string, traceId: string) {
  ws.buyerMemory = ws.buyerMemory.filter((m) => m.conversationId !== conversationId);
  addAudit(ws, { type: "memory_deleted", agent: "Orchestrator", role: "buyer", mode: "rules", ref: conversationId, traceId });
}
