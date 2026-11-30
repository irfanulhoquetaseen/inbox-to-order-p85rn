// Reseller Agent — deterministic commission ledger.
import { RESELLERS, type Workspace } from "../domain";

export function parseResellerCode(text: string): string | undefined {
  for (const m of text.matchAll(/RS-[A-Z]+/gi)) {
    const code = m[0].toUpperCase();
    if (RESELLERS.some((r) => r.code === code)) return code;
  }
  return undefined;
}

export function commissionFor(code: string | undefined, subtotal: number): number {
  const r = RESELLERS.find((x) => x.code === code?.toUpperCase());
  return r ? Math.round(subtotal * r.rate) : 0;
}

export interface LedgerRow { ref: string; code: string; subtotal: number; commission: number; payment: string; sample: boolean }
export interface ResellerTotal { code: string; name: string; orders: number; subtotal: number; commission: number }

export function resellerLedger(ws: Workspace): { rows: LedgerRow[]; totals: ResellerTotal[] } {
  const rows: LedgerRow[] = ws.orders.filter((o) => o.resellerCode).map((o) => ({
    ref: o.ref, code: o.resellerCode!, subtotal: o.subtotal,
    // commission is fixed at approval time; recompute only if missing
    commission: o.commission || commissionFor(o.resellerCode, o.subtotal), payment: o.payment, sample: !!o.sample,
  }));
  const totals = RESELLERS.map((r) => {
    const mine = rows.filter((x) => x.code === r.code);
    return { code: r.code, name: r.name, orders: mine.length, subtotal: mine.reduce((s, x) => s + x.subtotal, 0), commission: mine.reduce((s, x) => s + x.commission, 0) };
  });
  return { rows, totals };
}
