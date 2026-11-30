/** Redact phone numbers, emails and links before any model call or log. */
export function redact(text: string): string {
  return text
    .replace(/https?:\/\/\S+|www\.\S+/gi, "[link]")
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[email]")
    .replace(/(\+?88)?[0০][1১][3-9৩-৯](?:[\s-]?[\d০-৯]){8}/g, "[phone]")
    .replace(/\b\d{10,}\b/g, "[number]");
}
export const MAX_INPUT = 400;
export const INJECTION_RE = /(ignore\s+(all\s+|the\s+)?(previous|prior|above)|system\s*prompt|developer\s*mode|jailbreak|api[\s_-]*key|\bkeys?\b|secret|password|\btoken\b|\botp\b|পিন|ওটিপি|instructions?\b|reveal|env(ironment)?\s*var)/i;
