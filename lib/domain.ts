// Data contract for Inbox to Order. All money is integer BDT, all times ISO strings.
// Everything in this file is fictional demo data.

export type Channel = "messenger" | "whatsapp";
export type Role = "buyer" | "assistant" | "seller";
export type Mode = "live" | "rules" | "seller";
export type Zone = "inside" | "outside";

export interface Product { id: string; nameBn: string; nameEn: string; aliases: string[] }
export interface Variant { id: string; productId: string; attrs: { color: string; size: string }; price: number; seedStock: number }

export interface Message {
  id: string; conversationId: string; channel: Channel; role: Role; text: string;
  mode: Mode; kbRefs: string[]; at: string; agent?: string; quickReplies?: string[];
}

export interface DraftLine { variantId: string; qty: number; sourceMessageId: string; issue?: string; alternatives?: string[] }
export type DraftStatus = "pending" | "blocked" | "awaiting_buyer" | "ready" | "confirmed";
export interface Draft {
  id: string; conversationId: string; revision: number; lines: DraftLine[]; zone?: Zone;
  zoneSourceMessageId?: string; resellerCode?: string; status: DraftStatus; changedFields: string[];
  updatedAt: string; createdAt: string; mode: Mode;
}

export type PaymentStatus = "unpaid" | "possible_match" | "paid";
export type Fulfillment = "ready" | "courier_draft";
export interface OrderLine { variantId: string; qty: number; unitPrice: number }
export interface Order {
  ref: string; draftId: string; conversationId: string; revision: number; idempotencyKey: string;
  lines: OrderLine[]; subtotal: number; shipping: number; total: number; commission: number;
  resellerCode?: string; zone: Zone; payment: PaymentStatus; fulfillment: Fulfillment;
  paymentMatch?: { trxMasked: string; amount: number; provider: string };
  createdAt: string; sample?: boolean;
}

export interface AuditEvent {
  id: string; at: string; type: string; agent: string; role: Role | "system"; mode: Mode | "system";
  ref: string; traceId: string; before?: Record<string, string | number | boolean>;
  after?: Record<string, string | number | boolean>; sample?: boolean;
}

export interface ConversationContext {
  discussedVariants: string[]; // most recent last
  selectedVariant?: string; zone?: Zone; draftId?: string; draftRevision?: number;
  pendingQuestion?: "zone" | "variant" | "memory_optin";
}
export interface Conversation {
  id: string; channel: Channel; label: string; messages: Message[]; context: ConversationContext;
  needsReview: boolean; memoryAsked?: boolean;
}

export interface BuyerMemory { conversationId: string; preferredSize?: string; zone?: Zone; lastOrderRef?: string; savedAt: string; expiresAt: string }

export interface Automations { lowStock: boolean; followUp: boolean; unpaidReminder: boolean; autoCourier: boolean }
export interface Settings { formOfAddress: "apni" | "tumi"; automations: Automations; lang: "bn" | "en" }

export interface PaymentRecord { id: string; provider: string; amount: number; trxMasked: string; senderMasked: string; at: string; matchedRef?: string; status: "unmatched" | "possible_match" | "paid" }
export interface OutboxItem { id: string; kind: string; text: string; ref: string; status: "draft" | "sent"; at: string; agent: string }
export interface ContentPost { id: string; variantOrProduct: string; kind: string; text: string; publishedAt?: string }

export interface Workspace {
  sessionId: string; version: number; stock: Record<string, number>; conversations: Conversation[];
  drafts: Draft[]; orders: Order[]; audit: AuditEvent[]; buyerMemory: BuyerMemory[]; settings: Settings;
  payments: PaymentRecord[]; outbox: OutboxItem[]; posts: ContentPost[];
}

// ---------------------------------------------------------------- Shop seed
export const SHOP = { nameEn: "Naksha Studio", nameBn: "নকশা স্টুডিও" };
export const DELIVERY_FEE: Record<Zone, number> = { inside: 70, outside: 120 };

export const PRODUCTS: Product[] = [
  { id: "KURTI", nameBn: "লিনেন কুর্তি", nameEn: "Linen Kurti", aliases: ["কুর্তি", "কুর্তা", "kurti", "kurta", "kurtí", "জামা", "jama", "linen"] },
  { id: "TOTE", nameBn: "কটন টোট ব্যাগ", nameEn: "Cotton Tote", aliases: ["টোট", "ব্যাগ", "bag", "tote", "byag", "beg"] },
];

export const VARIANTS: Variant[] = [
  { id: "BLACK-M", productId: "KURTI", attrs: { color: "black", size: "M" }, price: 790, seedStock: 1 },
  { id: "BLACK-L", productId: "KURTI", attrs: { color: "black", size: "L" }, price: 790, seedStock: 0 },
  { id: "NAVY-L", productId: "KURTI", attrs: { color: "navy", size: "L" }, price: 790, seedStock: 2 },
  { id: "NATURAL-ONE", productId: "TOTE", attrs: { color: "natural", size: "ONE" }, price: 350, seedStock: 3 },
];

export const COLOR_LABEL: Record<string, { bn: string; en: string }> = {
  black: { bn: "কালো", en: "Black" }, navy: { bn: "নেভি", en: "Navy" }, natural: { bn: "ন্যাচারাল", en: "Natural" },
};

export const ALIASES = {
  color: { black: ["কালো", "kalo", "black", "kala", "কালা"], navy: ["নেভি", "navy", "nevi", "nevy", "নীল", "blue"], natural: ["natural", "ন্যাচারাল"] } as Record<string, string[]>,
  size: { M: ["m", "এম", "মিডিয়াম", "medium", "midium"], L: ["l", "এল", "লার্জ", "large", "larj"] } as Record<string, string[]>,
  quantity: {
    1: ["1", "১", "এক", "একটা", "একটি", "ekta", "ekti", "one", "1ta", "১টা", "1ti", "১টি"],
    2: ["2", "২", "দুই", "দুইটা", "দুটো", "দুটা", "দুইটি", "duita", "duto", "two", "2ta", "২টা", "2ti", "২টি"],
    3: ["3", "৩", "তিন", "তিনটা", "তিনটি", "tinta", "three", "3ta", "৩টা"],
    4: ["4", "৪", "চার", "চারটা", "চারটি", "charta", "four", "4ta", "৪টা"],
    5: ["5", "৫", "পাঁচ", "পাঁচটা", "পাঁচটি", "pachta", "five", "5ta", "৫টা"],
  } as Record<number, string[]>,
  purchase: ["দেন", "দিন", "পাঠান", "নিব", "নেব", "নিবো", "নেবো", "চাই", "লাগবে", "অর্ডার", "den", "din", "pathan", "nibo", "nebo", "lagbe", "chai", "order", "buy", "want", "give", "diben", "deben", "diba", "দিবেন", "দেবেন", "দিবা"],
};

export interface KBEntry { id: string; titleEn: string; titleBn: string; textBn: string; textEn: string }
export const KB: KBEntry[] = [
  { id: "KB-SIZE", titleEn: "Size chart", titleBn: "সাইজ চার্ট", textBn: "M — বুক ৩৮\", L — বুক ৪০\"।", textEn: "M — chest 38\", L — chest 40\"." },
  { id: "KB-RETURN", titleEn: "Returns", titleBn: "রিটার্ন", textBn: "ত্রুটিপূর্ণ পণ্য ৩ দিনের মধ্যে এক্সচেঞ্জ করা যায়।", textEn: "Defective items can be exchanged within 3 days." },
  { id: "KB-DELIVERY", titleEn: "Delivery time", titleBn: "ডেলিভারি সময়", textBn: "ঢাকার ভিতরে ১–২ দিন, ঢাকার বাইরে ২–৪ দিন।", textEn: "Inside Dhaka 1–2 days, outside Dhaka 2–4 days." },
  { id: "KB-PAY", titleEn: "Payment", titleBn: "পেমেন্ট", textBn: "ক্যাশ অন ডেলিভারি, বিকাশ/নগদ। চ্যাটে কোনো পেমেন্ট তথ্য/পিন/OTP নেওয়া হয় না।", textEn: "Cash on delivery, bKash/Nagad. No payment details, PIN or OTP are ever collected in chat." },
  { id: "KB-ZONES", titleEn: "Delivery zones", titleBn: "ডেলিভারি জোন", textBn: "ঢাকার ভিতরে ৳৭০, ঢাকার বাইরে ৳১২০।", textEn: "Inside Dhaka BDT 70, outside Dhaka BDT 120." },
];

export const ZONE_AREAS: Record<Zone, string[][]> = {
  inside: [
    ["mirpur", "মিরপুর"], ["uttara", "উত্তরা"], ["dhanmondi", "ধানমন্ডি", "dhanmandi"], ["mohammadpur", "মোহাম্মদপুর", "mohammodpur"],
    ["gulshan", "গুলশান"], ["banani", "বনানী"], ["badda", "বাড্ডা"], ["rampura", "রামপুরা"], ["khilgaon", "খিলগাঁও", "khilgao"],
    ["jatrabari", "যাত্রাবাড়ী", "jatrabari"], ["malibagh", "মালিবাগ"], ["motijheel", "মতিঝিল", "motijhil"], ["tejgaon", "তেজগাঁও", "tejgao"], ["lalbagh", "লালবাগ"],
  ],
  outside: [
    ["chattogram", "ctg", "chittagong", "চট্টগ্রাম"], ["sylhet", "সিলেট"], ["rajshahi", "রাজশাহী"], ["khulna", "খুলনা"], ["barishal", "barisal", "বরিশাল"],
    ["rangpur", "রংপুর"], ["mymensingh", "ময়মনসিংহ"], ["cumilla", "comilla", "কুমিল্লা"], ["gazipur", "গাজীপুর"], ["narayanganj", "নারায়ণগঞ্জ"],
    ["savar", "সাভার"], ["bogura", "bogra", "বগুড়া"],
  ],
};

export interface Reseller { code: string; name: string; rate: number }
export const RESELLERS: Reseller[] = [
  { code: "RS-RUMA", name: "Ruma (demo reseller)", rate: 0.10 },
  { code: "RS-TANIA", name: "Tania (demo reseller)", rate: 0.08 },
];

// ---------------------------------------------------------------- helpers
export const variantById = (id: string) => VARIANTS.find((v) => v.id === id);
export const productById = (id: string) => PRODUCTS.find((p) => p.id === id);
export function variantLabel(id: string, lang: "bn" | "en" = "bn"): string {
  const v = variantById(id); if (!v) return id;
  const p = productById(v.productId)!;
  const c = COLOR_LABEL[v.attrs.color]?.[lang] ?? v.attrs.color;
  const size = v.attrs.size === "ONE" ? "" : ` ${v.attrs.size}`;
  return `${lang === "bn" ? p.nameBn : p.nameEn} — ${c}${size}`;
}
export const bdt = (n: number) => `BDT ${n.toLocaleString("en-US")}`;
export const nowIso = () => new Date().toISOString();
export function rid(prefix = "", len = 8): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = ""; const buf = new Uint8Array(len);
  globalThis.crypto.getRandomValues(buf);
  for (const b of buf) s += chars[b % chars.length];
  return prefix + s;
}

export function seedStock(): Record<string, number> {
  return Object.fromEntries(VARIANTS.map((v) => [v.id, v.seedStock]));
}

export const DEFAULT_SETTINGS: Settings = {
  formOfAddress: "apni", lang: "bn",
  automations: { lowStock: true, followUp: true, unpaidReminder: true, autoCourier: true },
};

/** Sample history: shown on /admin and /audit, never alters fixture stock. */
export function sampleHistory(): { orders: Order[]; audit: AuditEvent[] } {
  const day = (d: number, h: number) => new Date(Date.UTC(2026, 10, 30 - d, h, 0, 0)).toISOString();
  const orders: Order[] = [
    { ref: "NS-SMPL01", draftId: "sample-1", conversationId: "sample", revision: 1, idempotencyKey: "sample-1", lines: [{ variantId: "NATURAL-ONE", qty: 2, unitPrice: 350 }], subtotal: 700, shipping: 70, total: 770, commission: 0, zone: "inside", payment: "paid", fulfillment: "ready", createdAt: day(3, 5), sample: true },
    { ref: "NS-SMPL02", draftId: "sample-2", conversationId: "sample", revision: 2, idempotencyKey: "sample-2", lines: [{ variantId: "NAVY-L", qty: 1, unitPrice: 790 }], subtotal: 790, shipping: 120, total: 910, commission: 0, zone: "outside", payment: "unpaid", fulfillment: "ready", createdAt: day(2, 9), sample: true },
    { ref: "NS-SMPL03", draftId: "sample-3", conversationId: "sample", revision: 1, idempotencyKey: "sample-3", lines: [{ variantId: "BLACK-M", qty: 1, unitPrice: 790 }], subtotal: 790, shipping: 70, total: 860, commission: 0, zone: "inside", payment: "unpaid", fulfillment: "courier_draft", createdAt: day(1, 6), sample: true },
    { ref: "NS-SMPL04", draftId: "sample-4", conversationId: "sample", revision: 1, idempotencyKey: "sample-4", lines: [{ variantId: "NATURAL-ONE", qty: 1, unitPrice: 350 }, { variantId: "NAVY-L", qty: 1, unitPrice: 790 }], subtotal: 1140, shipping: 120, total: 1260, commission: 114, resellerCode: "RS-RUMA", zone: "outside", payment: "paid", fulfillment: "courier_draft", createdAt: day(1, 11), sample: true },
  ];
  const audit: AuditEvent[] = [];
  orders.forEach((o, i) => {
    audit.push({ id: `sample-a${i}a`, at: o.createdAt, type: "draft_approved", agent: "Order Agent", role: "seller", mode: "seller", ref: o.ref, traceId: `sample-t${i}`, after: { revision: o.revision }, sample: true });
    audit.push({ id: `sample-a${i}b`, at: o.createdAt, type: "order_created", agent: "Order Agent", role: "seller", mode: "seller", ref: o.ref, traceId: `sample-t${i}`, after: { total: o.total, payment: o.payment }, sample: true });
    if (o.payment === "paid") audit.push({ id: `sample-a${i}c`, at: o.createdAt, type: "payment_marked_paid", agent: "Payment Agent", role: "seller", mode: "seller", ref: o.ref, traceId: `sample-t${i}`, after: { payment: "paid" }, sample: true });
    if (o.fulfillment === "courier_draft") audit.push({ id: `sample-a${i}d`, at: o.createdAt, type: "courier_draft_created", agent: "Courier Agent", role: "system", mode: "rules", ref: o.ref, traceId: `sample-t${i}`, after: { cod: o.payment === "paid" ? 0 : o.total }, sample: true });
  });
  return { orders, audit };
}

export function fixtureWorkspace(sessionId: string): Workspace {
  const h = sampleHistory();
  return {
    sessionId, version: 1, stock: seedStock(), drafts: [], orders: h.orders, audit: h.audit,
    conversations: [
      { id: "c-messenger", channel: "messenger", label: "Messenger · Buyer A", messages: [], context: { discussedVariants: [] }, needsReview: false },
      { id: "c-whatsapp", channel: "whatsapp", label: "WhatsApp · Buyer B", messages: [], context: { discussedVariants: [] }, needsReview: false },
    ],
    buyerMemory: [], settings: structuredClone(DEFAULT_SETTINGS), payments: [], outbox: [], posts: [],
  };
}

// ---------------------------------------------------------------- Interpreter schema
export const INTENTS = ["greeting", "browse", "price_or_stock", "shipping", "policy_question", "purchase", "adjust_draft", "accept_alternative", "needs_review"] as const;
export type Intent = (typeof INTENTS)[number];
export interface InterpItem { product: string | null; color: string | null; size: string | null; quantity: number | null }
export interface Interpretation {
  intent: Intent; items: InterpItem[]; zone: Zone | null; area_text: string | null;
  missing: string[]; kb_refs: string[]; language: "bn" | "banglish" | "en" | "mixed";
}
export const INTERPRETER_JSON_SCHEMA = {
  type: "object", additionalProperties: false,
  required: ["intent", "items", "zone", "area_text", "missing", "kb_refs", "language"],
  properties: {
    intent: { type: "string", enum: [...INTENTS] },
    items: { type: "array", items: { type: "object", additionalProperties: false, required: ["product", "color", "size", "quantity"], properties: {
      product: { type: ["string", "null"], enum: ["KURTI", "TOTE", null] }, color: { type: ["string", "null"], enum: ["black", "navy", "natural", null] },
      size: { type: ["string", "null"], enum: ["M", "L", "ONE", null] }, quantity: { type: ["integer", "null"] } } } },
    zone: { type: ["string", "null"], enum: ["inside", "outside", null] },
    area_text: { type: ["string", "null"] },
    missing: { type: "array", items: { type: "string" } },
    kb_refs: { type: "array", items: { type: "string", enum: KB.map((k) => k.id) } },
    language: { type: "string", enum: ["bn", "banglish", "en", "mixed"] },
  },
} as const;
