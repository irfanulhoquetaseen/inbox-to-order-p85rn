import { rid } from "../domain";
import type { Interpretation, Mode, Workspace } from "../domain";
import { applyBuyerTurn, activeDraft, getConversation, offeredAlternatives, type TurnResult } from "./order";
import { setBuyerMemory } from "./orderApproval";
import { rulesInterpret, type InterpretContext } from "./rules";

export function interpretContext(ws: Workspace, conversationId: string): InterpretContext & { selectedVariant?: string; zone?: string; lastTurns: { role: string; text: string }[] } {
  const c = getConversation(ws, conversationId);
  return {
    hasDraft: !!activeDraft(ws, conversationId),
    offeredAlternatives: offeredAlternatives(ws, conversationId),
    selectedVariant: c.context.selectedVariant, zone: c.context.zone,
    // conversation memory: last 6 relevant turns of THIS conversation only
    lastTurns: c.messages.filter((m) => m.role !== "seller").slice(-6).map((m) => ({ role: m.role, text: m.text.slice(0, 200) })),
  };
}

// Only short, explicit answers (or the chip texts) count as the memory yes/no.
const YES = /^(হ্যাঁ|হ্যা|ha|haa|yes|ji|জি|ok)(,?\s*(মনে রাখুন|remember( me)?|please))?[.!]?$/i;
const NO = /^(না|na|no|nah)(,?\s*(দরকার নেই|thanks|thank you))?[.!]?$/i;

/** Orchestrator: routes a buyer event to the right agent. Has no write authority of its own beyond routing records. */
export function routeBuyerMessage(ws: Workspace, conversationId: string, text: string, interp: Interpretation | null, mode: Exclude<Mode, "seller">, traceId: string): TurnResult | { memory: boolean } {
  const c = getConversation(ws, conversationId);
  if (c.context.pendingQuestion === "memory_optin" && (YES.test(text.trim()) || NO.test(text.trim()))) {
    const yes = YES.test(text.trim());
    c.messages.push({ id: rid("M-", 10), conversationId, channel: c.channel, role: "buyer", text, mode, kbRefs: [], at: new Date().toISOString() });
    setBuyerMemory(ws, conversationId, yes, traceId);
    c.messages.push({ id: rid("M-", 10), conversationId, channel: c.channel, role: "assistant", mode: "rules", kbRefs: [], at: new Date().toISOString(), agent: "Orchestrator",
      text: yes ? "ধন্যবাদ! শুধু সাইজ, এলাকা ও শেষ অর্ডার নম্বর মনে রাখলাম (৯০ দিন)। 'My data' থেকে দেখতে/মুছতে পারবেন।" : "ঠিক আছে, কিছু মনে রাখা হবে না।" });
    return { memory: yes };
  }
  if (c.context.pendingQuestion === "memory_optin") c.context.pendingQuestion = undefined; // any other message moves on
  const i = interp ?? rulesInterpret(text, interpretContext(ws, conversationId));
  return applyBuyerTurn(ws, conversationId, text, i, interp ? mode : "rules", traceId);
}
