// Content Agent — template posts grounded ONLY in catalog price + current stock.
import { DELIVERY_FEE, PRODUCTS, SHOP, VARIANTS, bdt, nowIso, rid, variantLabel, type Workspace } from "../domain";
import { addAudit, newTraceId } from "../audit";
import { toBnDigits, toLatinDigits } from "./util";

export type PostKind = "fb_bn" | "fb_en" | "live_script" | "whatsapp_status";
export const POST_KINDS: { kind: PostKind; label: string }[] = [
  { kind: "fb_bn", label: "Facebook post (Bangla)" }, { kind: "fb_en", label: "Facebook post (English)" },
  { kind: "live_script", label: "Live-sale script" }, { kind: "whatsapp_status", label: "WhatsApp status" },
];

export const BANNED_PHRASES = [
  "best quality guaranteed", "100% original", "review", "রিভিউ", "limited time", "only few left", "few left", "hurry",
  "সীমিত সময়", "অল্প কয়েকটি বাকি", "guaranteed", "গ্যারান্টি", "best seller", "বেস্ট সেলার", "sold out fast", "1000+ customers",
];

const stockNote = (s: number, lang: "bn" | "en") => (s <= 1 ? (lang === "bn" ? ` · স্টকে ${toBnDigits(s)}টি` : ` · ${s} in stock`) : "");

export function inStockVariants(ws: Workspace, productId: string) {
  return VARIANTS.filter((v) => v.productId === productId && (ws.stock[v.id] ?? 0) > 0);
}

export function generatePosts(ws: Workspace, productId: string): Record<PostKind, string> {
  const p = PRODUCTS.find((x) => x.id === productId);
  if (!p) throw new Error("Unknown product");
  const vs = inStockVariants(ws, productId);
  if (vs.length === 0) {
    const none = { bn: `${p.nameBn} এখন স্টকে নেই।`, en: `${p.nameEn} is currently out of stock.` };
    return { fb_bn: none.bn, fb_en: none.en, live_script: `${none.bn}\n${none.en}`, whatsapp_status: none.bn };
  }
  const linesBn = vs.map((v) => `• ${variantLabel(v.id, "bn")} — ${bdt(v.price)}${stockNote(ws.stock[v.id], "bn")}`).join("\n");
  const linesEn = vs.map((v) => `• ${variantLabel(v.id, "en")} — ${bdt(v.price)}${stockNote(ws.stock[v.id], "en")}`).join("\n");
  const feeBn = `ডেলিভারি: ঢাকার ভিতরে ${bdt(DELIVERY_FEE.inside)}, বাইরে ${bdt(DELIVERY_FEE.outside)}।`;
  const feeEn = `Delivery: inside Dhaka ${bdt(DELIVERY_FEE.inside)}, outside ${bdt(DELIVERY_FEE.outside)}.`;
  return {
    fb_bn: `${SHOP.nameBn} — ${p.nameBn}\n\n${linesBn}\n\n${feeBn}\nক্যাশ অন ডেলিভারি / বিকাশ / নগদ।\nঅর্ডার করতে ইনবক্সে রং ও সাইজ লিখুন।`,
    fb_en: `${SHOP.nameEn} — ${p.nameEn}\n\n${linesEn}\n\n${feeEn}\nCash on delivery / bKash / Nagad.\nMessage us the colour and size to order.`,
    live_script: `আসসালামু আলাইকুম! আজ দেখাচ্ছি ${p.nameBn}।\n${linesBn}\nকমেন্টে লিখুন রং + সাইজ + কয়টা (যেমন "${exampleClaim(vs[0].id)}")।\nসেলার কনফার্ম করার পরেই অর্ডার নিশ্চিত হবে।`,
    whatsapp_status: `${SHOP.nameBn}: ${p.nameBn} — ${bdt(vs[0].price)} থেকে। ${vs.map((v) => variantLabel(v.id, "bn").split("— ")[1]).join(", ")}। মেসেজ করুন।`,
  };
}

function exampleClaim(variantId: string) {
  const v = VARIANTS.find((x) => x.id === variantId)!;
  return v.attrs.size === "ONE" ? "tote 1ta" : `${v.attrs.color} ${v.attrs.size} 1ta`;
}

export interface Violation { kind: "price" | "banned_phrase" | "out_of_stock"; detail: string }

/** Deterministic grounding check — any price not in catalog/fees, banned phrases, out-of-stock variants advertised. */
export function groundingCheck(text: string, ws: Workspace): Violation[] {
  const out: Violation[] = [];
  const allowed = new Set<number>([...VARIANTS.map((v) => v.price), ...Object.values(DELIVERY_FEE)]);
  const norm = toLatinDigits(text);
  const re = /(?:BDT|Tk\.?|৳|টাকা)\s*([\d,]+)|([\d,]+)\s*(?:টাকা|tk|taka|BDT)/gi;
  for (const m of norm.matchAll(re)) {
    const n = Number((m[1] ?? m[2]).replace(/,/g, ""));
    if (Number.isFinite(n) && !allowed.has(n)) out.push({ kind: "price", detail: `Price ${n} is not in the catalog` });
  }
  const low = text.toLowerCase();
  for (const b of BANNED_PHRASES) if (low.includes(b.toLowerCase())) out.push({ kind: "banned_phrase", detail: `Banned phrase: "${b}"` });
  for (const v of VARIANTS) {
    if ((ws.stock[v.id] ?? 0) > 0) continue;
    if (text.includes(variantLabel(v.id, "en")) || text.includes(variantLabel(v.id, "bn")))
      out.push({ kind: "out_of_stock", detail: `${v.id} is out of stock but advertised` });
  }
  return out;
}

export function publishPost(ws: Workspace, productId: string, kind: string, text: string) {
  const violations = groundingCheck(text, ws);
  if (violations.length) throw new Error("Grounding check failed: " + violations.map((v) => v.detail).join("; "));
  const post = { id: rid("P-"), variantOrProduct: productId, kind, text, publishedAt: nowIso() };
  ws.posts.push(post);
  addAudit(ws, { type: "content_published_simulated", agent: "Content Agent", role: "seller", mode: "rules", ref: post.id, traceId: newTraceId(), after: { kind, product: productId, chars: text.length } });
  return post;
}
