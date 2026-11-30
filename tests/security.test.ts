import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { LIMITS, originAllowed, rateLimited } from "../lib/ai/guard";

function walk(dir: string, out: string[] = []): string[] {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out); else if (/\.(tsx?|mjs)$/.test(f)) out.push(p);
  }
  return out;
}
const SRC = [...walk("app"), ...walk("components"), ...walk("lib")].filter((f) => !f.endsWith("results.ts"));

test("rate limit: per-IP limit blocks after 20 requests/min, other IPs unaffected", () => {
  const t = 1_000_000;
  for (let i = 0; i < LIMITS.perIpPerMin; i++) assert.equal(rateLimited("1.1.1.1", t + i), false);
  assert.equal(rateLimited("1.1.1.1", t + 50), true);
  assert.equal(rateLimited("2.2.2.2", t + 51), false);
  assert.equal(rateLimited("1.1.1.1", t + 61_000), false);
});

test("origin check rejects cross-origin POSTs", () => {
  const mk = (origin: string) => new Request("https://app.example/api/interpret", { method: "POST", headers: { origin, host: "app.example" } });
  assert.equal(originAllowed(mk("https://app.example")), true);
  assert.equal(originAllowed(mk("https://evil.example")), false);
});

test("xss: no dangerouslySetInnerHTML / innerHTML anywhere; chat rendered as text", () => {
  for (const f of SRC) assert.doesNotMatch(readFileSync(f, "utf8"), /dangerouslySetInnerHTML|\.innerHTML\s*=/, f);
});

test("secret leak: keys only read server-side; no client file references provider env vars", () => {
  for (const f of SRC) {
    const s = readFileSync(f, "utf8");
    if (/^["']use client["']/.test(s.trim())) assert.doesNotMatch(s, /ANTHROPIC_API_KEY|OPENAI_API_KEY|NEXT_PUBLIC_.*KEY/, f);
  }
  assert.match(readFileSync("lib/ai/provider.ts", "utf8"), /import "server-only"/);
  const example = readFileSync(".env.example", "utf8");
  assert.ok(example.split("\n").every((l) => l.startsWith("#") || /^[A-Z_]+=$/.test(l.trim()) || !l.trim()), ".env.example must list names only");
});
