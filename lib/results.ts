// REAL measured results only. Updated by the lead after running `npm test` / `npm run eval` / deploy.
export const TEST_RESULTS: { ranAt: string | null; passed: number; failed: number; cases: { name: string; status: "pass" | "fail" }[] } =
  { ranAt: null, passed: 0, failed: 0, cases: [] };
export const EVAL_RESULTS: { ranAt: string | null; mode: string; total: number; byLanguage: { language: string; correct: number; total: number }[]; liveNote: string } =
  { ranAt: null, mode: "rules", total: 0, byLanguage: [], liveNote: "Live AI not measured: no ANTHROPIC_API_KEY/OPENAI_API_KEY + AI_MODEL available in the build environment." };
export const DEPLOY_INFO: { liveUrl: string | null; repoUrl: string | null; aiMode: string; persistence: string; builderUrl: string } =
  { liveUrl: null, repoUrl: null, aiMode: "rules (no provider key configured)", persistence: "IndexedDB — this browser's demo", builderUrl: "requires organizer verification" };
