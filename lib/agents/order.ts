// Order Agent: Interpreter output → deterministic Validator → template Responder.
// The model (if any) only interprets. Prices, stock, fees, totals and approval are decided here.
import {
  DELIVERY_FEE, KB, PRODUCTS, RESELLERS, VARIANTS, bdt, nowIso, rid, variantById, variantLabel,
  type Conversation, type Draft, type DraftLine, type Interpretation, type Message, type Mode, type Variant, type Workspace, type Zone,
} from "../domain";
import { addAudit } from "../audit";

export type Lang = "bn" | "en";
const bnDigits = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
const L = (lang: Lang, bn: string, en: string) => (lang === "bn" ? bn : en);
const money = (lang: Lang, n: number) => (lang === "bn" ? `৳${bnDigits(n.toLocaleString("en-US"))}` : bdt(n));
const num = (lang: Lang, n: number) => (lang === "bn" ? bnDigits(n) : String(n));
const AI_NOTE: Record<Lang, string> = { bn: "", en: "" };

export function getConversation(ws: Workspace, id: string): Conversation {
  const c = ws.conversations.find((x) => x.id === id);
  if (!c) throw new Error(`Unknown conversation ${id}`);
  return c;
}
export function activeDraft(ws: Workspace, conversationId: string): Draft | undefined {
  return [...ws.drafts].reverse().find((d) => d.conversationId === conversationId && d.status !== "confirmed");
}
export function offeredAlternatives(ws: Workspace, conversationId: string): string[] {
  const d = activeDraft(ws, conversationId);
  return d ? d.lines.flatMap((l) => (l.issue ? l.alternatives ?? [] : [])) : [];
}

/** Resolve an interpreted item to catalog variants (trusted data only). */
export function resolveVariants(item: { product: string | null; color: string | null; size: string | null }): Variant[] {
  return VARIANTS.filter((v) =>
    (!item.product || v.productId === item.product) &&
    (!item.color || v.attrs.color === item.color) &&
    (!item.size || v.attrs.size === item.size));
}

export function alternativesFor(ws: Workspace, variantId: string, qty: number): string[] {
  const v = variantById(variantId)!;
  return VARIANTS.filter((x) => x.productId === v.productId && x.id !== variantId && (ws.stock[x.id] ?? 0) >= qty)
    .sort((a, b) => Number(b.attrs.size === v.attrs.size) - Number(a.attrs.size === v.attrs.size) || Number(b.attrs.color === v.attrs.color) - Number(a.attrs.color === v.attrs.color))
    .map((x) => x.id);
}

export function validateLines(ws: Workspace, lines: DraftLine[]): DraftLine[] {
  const inDraft = new Set(lines.map((l) => l.variantId));
  return lines.map((l) => {
    const stock = ws.stock[l.variantId] ?? 0;
    const qty = Math.max(1, Math.min(10, Math.floor(l.qty)));
    let issue: string | undefined;
    if (!variantById(l.variantId)) issue = "not_in_catalog";
    else if (stock <= 0) issue = "out_of_stock";
    else if (qty > stock) issue = `short:${qty}:${stock}`;
    return { ...l, qty, issue, alternatives: issue ? alternativesFor(ws, l.variantId, issue.startsWith("short") ? 1 : qty).filter((a) => !inDraft.has(a)) : undefined };
  });
}

export function draftTotals(ws: Workspace, d: Pick<Draft, "lines" | "zone" | "resellerCode">) {
  const subtotal = d.lines.reduce((s, l) => s + (variantById(l.variantId)?.price ?? 0) * l.qty, 0);
  const shipping = d.zone ? DELIVERY_FEE[d.zone] : 0;
  const rate = RESELLERS.find((r) => r.code === d.resellerCode)?.rate ?? 0;
  return { subtotal, shipping, total: subtotal + shipping, commission: Math.round(subtotal * rate) };
}

export function draftStatus(d: Pick<Draft, "lines" | "zone">): Draft["status"] {
  if (d.lines.some((l) => l.issue)) return "blocked";
  if (!d.zone) return "awaiting_buyer";
  return "ready";
}

/** Human-readable reason the Approve button is disabled (or null when approvable). */
export function approvalBlocker(ws: Workspace, d: Draft, lang: Lang = "en"): string | null {
  if (d.status === "confirmed") return L(lang, "ইতিমধ্যে কনফার্ম হয়েছে", "Already confirmed");
  const fresh = validateLines(ws, d.lines);
  const bad = fresh.find((l) => l.issue);
  if (bad) return issueText(lang, bad);
  if (!d.zone) return L(lang, "ডেলিভারি এলাকা জানা নেই (ঢাকার ভিতরে/বাইরে)", "Delivery zone unknown — ask inside or outside Dhaka");
  if (!d.lines.length) return L(lang, "কোনো আইটেম নেই", "No items");
  return null;
}

export function issueText(lang: Lang, l: DraftLine): string {
  const name = variantLabel(l.variantId, lang);
  if (!l.issue) return "";
  if (l.issue === "out_of_stock") return L(lang, `${name}: স্টকে নেই`, `${name}: out of stock`);
  if (l.issue.startsWith("short")) {
    const [, want, have] = l.issue.split(":");
    return L(lang, `${name}: চেয়েছেন ${bnDigits(want)}টি, আছে ${bnDigits(have)}টি`, `${name}: ${want} requested, ${have} available`);
  }
  return L(lang, `${name}: ক্যাটালগে নেই`, `${name}: not in catalog`);
}

function addMessage(ws: Workspace, c: Conversation, m: Omit<Message, "id" | "conversationId" | "channel" | "at">): Message {
  const msg: Message = { id: rid("M-", 10), conversationId: c.id, channel: c.channel, at: nowIso(), ...m };
  c.messages.push(msg);
  return msg;
}

function stockLine(ws: Workspace, lang: Lang, v: Variant): string {
  const s = ws.stock[v.id] ?? 0;
  return L(lang,
    `${variantLabel(v.id, "bn")} — দাম ${money(lang, v.price)}, ${s > 0 ? `স্টকে ${bnDigits(s)}টি আছে` : "এখন স্টকে নেই"}।`,
    `${variantLabel(v.id, "en")} — ${bdt(v.price)}, ${s > 0 ? `${s} in stock` : "currently out of stock"}.`);
}
function inStockList(ws: Workspace, lang: Lang, productId?: string): string[] {
  return VARIANTS.filter((v) => (!productId || v.productId === productId) && (ws.stock[v.id] ?? 0) > 0).map((v) => stockLine(ws, lang, v));
}
function shipLine(lang: Lang, zone: Zone): string {
  return L(lang, `${zone === "inside" ? "ঢাকার ভিতরে" : "ঢাকার বাইরে"} ডেলিভারি চার্জ ${money(lang, DELIVERY_FEE[zone])}।`,
    `Delivery ${zone === "inside" ? "inside" : "outside"} Dhaka: ${bdt(DELIVERY_FEE[zone])}.`);
}
const ZONE_Q = (lang: Lang) => L(lang, "ঢাকার ভিতরে না বাইরে?", "Inside or outside Dhaka?");
const CATALOG_CHIPS = ["কুর্তি দেখাবেন?", "টোট ব্যাগের দাম?", "ডেলিভারি চার্জ কত?", "রিটার্ন করা যায়?"];

export function draftSummary(ws: Workspace, d: Draft, lang: Lang): string {
  const t = draftTotals(ws, d);
  const lines = d.lines.map((l) => `• ${variantLabel(l.variantId, lang)} ×${num(lang, l.qty)}${l.issue ? " ⚠" : ""}`).join("\n");
  const ship = d.zone ? `${L(lang, "ডেলিভারি", "Delivery")} ${money(lang, t.shipping)}` : L(lang, "ডেলিভারি: এলাকা জানা নেই", "Delivery: area unknown");
  return `${lines}\n${ship}\n${L(lang, "মোট", "Total")} ${money(lang, t.total)}`;
}

export interface TurnResult { reply: Message; draft?: Draft; intent: string; handoff: boolean }

/**
 * Validator + Responder. Mutates ws (call inside one store transaction).
 * `interp` comes from the model or the rules interpreter; nothing it says about
 * SKU/price/fee is trusted — only catalog ids and attributes are used to look up trusted data.
 */
export function applyBuyerTurn(ws: Workspace, conversationId: string, text: string, interp: Interpretation, mode: Exclude<Mode, "seller">, traceId: string): TurnResult {
  const c = getConversation(ws, conversationId);
  const lang: Lang = interp.language === "en" ? "en" : "bn";
  const buyerMsg = addMessage(ws, c, { role: "buyer", text: text.slice(0, 400), mode: "seller", kbRefs: [] });
  buyerMsg.mode = mode; // records which interpreter read it
  const ctx = c.context;
  const reply = (t: string, extra: Partial<Message> = {}) =>
    addMessage(ws, c, { role: "assistant", text: t, mode, kbRefs: [], agent: "Order Agent", ...extra });
  const memory = ws.buyerMemory.find((m) => m.conversationId === conversationId);

  // Zone memory
  if (interp.zone) { ctx.zone = interp.zone; }
  const zone: Zone | undefined = interp.zone ?? ctx.zone ?? memory?.zone;
  const auditBase = { role: "assistant" as const, mode, traceId };
  addAudit(ws, { ...auditBase, type: "message_interpreted", agent: "Orchestrator", ref: conversationId, after: { intent: interp.intent, language: interp.language, items: interp.items.length } });

  // Resolve items against trusted catalog; fill gaps from draft/conversation context
  const d0 = activeDraft(ws, conversationId);
  const ctxVariant = d0?.lines[0] ? variantById(d0.lines[0].variantId) : ctx.selectedVariant ? variantById(ctx.selectedVariant) : undefined;
  const resolved = interp.items.map((it) => {
    let item = { product: PRODUCTS.some((p) => p.id === it.product) ? it.product : null, color: it.color, size: it.size };
    // Borrow the context product only if that yields a real catalog match
    if (!item.product && (item.color || item.size) && ctxVariant && resolveVariants({ ...item, product: ctxVariant.productId }).length) item.product = ctxVariant.productId;
    let cands = resolveVariants(item);
    if (cands.length > 1 && ctxVariant && ["adjust_draft", "accept_alternative"].includes(interp.intent) && !item.color) {
      const narrowed = cands.filter((v) => v.attrs.color === ctxVariant.attrs.color);
      if (narrowed.length === 1) cands = narrowed;
    }
    if (cands.length > 1 && !item.product && !item.color && !item.size) cands = [];
    const qty = Number.isInteger(it.quantity) && (it.quantity as number) > 0 ? Math.min(10, it.quantity as number) : null;
    return { item, cands, qty };
  });

  const handoff = (why: string) => {
    c.needsReview = true;
    addAudit(ws, { ...auditBase, type: "handoff_to_seller", agent: "Orchestrator", ref: conversationId, after: { reason: why } });
    return { reply: reply(L(lang, "আপনার প্রশ্নটি বিক্রেতার কাছে পাঠানো হয়েছে, উনি শীঘ্রই উত্তর দেবেন। 🙏", "I've passed this to the seller — they'll reply shortly."), { agent: "Orchestrator" }), intent: interp.intent, handoff: true };
  };

  switch (interp.intent) {
    case "needs_review": return handoff(interp.missing.includes("out_of_scope") ? "out_of_scope_or_injection" : "unclear");
    case "greeting":
      return { reply: reply(L(lang, `আসসালামু আলাইকুম! নকশা স্টুডিওতে স্বাগতম। আমি একটি AI সহকারী — দাম, স্টক ও ডেলিভারি জানাতে পারি। কী দেখতে চান?`, "Hello! Welcome to Naksha Studio. I'm an AI assistant — I can help with price, stock and delivery. What would you like to see?"), { quickReplies: CATALOG_CHIPS }), intent: "greeting", handoff: false };
    case "browse":
      return { reply: reply(`${L(lang, "আমাদের কালেকশন:", "Our collection:")}\n${inStockList(ws, lang).join("\n")}`, { quickReplies: CATALOG_CHIPS }), intent: "browse", handoff: false };
    case "policy_question": {
      const refs = interp.kb_refs.filter((r) => KB.some((k) => k.id === r));
      if (!refs.length) return handoff("not_in_kb");
      const text = refs.map((r) => { const k = KB.find((x) => x.id === r)!; return lang === "bn" ? k.textBn : k.textEn; }).join("\n");
      addAudit(ws, { ...auditBase, type: "kb_answer", agent: "Knowledge Agent", ref: refs.join(","), after: { refs: refs.length } });
      return { reply: reply(text, { kbRefs: refs, agent: "Knowledge Agent" }), intent: "policy_question", handoff: false };
    }
    case "shipping": {
      {
        if (!interp.zone) { ctx.pendingQuestion = "zone"; return { reply: reply(L(lang, `এলাকাটি আমাদের লিস্টে নেই। ${ZONE_Q(lang)}`, `I couldn't match that area. ${ZONE_Q(lang)}`), { quickReplies: ["ঢাকার ভিতরে", "ঢাকার বাইরে"], kbRefs: ["KB-ZONES"] }), intent: "shipping", handoff: false }; }
      }
      const d = activeDraft(ws, conversationId);
      if (d && d.zone !== zone) reviseDraft(ws, d, d.lines, zone, d.resellerCode, buyerMsg.id, mode, traceId);
      return { reply: reply(`${shipLine(lang, zone!)} ${L(lang, KB[2].textBn, KB[2].textEn)}`, { kbRefs: ["KB-ZONES", "KB-DELIVERY"], agent: "Knowledge Agent" }), intent: "shipping", handoff: false };
    }
    case "price_or_stock": {
      const found = resolved.flatMap((r) => r.cands);
      let targets = found;
      if (!targets.length && ctx.selectedVariant) targets = [variantById(ctx.selectedVariant)!];
      if (!targets.length) {
        if (zone) return { reply: reply(shipLine(lang, zone), { kbRefs: ["KB-ZONES"] }), intent: "shipping", handoff: false };
        return { reply: reply(`${L(lang, "কোনটি জানতে চাইছেন?", "Which item do you mean?")}\n${inStockList(ws, lang).join("\n")}`), intent: "price_or_stock", handoff: false };
      }
      const uniq = [...new Map(targets.map((v) => [v.id, v])).values()];
      ctx.discussedVariants = [...ctx.discussedVariants.filter((x) => !uniq.some((u) => u.id === x)), ...uniq.map((u) => u.id)].slice(-6);
      if (uniq.length === 1) ctx.selectedVariant = uniq[0].id;
      let text = uniq.map((v) => stockLine(ws, lang, v)).join("\n");
      if (zone && (interp.zone || interp.area_text)) text += `\n${shipLine(lang, zone)}`;
      if (uniq.length > 1) text += `\n${L(lang, "কোন রং আর সাইজটি নেবেন?", "Which colour and size would you like?")}`;
      return { reply: reply(text, { kbRefs: zone && interp.zone ? ["KB-ZONES"] : [] }), intent: "price_or_stock", handoff: false };
    }
    case "purchase": case "adjust_draft": case "accept_alternative": {
      // Lines from items; bare "give me one" → previously discussed SKU
      let picks = resolved;
      const namedSomething = resolved.some((p) => p.item.product || p.item.color || p.item.size);
      if (!namedSomething && !picks.some((p) => p.cands.length)) {
        const discussed = [...new Set(ctx.discussedVariants)];
        if (discussed.length === 1 || ctx.selectedVariant && discussed.length <= 1) {
          const vid = ctx.selectedVariant ?? discussed[0];
          picks = [{ item: { product: null, color: null, size: null }, cands: [variantById(vid)!], qty: resolved[0]?.qty ?? 1 }];
        } else if (discussed.length > 1) {
          return { reply: reply(`${L(lang, "কোনটি নেবেন?", "Which one would you like?")}\n${discussed.map((v) => `• ${variantLabel(v, lang)}`).join("\n")}`, { quickReplies: discussed.map((v) => `${variantLabel(v, "bn")} ${bnDigits(resolved[0]?.qty ?? 1)}টা দিন`) }), intent: interp.intent, handoff: false };
        }
      }
      const ambiguous = picks.find((p) => p.cands.length !== 1);
      if (!picks.length || ambiguous) {
        const pid = ambiguous?.cands[0]?.productId ?? ambiguous?.item.product ?? undefined;
        const options = inStockList(ws, lang, pid ?? undefined);
        ctx.pendingQuestion = "variant";
        return { reply: reply(`${L(lang, "কোন রং আর সাইজটি চান? এখন স্টকে আছে:", "Which colour and size? In stock now:")}\n${options.join("\n")}`, { quickReplies: VARIANTS.filter((v) => (!pid || v.productId === pid) && (ws.stock[v.id] ?? 0) > 0).map((v) => `${variantLabel(v.id, "bn")} ${bnDigits(ambiguous?.qty ?? 1)}টা দিন`) }), intent: interp.intent, handoff: false };
      }
      const newLines: DraftLine[] = picks.map((p) => ({ variantId: p.cands[0].id, qty: p.qty ?? 1, sourceMessageId: buyerMsg.id }));
      const resellerCode = RESELLERS.find((r) => new RegExp(`\\b${r.code}\\b`, "i").test(text))?.code;
      let d = activeDraft(ws, conversationId);
      let consent = "";
      if (!d) {
        d = createDraft(ws, conversationId, newLines, zone, resellerCode, buyerMsg.id, mode, traceId);
      } else {
        let lines = d.lines.map((l) => ({ ...l }));
        const alt = newLines.length === 1 ? lines.findIndex((l) => l.issue && l.alternatives?.includes(newLines[0].variantId)) : -1;
        if (alt >= 0) {
          const old = lines[alt];
          lines[alt] = { variantId: newLines[0].variantId, qty: picks[0].qty ?? old.qty, sourceMessageId: buyerMsg.id };
          consent = L(lang, `✔ আপনি বিকল্প হিসেবে ${variantLabel(newLines[0].variantId, "bn")} নিতে রাজি হয়েছেন (${variantLabel(old.variantId, "bn")} এর বদলে)।`, `✔ You accepted ${variantLabel(newLines[0].variantId, "en")} instead of ${variantLabel(old.variantId, "en")}.`);
          addAudit(ws, { ...auditBase, role: "buyer", type: "alternative_accepted", agent: "Order Agent", ref: d.id, before: { variant: old.variantId }, after: { variant: newLines[0].variantId } });
        } else if (newLines.length > 1 || /change|বদল|instead|বরং/i.test(text)) {
          lines = newLines;
        } else {
          const same = lines.findIndex((l) => l.variantId === newLines[0].variantId);
          if (same >= 0) lines[same] = { ...lines[same], qty: newLines[0].qty, sourceMessageId: buyerMsg.id };
          else if (lines.length === 1 && lines[0].issue) lines = newLines; // replacing a blocked single line
          else lines.push(newLines[0]);
        }
        d = reviseDraft(ws, d, lines, zone, resellerCode ?? d.resellerCode, buyerMsg.id, mode, traceId);
      }
      ctx.draftId = d.id; ctx.draftRevision = d.revision;
      ctx.discussedVariants = [...new Set([...ctx.discussedVariants, ...d.lines.map((l) => l.variantId)])].slice(-6);
      let text2 = consent ? consent + "\n" : "";
      const issues = d.lines.filter((l) => l.issue);
      if (issues.length) {
        for (const l of issues) {
          text2 += issueText(lang, l) + "\n";
          if (l.issue!.startsWith("short")) {
            const have = Number(l.issue!.split(":")[2]);
            text2 += L(lang, `${bnDigits(have)}টি নিতে চাইলে জানান।`, `Reply if you'd like ${have}.`) + "\n";
          }
          if (l.alternatives?.length) text2 += L(lang, `বিকল্প: ${l.alternatives.map((a) => `${variantLabel(a, "bn")} (স্টক ${bnDigits(ws.stock[a])})`).join(", ")} — নেবেন?`, `Alternative: ${l.alternatives.map((a) => `${variantLabel(a, "en")} (${ws.stock[a]} in stock)`).join(", ")} — would you like it?`) + "\n";
        }
      } else if (!d.zone) {
        ctx.pendingQuestion = "zone";
        text2 += L(lang, `অর্ডার ড্রাফট তৈরি হয়েছে। ডেলিভারি কোথায়? ${ZONE_Q(lang)}`, `Draft created. Where should we deliver? ${ZONE_Q(lang)}`) + "\n";
      } else {
        text2 += L(lang, "আপনার অর্ডার ড্রাফট:", "Your order draft:") + "\n" + draftSummary(ws, d, lang) + "\n" + L(lang, "বিক্রেতা কনফার্ম করলে অর্ডার নম্বর পাঠানো হবে।", "You'll get an order reference once the seller confirms.");
      }
      const chips = issues.flatMap((l) => (l.alternatives ?? []).slice(0, 1).map((a) => `ঠিক আছে, ${variantLabel(a, "bn").split("— ")[1]} দিন`));
      return { reply: reply(text2.trim(), { quickReplies: d.zone ? chips : ["ঢাকার ভিতরে", "ঢাকার বাইরে"] }), draft: d, intent: interp.intent, handoff: false };
    }
  }
  return handoff("unknown");
}

function createDraft(ws: Workspace, conversationId: string, lines: DraftLine[], zone: Zone | undefined, resellerCode: string | undefined, msgId: string, mode: Mode, traceId: string): Draft {
  const v = validateLines(ws, lines);
  const d: Draft = { id: rid("D-", 8), conversationId, revision: 1, lines: v, zone, zoneSourceMessageId: zone ? msgId : undefined, resellerCode, status: "pending", changedFields: [], createdAt: nowIso(), updatedAt: nowIso(), mode };
  d.status = draftStatus(d);
  ws.drafts.push(d);
  addAudit(ws, { type: "draft_created", agent: "Order Agent", role: "assistant", mode, ref: d.id, traceId, after: { revision: 1, lines: summarizeLines(d.lines), status: d.status, zone: zone ?? "unknown" } });
  return d;
}

export const summarizeLines = (lines: DraftLine[]) => lines.map((l) => `${l.variantId}x${l.qty}`).join("+");

export function reviseDraft(ws: Workspace, d: Draft, lines: DraftLine[], zone: Zone | undefined, resellerCode: string | undefined, msgId: string, mode: Mode, traceId: string, role: "assistant" | "seller" = "assistant"): Draft {
  const before = { revision: d.revision, lines: summarizeLines(d.lines), status: d.status, zone: d.zone ?? "unknown" };
  const v = validateLines(ws, lines);
  const changed: string[] = [];
  const oldMap = new Map(d.lines.map((l) => [l.variantId, l.qty]));
  v.forEach((l, i) => { if (oldMap.get(l.variantId) !== l.qty) changed.push(`line:${i}`); });
  if (v.length !== d.lines.length) changed.push("lines");
  if (zone !== d.zone) changed.push("zone");
  if (resellerCode !== d.resellerCode) changed.push("resellerCode");
  d.lines = v; d.zone = zone; if (changed.includes("zone")) d.zoneSourceMessageId = msgId;
  d.resellerCode = resellerCode; d.revision += 1; d.changedFields = changed; d.updatedAt = nowIso(); d.mode = mode;
  d.status = draftStatus(d);
  addAudit(ws, { type: "draft_revised", agent: "Order Agent", role, mode, ref: d.id, traceId, before, after: { revision: d.revision, lines: summarizeLines(d.lines), status: d.status, zone: d.zone ?? "unknown" } });
  return d;
}

/** Seller edits a line (SKU / qty). Requires the latest revision. */
export function sellerEditDraft(ws: Workspace, draftId: string, revision: number, edit: { index: number; variantId?: string; qty?: number; remove?: boolean } | { zone: Zone }, traceId: string): Draft {
  const d = ws.drafts.find((x) => x.id === draftId);
  if (!d) throw new Error("Draft not found");
  if (d.status === "confirmed") throw new Error("Draft already confirmed");
  if (d.revision !== revision) throw new Error(`Revision ${revision} is outdated; latest is ${d.revision}`);
  let lines = d.lines.map((l) => ({ ...l }));
  let zone = d.zone;
  if ("zone" in edit) zone = edit.zone;
  else if (edit.remove) lines.splice(edit.index, 1);
  else {
    const l = lines[edit.index];
    if (!l) throw new Error("Line not found");
    if (edit.variantId) { if (!variantById(edit.variantId)) throw new Error("Unknown SKU"); l.variantId = edit.variantId; }
    if (edit.qty != null) l.qty = edit.qty;
    l.sourceMessageId = "seller";
  }
  return reviseDraft(ws, d, lines, zone, d.resellerCode, "seller", "seller", traceId, "seller");
}

export function sellerMessage(ws: Workspace, conversationId: string, text: string, traceId: string): Message {
  const c = getConversation(ws, conversationId);
  const m = addMessage(ws, c, { role: "seller", text: text.slice(0, 400), mode: "seller", kbRefs: [], agent: "Seller" });
  c.needsReview = false;
  addAudit(ws, { type: "seller_message_sent", agent: "Seller", role: "seller", mode: "seller", ref: conversationId, traceId });
  return m;
}
void AI_NOTE;
