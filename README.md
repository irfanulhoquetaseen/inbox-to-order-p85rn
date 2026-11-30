# Inbox to Order

An AI-native co-pilot for Bangladeshi home-based social sellers. It turns Messenger/WhatsApp-style chats (Bangla, Banglish, English) into verified, **seller-approved** orders for a fictional shop, *Naksha Studio (নকশা স্টুডিও)*.

**Principles:** every AI answer comes from verified data, every order needs seller approval, and every stock change is audited.

## Run
```bash
npm install
npm run dev        # http://localhost:3000
npm test           # node:test via tsx (29 tests)
npm run eval       # intent accuracy on 26 messages (rules mode; live too if EVAL_URL points at a server with a key)
npm run build && npm start
```

## Environment (names only — see `.env.example`)
| Name | Effect |
|---|---|
| `ANTHROPIC_API_KEY` + `AI_MODEL` | Live AI interpreter via the Anthropic Messages API (strict tool schema, 7s timeout, no retries) |
| `OPENAI_API_KEY` + `AI_MODEL` | Live AI via the OpenAI Responses API (strict json_schema, `store:false`) |
| `DATABASE_URL` | **Not used.** The Postgres adapter was not built |

Without a key, the app runs in **rules mode**, and the UI labels every reply "Rules". Keys are read only in server code (`lib/ai/provider.ts`, imports `server-only`).

## Modes actually verified
- AI: **rules mode** (no provider key was available during the build). The live path is implemented but **not verified**.
- Persistence: **IndexedDB, "This browser's demo"**. One readwrite transaction covers order, stock, payment and audit, and tabs on the same origin share it. Data is per browser.

## Architecture
`Buyer chat → /api/interpret (redaction, limits, optional model) → Orchestrator → Order Agent Validator/Responder (deterministic, trusted catalog) → draft → Seller approval → approveDraft() in one transaction → order + stock + payment-pending + courier draft + audit + buyer confirmation`.

Key files: `lib/domain.ts` (contract + seed), `lib/store.ts` / `lib/store-idb.ts`, `lib/agents/*` (rules interpreter, order agent, approval, orchestrator), `lib/ai/*` (provider + guards), `lib/modules/*` (Live, Content, Payment, Courier, Reseller, Insights, Automations).

## Routes
`/`, `/app`, `/demo-user`, `/demo-admin`, `/admin`, `/studio` (`/live`, `/content`, `/payments`, `/courier`, `/resellers`), `/audit`, `/data`, `/security`, `/architecture`, `/presentation`, `/pitchdeck`, `/documentation`, `/prompt`.

## Known limits
- No real Messenger, WhatsApp or Instagram connection. Courier and payment APIs are simulated (roadmap).
- IndexedDB state is per browser. Rate limits are in memory and apply per serverless instance.
- The eval set is in-sample: it was written alongside the rules, so it is not an independent benchmark.
- `/prompt` serves `MASTER_PROMPT.txt` verbatim only if that file exists. It is not in the repo, so the page shows "exact source outstanding".

See `LAUNCH_REPORT.md` for results and blockers.
