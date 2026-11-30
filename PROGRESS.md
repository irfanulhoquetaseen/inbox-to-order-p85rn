# PROGRESS — Inbox to Order

| Time (+06) | Checkpoint |
|---|---|
| 16:24 | Env check: node 24, npm 11, git ok, gh logged in. `vercel` not installed; `npx vercel whoami` → **Logged out** (blocker for deploy, see below). ANTHROPIC_API_KEY / OPENAI_API_KEY / AI_MODEL / DATABASE_URL: **absent** locally → rules mode + IndexedDB. |
| 16:27 | Scaffolded Next.js 15.5 + React 19 + TS, tsx, node:test. |
| 16:30 | Decision: current Claude models reject forced `tool_choice: {type:"tool"}` (400). Live path uses official `@anthropic-ai/sdk`, a `strict: true` tool with the interpreter JSON schema, `tool_choice: auto` + instruction; a missing/invalid tool call falls back to rules. |
| 16:30 | Decision: no DATABASE_URL → Postgres adapter not built. Persistence = IndexedDB (one readwrite transaction over the workspace record). |
