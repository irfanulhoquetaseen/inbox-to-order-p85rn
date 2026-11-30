# PROGRESS — Inbox to Order

| Time (+06) | Checkpoint |
|---|---|
| 16:24 | Env check: node 24, npm 11, git ok, gh logged in. `vercel` not installed; `npx vercel whoami` → **Logged out** (blocker for deploy, see below). ANTHROPIC_API_KEY / OPENAI_API_KEY / AI_MODEL / DATABASE_URL: **absent** locally → rules mode + IndexedDB. |
| 16:27 | Scaffolded Next.js 15.5 + React 19 + TS, tsx, node:test. |
| 16:30 | Decision: current Claude models reject forced `tool_choice: {type:"tool"}` (400). Live path uses official `@anthropic-ai/sdk`, a `strict: true` tool with the interpreter JSON schema, `tool_choice: auto` + instruction; a missing/invalid tool call falls back to rules. |
| 16:30 | Decision: no DATABASE_URL → Postgres adapter not built. Persistence = IndexedDB (one readwrite transaction over the workspace record). |
| 16:31 | Contract fixed (lib/domain.ts, lib/store.ts, lib/routes.ts, useWorkspace, audit). Sub-agents launched: A = evidence pages, B = studio modules (disjoint ownership). |
| 16:36 | Order Agent (rules interpreter, validator, responder, approval, orchestrator) and /api/interpret + /api/health written. 15 core tests: 13 pass, then 2 fixed (unknown-area ask; phone redaction). |
| 16:37 | Sub-agent A done (8 evidence pages). Sub-agent B done (5 studio modules + insights/automations, 7 module tests pass). |
| 16:40 | Buyer chat, seller workbench, admin, home and app pages. tsc clean. |
| 16:41 | Build blocker: Next 15 does not support TypeScript 7 (it was installed by default) → pinned typescript@^6; removed deprecated baseUrl; added a CSS module declaration. Build OK (21 routes). |
| 16:42 | Public repo pushed: https://github.com/irfanulhoquetaseen/inbox-to-order-p85rn |
| 16:43 | **Deploy blocker**: Vercel CLI logged out; `vercel deploy --temporary --prod` fails locally with Windows `EPERM: operation not permitted, symlink` in the CLI builder cache. Needs the user to run `vercel login` (and possibly enable Windows Developer Mode for symlinks), or import the GitHub repo on vercel.com. |
| 16:44 | Eval (rules): 26/26. bn 9/9, banglish 9/9, en 8/8. In-sample: written alongside the rules. Live: not measured (no key). |
| 16:45 | Tests: 26/26 pass (order core 15, modules 7, security 4). |
| 16:46 | Local `next start` smoke test: all 20 page routes + /api/health return 200 with their h1; the cross-origin POST is rejected; CSP / XFO / nosniff headers are present. Read-only reviewer launched. |
| 16:52 | Reviewer found 5 real bugs (wrong-product fallback, memory answer swallowing the next order, inert chips, seller edits bypassing the stale guard, an XSS test hitting results.ts). All fixed; 3 regression tests added → 29/29 pass. |
