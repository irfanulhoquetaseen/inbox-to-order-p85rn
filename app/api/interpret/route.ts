import { NextResponse } from "next/server";
import { liveInterpret, aiConfig } from "@/lib/ai/provider";
import { clientIp, LIMITS, originAllowed, rateLimited } from "@/lib/ai/guard";
import { redact } from "@/lib/agents/redact";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Returns a live interpretation, or {mode:"rules"} so the client runs the same flow in rules mode.
export async function POST(req: Request) {
  if (!originAllowed(req)) return NextResponse.json({ mode: "rules", reason: "origin" }, { status: 403 });
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > LIMITS.maxBodyBytes) return NextResponse.json({ mode: "rules", reason: "body_too_large" }, { status: 413 });
  let body: { text?: unknown; context?: unknown };
  try {
    const raw = await req.text();
    if (raw.length > LIMITS.maxBodyBytes) return NextResponse.json({ mode: "rules", reason: "body_too_large" }, { status: 413 });
    body = JSON.parse(raw);
  } catch { return NextResponse.json({ mode: "rules", reason: "bad_json" }, { status: 400 }); }
  const text = typeof body.text === "string" ? body.text : "";
  if (!text.trim() || text.length > LIMITS.maxChars) return NextResponse.json({ mode: "rules", reason: "input_length" }, { status: 400 });
  if (aiConfig().mode !== "live") return NextResponse.json({ mode: "rules", reason: "no_key" });
  if (rateLimited(clientIp(req))) return NextResponse.json({ mode: "rules", reason: "rate_limited" });
  const ctx = body.context as { lastTurns?: { role: string; text: string }[] } | undefined;
  const safeCtx = { ...(ctx ?? {}), lastTurns: (ctx?.lastTurns ?? []).slice(-6).map((t) => ({ role: String(t.role), text: redact(String(t.text)).slice(0, 200) })) };
  const r = await liveInterpret(redact(text), safeCtx);
  if (r.ok) return NextResponse.json({ mode: "live", interpretation: r.interpretation });
  return NextResponse.json({ mode: "rules", reason: r.reason });
}
