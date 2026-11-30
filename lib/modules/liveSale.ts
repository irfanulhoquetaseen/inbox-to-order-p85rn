// Live Sale Agent — deterministic comment parsing + stock projection. No stock is reserved.
import { ALIASES, VARIANTS, bdt, variantLabel, type Workspace } from "../domain";
import { addAudit, newTraceId } from "../audit";
import { toLatinDigits } from "./util";

export const LIVE_SAMPLES = ["BLACK M 1ta", "price?", "dm", "NAVY L ২টা", "kalo M ekta", "tote 2ta"];
export const MAX_COMMENT = 400;

export interface Classified { kind: "claim" | "question" | "other"; variantId?: string; qty?: number; missing?: string[] }

const QUESTION = ["price", "dam", "দাম", "koto", "কত", "stock", "স্টক", "ache", "আছে", "available", "size", "সাইজ", "?", "？"];

function tokens(text: string): string[] {
  return text.toLowerCase().split(/[\s,.;:!।]+/).filter(Boolean);
}

export function classifyComment(raw: string): Classified {
  const text = raw.slice(0, MAX_COMMENT).trim();
  if (!text) return { kind: "other" };
  const toks = tokens(text);
  let color: string | undefined, size: string | undefined, qty: number | undefined, tote = false;
  for (const t of toks) {
    for (const [c, al] of Object.entries(ALIASES.color)) if (al.includes(t)) color = c;
    for (const [s, al] of Object.entries(ALIASES.size)) if (al.includes(t)) size = s;
    if (["tote", "bag", "ব্যাগ", "টোট", "byag", "beg"].includes(t)) tote = true;
    for (const [n, al] of Object.entries(ALIASES.quantity)) if (al.includes(t)) qty = Number(n);
    if (qty === undefined) {
      const m = toLatinDigits(t).match(/^(\d{1,2})(ta|ti|টা|টি|pcs|pc)?$/);
      if (m && m[2]) qty = Number(m[1]);
    }
  }
  // "black m 1" — bare digits count as quantity only after colour/size/product is known
  if (qty === undefined && (color || tote)) {
    const bare = toks.map(toLatinDigits).find((t) => /^\d{1,2}$/.test(t));
    if (bare) qty = Number(bare);
  }
  const isQuestion = QUESTION.some((q) => (q.length <= 2 ? text.includes(q) : toks.includes(q) || text.toLowerCase().includes(q)));
  if (tote || color || size) {
    if (isQuestion && qty === undefined) return { kind: "question", variantId: resolve(color, size, tote) };
    const variantId = resolve(color, size, tote);
    const missing: string[] = [];
    if (!variantId) { if (!color) missing.push("color"); if (!size) missing.push("size"); if (color && size) missing.push("variant"); }
    return { kind: "claim", variantId, qty: qty ?? 1, missing: missing.length ? missing : undefined };
  }
  if (isQuestion) return { kind: "question" };
  return { kind: "other" };
}

function resolve(color?: string, size?: string, tote?: boolean): string | undefined {
  if (tote) return "NATURAL-ONE";
  if (!color || !size) return undefined;
  const id = `${color.toUpperCase()}-${size}`;
  return VARIANTS.some((v) => v.id === id) ? id : undefined;
}

export interface QueuedComment { id: string; text: string; at: string }
export type Allocation = "draft_claim" | "waitlist" | "unclear" | "question" | "other";
export interface QueueRow extends QueuedComment { c: Classified; allocation: Allocation; reply?: string }

/** Projection only: walks the queue in arrival order against a COPY of current stock. */
export function projectQueue(queue: QueuedComment[], stock: Record<string, number>, lang: "bn" | "en" = "bn"): QueueRow[] {
  const remaining = { ...stock };
  return queue.map((q) => {
    const c = classifyComment(q.text);
    if (c.kind === "question") return { ...q, c, allocation: "question", reply: questionReply(c.variantId, stock, lang) };
    if (c.kind === "other") return { ...q, c, allocation: "other" };
    if (!c.variantId || !c.qty) return { ...q, c, allocation: "unclear" };
    const left = remaining[c.variantId] ?? 0;
    if (c.qty <= left) { remaining[c.variantId] = left - c.qty; return { ...q, c, allocation: "draft_claim" }; }
    return { ...q, c, allocation: "waitlist" };
  });
}

export function questionReply(variantId: string | undefined, stock: Record<string, number>, lang: "bn" | "en" = "bn"): string {
  const list = variantId ? VARIANTS.filter((v) => v.id === variantId) : VARIANTS;
  const parts = list.map((v) => {
    const s = stock[v.id] ?? 0;
    return lang === "bn"
      ? `${variantLabel(v.id, "bn")}: ${bdt(v.price)}${s > 0 ? ` (স্টকে ${s})` : " (স্টক শেষ)"}`
      : `${variantLabel(v.id, "en")}: ${bdt(v.price)}${s > 0 ? ` (${s} in stock)` : " (out of stock)"}`;
  });
  return (lang === "bn" ? "দাম ও স্টক: " : "Price & stock: ") + parts.join("; ");
}

/** Simulation: records an audit event only. No stock change, no order. */
export function draftLiveClaim(ws: Workspace, variantId: string, qty: number): void {
  if (!VARIANTS.some((v) => v.id === variantId)) throw new Error("Unknown variant");
  addAudit(ws, { type: "live_claim_drafted", agent: "Live Sale Agent", role: "seller", mode: "rules", ref: variantId, traceId: newTraceId(), after: { qty, stockAtDraft: ws.stock[variantId] ?? 0 } });
}
