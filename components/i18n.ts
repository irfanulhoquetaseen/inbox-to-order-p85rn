// Presentation-only helpers for the language toggle. No business logic lives here.
export type Lang = "bn" | "en";

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Latin digits → Bangla digits. */
export const toBnDigits = (s: string) => s.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);

/** Number with grouping: 1,700 (en) or ১,৭০০ (bn). */
export const num = (n: number, lang: Lang) => {
  const s = n.toLocaleString("en-US");
  return lang === "bn" ? toBnDigits(s) : s;
};

/** Money: BDT 1,700 (en) or ৳১,৭০০ (bn). */
export const money = (n: number, lang: Lang) => (lang === "bn" ? `৳${num(n, "bn")}` : `BDT ${num(n, "en")}`);

/**
 * Localise free text produced in code (briefs, blockers): in Bangla mode, "BDT 1,700" becomes "৳১,৭০০" and
 * standalone numbers get Bangla digits. Tokens with letters and digits mixed (SKU codes, refs, IDs) are left as they are.
 */
export function localizeText(s: string, lang: Lang): string {
  if (lang === "en") return s;
  return s
    .replace(/BDT\s?([0-9][0-9,]*)/g, (_, n: string) => `৳${toBnDigits(n)}`)
    .replace(/(^|[^A-Za-z0-9_-])([0-9][0-9,.]*)(?![A-Za-z0-9_-])/g, (_, pre: string, n: string) => pre + toBnDigits(n));
}

/** Date/time in the selected language. */
export const dateTime = (iso: string, lang: Lang, opts: Intl.DateTimeFormatOptions = { dateStyle: "medium", timeStyle: "short" }) =>
  new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", opts.timeStyle ? { ...opts, hourCycle: "h23" } : opts).format(new Date(iso));

/** Conversation and storage labels that come from fixture data. */
export const convLabel = (label: string, lang: Lang) => (lang === "en" ? label : label.replace("Buyer", "ক্রেতা"));
export const storeLabel = (label: string, lang: Lang) => (lang === "en" ? label : label.replace("This browser's demo", "এই ব্রাউজারের ডেমো"));
/** Draft change markers ("line:1", "zone") shown to the seller. */
export const changedLabel = (f: string, lang: Lang) => {
  const m = /^line:(\d+)$/.exec(f);
  if (m) return lang === "en" ? `line ${Number(m[1]) + 1}` : `লাইন ${num(Number(m[1]) + 1, "bn")}`;
  return lang === "en" ? f : ({ zone: "জোন", lines: "লাইন", reseller: "রিসেলার" } as Record<string, string>)[f] ?? f;
};

/** Labels for status values shown in chips and tables. */
const STATUS: Record<string, [string, string]> = {
  pending: ["pending", "অপেক্ষমাণ"],
  blocked: ["blocked", "আটকে আছে"],
  awaiting_buyer: ["awaiting buyer", "ক্রেতার অপেক্ষায়"],
  ready: ["ready", "প্রস্তুত"],
  confirmed: ["confirmed", "কনফার্মড"],
  unpaid: ["unpaid", "বকেয়া"],
  possible_match: ["possible match", "সম্ভাব্য মিল"],
  paid: ["paid", "পরিশোধিত"],
  unmatched: ["no match", "মিল নেই"],
  courier_draft: ["courier draft", "কুরিয়ার ড্রাফট"],
  draft: ["draft", "ড্রাফট"],
  sent: ["sent", "পাঠানো হয়েছে"],
  inside: ["Inside Dhaka", "ঢাকার ভিতরে"],
  outside: ["Outside Dhaka", "ঢাকার বাইরে"],
  live: ["Live AI", "লাইভ AI"],
  rules: ["Rules", "রুলস"],
  seller: ["Seller", "বিক্রেতা"],
  buyer: ["buyer", "ক্রেতা"],
  assistant: ["assistant", "সহকারী"],
  system: ["system", "সিস্টেম"],
};
export const statusLabel = (v: string, lang: Lang) => STATUS[v]?.[lang === "en" ? 0 : 1] ?? v;
