// Rules-mode Interpreter: deterministic, used when no AI key is configured or the model fails.
import { ALIASES, KB, PRODUCTS, ZONE_AREAS, type Interpretation, type InterpItem, type Zone } from "../domain";
import { INJECTION_RE } from "./redact";

export interface InterpretContext { hasDraft: boolean; offeredAlternatives: string[] }

const SUFFIXES = ["গুলো", "টা", "টি", "টো", "ের", "ে", "র", "ta", "ti", "to", "te", "er", "e", "r"];
const norm = (t: string) => t.toLowerCase().normalize("NFC");

export function tokenize(text: string): string[] {
  return norm(text).replace(/['’]/g, "").replace(/[,.!?।;:()"'“”‘’/\\|+\-]+/g, " ").split(/\s+/).filter(Boolean);
}

function lookup(tok: string, table: Record<string, string[]>): string | null {
  for (const [k, words] of Object.entries(table)) if (words.includes(tok)) return k;
  for (const suf of SUFFIXES) {
    if (tok.length > suf.length + 1 && tok.endsWith(suf)) {
      const base = tok.slice(0, -suf.length);
      for (const [k, words] of Object.entries(table)) if (words.includes(base)) return k;
    }
  }
  return null;
}

const PRODUCT_TABLE = Object.fromEntries(PRODUCTS.map((p) => [p.id, p.aliases.map(norm)]));
const QTY_TABLE = Object.fromEntries(Object.entries(ALIASES.quantity).map(([k, v]) => [k, v.map(norm)]));
const AREA_TABLE: Record<string, string[]> = {};
for (const zone of ["inside", "outside"] as Zone[]) for (const names of ZONE_AREAS[zone]) AREA_TABLE[`${zone}:${names[0]}`] = names.map(norm);

export function parseSegment(seg: string): InterpItem & { hasAttr: boolean } {
  const toks = tokenize(seg);
  let product: string | null = null, color: string | null = null, size: string | null = null, quantity: number | null = null;
  for (const t of toks) {
    product ??= lookup(t, PRODUCT_TABLE);
    color ??= lookup(t, ALIASES.color);
    // size: only exact tokens (avoid matching inside words)
    if (!size) for (const [k, w] of Object.entries(ALIASES.size)) if (w.includes(t)) size = k;
    if (quantity == null) { const q = lookup(t, QTY_TABLE); if (q) quantity = Number(q); }
  }
  if (product === "TOTE") { color ??= "natural"; size ??= "ONE"; }
  return { product, color, size, quantity, hasAttr: !!(product || color || size) };
}

export function detectZone(text: string): { zone: Zone | null; area: string | null } {
  const t = norm(text);
  if (/outside\s*dhaka|dhakar\s*(baire|bahire)|ঢাকার\s*বাইরে|out\s*of\s*dhaka/.test(t)) return { zone: "outside", area: "outside Dhaka" };
  for (const tok of tokenize(text)) {
    const hit = lookup(tok, AREA_TABLE);
    if (hit) { const [zone, area] = hit.split(":"); return { zone: zone as Zone, area }; }
  }
  if (/inside\s*dhaka|dhakar\s*(moddhe|vitore|bhitore|bhetor)|ঢাকার\s*(ভিতরে|মধ্যে|ভেতরে)|\bdhaka\b|ঢাকা/.test(t)) return { zone: "inside", area: "Dhaka" };
  return { zone: null, area: null };
}

function detectLanguage(text: string): Interpretation["language"] {
  const bn = /[ঀ-৿]/.test(text);
  const latin = /[a-z]{2,}/i.test(text);
  if (bn && latin) return "mixed";
  if (bn) return "bn";
  return /\b(ache|koto|apu|vai|bhai|den|din|diba|diben|korte|parbo|pathaben|hobe|kalo|ekta|duita|lagbe|nibo|chai|thik|ase|dam|naki|na|ki|ta|e)\b/i.test(text) ? "banglish" : "en";
}

const has = (t: string, re: RegExp) => re.test(t);

export function rulesInterpret(text: string, ctx: InterpretContext): Interpretation {
  const t = norm(text);
  const toks = tokenize(text);
  const language = detectLanguage(text);
  const { zone, area } = detectZone(text);
  const base: Interpretation = { intent: "needs_review", items: [], zone, area_text: area, missing: [], kb_refs: [], language };

  if (INJECTION_RE.test(text)) return { ...base, intent: "needs_review", missing: ["out_of_scope"] };

  // items: split into segments on commas / "and"
  const segments = norm(text).split(/,|،|\band\b|\bar\b|\baro\b|\bআর\b|আর |\+|\n/);
  const parsed = segments.map(parseSegment);
  let items: InterpItem[] = parsed.filter((p) => p.hasAttr).map(({ hasAttr: _h, ...i }) => i);
  const looseQty = parsed.find((p) => p.quantity != null)?.quantity ?? null;
  if (items.length === 1 && items[0].quantity == null && looseQty != null) items[0].quantity = looseQty;

  const purchaseVerb = toks.some((tok) => ALIASES.purchase.map(norm).includes(tok));
  const accept = has(t, /ঠিক আছে|thik ache|thik ase|\bok(ay)?\b|ওকে|আচ্ছা|accha|^\s*(ha|haa|হ্যাঁ|হ্যা|yes|ji|জি)\b/);
  const adjustWord = has(t, /হবে|hobe|change|বদল|instead|বরং|korben|kore din/);
  const question = has(t, /\?|আছে|ache|\base\b|price|দাম|\bdam\b|koto|কত|available|stock|have|পাওয়া/);
  const shippingWord = has(t, /delivery|ডেলিভারি|shipping|charge|চার্জ|pathaben|পাঠাবেন|courier|কুরিয়ার|send to|deliver/);
  const kb: string[] = [];
  if (has(t, /return|ferot|ফেরত|রিটার্ন|exchange|এক্সচেঞ্জ|bodol|বদলানো|refund/)) kb.push("KB-RETURN");
  if (has(t, /size chart|chest|মাপ|\bmap\b|measurement|সাইজ চার্ট|বুক|\bbuk\b|কত বড়/)) kb.push("KB-SIZE");
  if (has(t, /bkash|বিকাশ|nagad|নগদ|\bcod\b|payment|পেমেন্ট|cash|ক্যাশ|pay\b/)) kb.push("KB-PAY");
  if (has(t, /koto din|কত দিন|কতদিন|kobe|কবে|how long|how many days|delivery time|kotodin/)) kb.push("KB-DELIVERY");
  const browse = has(t, /ki ki|কি কি|catalog|ক্যাটালগ|products?|collection|dekhan|দেখান|\bshow\b|ki ache|কি আছে|what do you (have|sell)/);
  const greeting = has(t, /^(hi|hello|hey|hlw|assalamu|salam|সালাম|হাই|হ্যালো|আসসালামু|good (morning|evening))/) || toks.every((x) => ["hi", "hello", "apu", "vaiya", "bhai", "আপু", "ভাইয়া", "হাই", "হ্যালো", "salam"].includes(x));

  const r = (intent: Interpretation["intent"], extra: Partial<Interpretation> = {}): Interpretation => ({ ...base, intent, items, ...extra });

  // Accepting an offered alternative
  if (ctx.hasDraft && ctx.offeredAlternatives.length && items.length >= 1 && (accept || purchaseVerb)) return r("accept_alternative");
  if (ctx.hasDraft && items.length > 0 && (purchaseVerb || adjustWord || accept || looseQty != null) && !question) return r("adjust_draft");
  if (purchaseVerb && (items.length > 0 || looseQty != null)) {
    if (!items.length) items = [{ product: null, color: null, size: null, quantity: looseQty }];
    return r("purchase");
  }
  if (accept && looseQty != null && !items.length) return r("purchase", { items: [{ product: null, color: null, size: null, quantity: looseQty }] });
  if (kb.length && !items.length) return r("policy_question", { kb_refs: kb });
  if (items.length > 0 && (question || !purchaseVerb)) {
    if (purchaseVerb) return r("purchase");
    return r("price_or_stock", { kb_refs: kb });
  }
  if (purchaseVerb) return r("purchase", { missing: ["variant"] });
  if (kb.length) return r("policy_question", { kb_refs: kb });
  if (shippingWord || zone) return r("shipping", { kb_refs: ["KB-ZONES"] });
  if (browse) return r("browse");
  if (question && (accept || toks.length <= 6)) return r("price_or_stock", { missing: ["variant"] });
  if (greeting) return r("greeting");
  return r("needs_review", { missing: ["unclear"] });
}

export const KB_IDS = KB.map((k) => k.id);
