// Courier Agent — booking DRAFTS only. Real courier APIs are roadmap.
import { variantById, type Order, type Workspace } from "../domain";
import { addAudit, newTraceId } from "../audit";

export interface CourierRow { ref: string; zone: string; cod: number; items: string; weightKg: number; fulfillment: string; payment: string; sample: boolean }
const UNIT_KG: Record<string, number> = { KURTI: 0.3, TOTE: 0.2 };

export function courierRow(o: Order): CourierRow {
  const weight = o.lines.reduce((s, l) => s + (UNIT_KG[variantById(l.variantId)?.productId ?? ""] ?? 0.3) * l.qty, 0);
  return {
    ref: o.ref, zone: o.zone === "inside" ? "Inside Dhaka" : "Outside Dhaka", cod: o.payment === "paid" ? 0 : o.total,
    items: o.lines.map((l) => `${l.variantId} x${l.qty}`).join("; "), weightKg: Math.round(weight * 100) / 100,
    fulfillment: o.fulfillment, payment: o.payment, sample: !!o.sample,
  };
}
export const courierRows = (ws: Workspace) => ws.orders.map(courierRow);

export function createCourierDraft(ws: Workspace, ref: string): CourierRow {
  const o = ws.orders.find((x) => x.ref === ref);
  if (!o) throw new Error("Order not found");
  if (o.fulfillment !== "ready") throw new Error("Order is not ready");
  o.fulfillment = "courier_draft";
  const row = courierRow(o);
  addAudit(ws, { type: "courier_draft_created", agent: "Courier Agent", role: "seller", mode: "rules", ref, traceId: newTraceId(), before: { fulfillment: "ready" }, after: { fulfillment: "courier_draft", cod: row.cod, weightKg: row.weightKg } });
  return row;
}

const esc = (v: string | number) => { const s = String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export function toCsv(rows: CourierRow[]): string {
  const head = ["ref", "zone", "cod_bdt", "items", "weight_kg", "fulfillment"];
  return [head.join(","), ...rows.map((r) => [r.ref, r.zone, r.cod, r.items, r.weightKg, r.fulfillment].map(esc).join(","))].join("\n");
}
