# LAUNCH REPORT — Inbox to Order

| Item | Value |
|---|---|
| Live demo URL | **Not deployed yet.** Blocker below |
| Public GitHub | https://github.com/irfanulhoquetaseen/inbox-to-order-p85rn |
| /prompt URL | `<live URL>/prompt`. Shows "exact source outstanding" because `MASTER_PROMPT.txt` is not in the repo |
| Builder URL | requires organizer verification |
| Active AI mode | **Rules** (no `ANTHROPIC_API_KEY`/`OPENAI_API_KEY` + `AI_MODEL` in the build environment). The live path is implemented but not verified |
| Persistence | **IndexedDB — "This browser's demo"** (verified by unit tests on the shared Store logic; the IndexedDB adapter has had no manual check in a real browser yet) |

## Tested (all measured, 2026-11-30)
- `npm test`: **29/29 pass**
  - Fixed demo steps 1–5, including BDT 1,700 and final stock BLACK-M 0 / NAVY-L 1 / BLACK-L 0
  - Stock shortfall, revision conflict, duplicate confirmation (same reference), last-unit race (exactly one succeeds), session isolation
  - Injection → needs_review, zone mapping, greeting and clarification, "do you have it" ≠ consent, KB answers
  - Redaction, reseller commission, payment parsing, masking and matching, content grounding, live-sale waitlist, automations (drafts only)
  - Reviewer regressions: impossible colour/size asks instead of picking another item; a new order after confirmation is not swallowed by the memory question; the memory opt-in stores only size, zone and last ref
  - Rate limit, origin check, no raw-HTML rendering, no client-side secret references
- `npm run eval` (rules mode): **26/26**. Bangla 9/9, Banglish 9/9, English 8/8. In-sample: the set was written alongside the rules, so it is not an independent benchmark.
- Live AI eval and the live Banglish run: **not run**, because no provider key was available.
- `next build`: OK. Local `next start` smoke test: all page routes and `/api/health` return HTTP 200 with their headings. A cross-origin POST to `/api/interpret` is rejected. CSP, X-Frame-Options DENY and nosniff headers are present.

## Unchecked
- A full click-through of the UI in a real browser (IndexedDB adapter, cross-tab sync, stale-revision banner).
- Behaviour on the public URL, since nothing is deployed yet.
- Live-mode interpretation quality.

## Blockers
1. **Vercel deployment.** `vercel whoami` reports logged out. `vercel deploy --temporary --prod` fails on this Windows machine with `EPERM: operation not permitted, symlink` inside the Vercel CLI builder cache. Fix options:
   - Run `vercel login`, then `vercel deploy --prod --yes` (enabling Windows Developer Mode may be needed for symlinks).
   - Or import the GitHub repo on vercel.com, which needs no local CLI.
2. **No AI provider key**, so Live AI is not verified.
3. **Postgres adapter not built**, because `DATABASE_URL` is absent.
