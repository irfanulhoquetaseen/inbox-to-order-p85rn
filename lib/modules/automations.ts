// Automations — create DRAFT outbox items only. Nothing is sent to a buyer without seller approval.
import { bdt, rid, type OutboxItem, type Workspace } from "../domain";
import { addAudit, newTraceId } from "../audit";

const FOLLOW_UP_IDLE_MS = 30 * 60 * 1000;
const UNPAID_MS = 24 * 60 * 60 * 1000;

function exists(ws: Workspace, kind: string, ref: string, day: string) {
  return ws.outbox.some((o) => o.kind === kind && o.ref === ref && o.at.slice(0, 10) === day);
}

export function runAutomationTick(ws: Workspace, now: Date = new Date()): string[] {
  const a = ws.settings.automations;
  const at = now.toISOString(); const day = at.slice(0, 10);
  const created: string[] = [];
  const add = (kind: string, ref: string, text: string, agent: string) => {
    if (exists(ws, kind, ref, day)) return;
    const item: OutboxItem = { id: rid("OB-"), kind, text, ref, status: "draft", at, agent };
    ws.outbox.push(item);
    addAudit(ws, { type: "outbox_draft_created", agent, role: "system", mode: "rules", ref, traceId: newTraceId(), at, after: { kind, status: "draft" } });
    created.push(item.id);
  };
  if (a.lowStock) {
    for (const [variantId, s] of Object.entries(ws.stock)) {
      if (s <= 1) add("low_stock_alert", variantId, `Low stock: ${variantId} has ${s} left. Consider restocking.`, "Insights Agent");
    }
  }
  if (a.followUp) {
    for (const d of ws.drafts) {
      if (d.status === "confirmed") continue;
      if (now.getTime() - new Date(d.updatedAt).getTime() > FOLLOW_UP_IDLE_MS)
        add("follow_up_draft", d.id, "আপনার অর্ডারটি কি কনফার্ম করবেন? কোনো প্রশ্ন থাকলে জানাবেন। (Draft — seller must approve before sending)", "Orchestrator");
    }
  }
  if (a.unpaidReminder) {
    for (const o of ws.orders) {
      if (o.payment === "paid") continue;
      if (now.getTime() - new Date(o.createdAt).getTime() > UNPAID_MS)
        add("payment_reminder_draft", o.ref, `অর্ডার ${o.ref}: মোট ${bdt(o.total)}। ক্যাশ অন ডেলিভারি অথবা বিকাশ/নগদে পরিশোধ করতে পারেন। (Draft — seller must approve before sending)`, "Orchestrator");
    }
  }
  return created;
}

/** Seller approval: marks the draft as sent (simulated — no real message leaves the app). */
export function approveOutbox(ws: Workspace, id: string): OutboxItem {
  const item = ws.outbox.find((o) => o.id === id);
  if (!item) throw new Error("Outbox item not found");
  if (item.status === "sent") return item;
  item.status = "sent";
  addAudit(ws, { type: "outbox_sent_simulated", agent: item.agent, role: "seller", mode: "seller", ref: item.ref, traceId: newTraceId(), before: { status: "draft" }, after: { status: "sent", kind: item.kind } });
  return item;
}
