import { NextResponse } from "next/server";
import { aiConfig } from "@/lib/ai/provider";
export const dynamic = "force-dynamic";
// Reports modes only — never key values.
export async function GET() {
  const c = aiConfig();
  return NextResponse.json({ aiMode: c.mode, provider: c.provider, persistence: "indexeddb (this browser's demo)" });
}
