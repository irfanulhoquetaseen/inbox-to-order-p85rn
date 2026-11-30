import "server-only";
// In-memory rate limits (per serverless instance): per IP and global.
const ipHits = new Map<string, number[]>();
let globalHits: number[] = [];
export const LIMITS = { perIpPerMin: 20, globalPerMin: 300, maxBodyBytes: 4096, maxChars: 400 };

export function rateLimited(ip: string, now = Date.now()): boolean {
  const cutoff = now - 60_000;
  globalHits = globalHits.filter((t) => t > cutoff);
  const mine = (ipHits.get(ip) ?? []).filter((t) => t > cutoff);
  if (mine.length >= LIMITS.perIpPerMin || globalHits.length >= LIMITS.globalPerMin) { ipHits.set(ip, mine); return true; }
  mine.push(now); globalHits.push(now); ipHits.set(ip, mine);
  if (ipHits.size > 5000) ipHits.clear();
  return false;
}

export function originAllowed(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // same-origin fetches from some browsers omit it; body limits still apply
  try { return new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host")); } catch { return false; }
}
export const clientIp = (req: Request) => (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
