// Insights Agent — all numbers computed in code; briefs are templates (mode "rules").
import { KB, bdt, type Workspace } from "../domain";

export interface Insights {
  salesTotal: number; orderCount: number; pendingDrafts: number; unpaidOrders: number;
  lowStock: { variantId: string; stock: number }[]; topQuestions: { topic: string; count: number }[];
  suggestions: string[]; briefBn: string; briefEn: string;
}

export function buildInsights(ws: Workspace): Insights {
  const salesTotal = ws.orders.reduce((s, o) => s + o.total, 0);
  const orderCount = ws.orders.length;
  const pending = ws.drafts.filter((d) => d.status !== "confirmed");
  const unpaid = ws.orders.filter((o) => o.payment !== "paid");
  const lowStock = Object.entries(ws.stock).filter(([, s]) => s <= 1).map(([variantId, stock]) => ({ variantId, stock }))
    .sort((a, b) => a.stock - b.stock || a.variantId.localeCompare(b.variantId));

  const counts = new Map<string, number>();
  for (const c of ws.conversations) for (const m of c.messages) {
    if (m.role !== "assistant") continue;
    for (const k of m.kbRefs ?? []) {
      const title = KB.find((x) => x.id === k)?.titleEn ?? k;
      counts.set(title, (counts.get(title) ?? 0) + 1);
    }
    if (m.agent) counts.set(`Agent: ${m.agent}`, (counts.get(`Agent: ${m.agent}`) ?? 0) + 1);
  }
  const topQuestions = [...counts.entries()].map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic)).slice(0, 5);

  const suggestions: string[] = [];
  for (const l of lowStock) suggestions.push(l.stock === 0 ? `Restock ${l.variantId} (out of stock)` : `Restock ${l.variantId} (${l.stock} left)`);
  for (const d of pending.slice(0, 3)) suggestions.push(`Follow up draft ${d.id} (${d.status})`);
  for (const o of unpaid.slice(0, 3)) suggestions.push(`Check payment for ${o.ref} (${bdt(o.total)})`);

  const briefEn = `Rules brief: ${orderCount} orders, sales ${bdt(salesTotal)}. ${pending.length} drafts awaiting action, ${unpaid.length} unpaid orders. Low stock: ${lowStock.map((l) => `${l.variantId}=${l.stock}`).join(", ") || "none"}.`;
  const briefBn = `রুলস ব্রিফ: মোট ${orderCount}টি অর্ডার, বিক্রি ${bdt(salesTotal)}। ${pending.length}টি ড্রাফট অপেক্ষায়, ${unpaid.length}টি অর্ডারের পেমেন্ট বাকি। কম স্টক: ${lowStock.map((l) => `${l.variantId}=${l.stock}`).join(", ") || "নেই"}।`;
  return { salesTotal, orderCount, pendingDrafts: pending.length, unpaidOrders: unpaid.length, lowStock, topQuestions, suggestions, briefBn, briefEn };
}
