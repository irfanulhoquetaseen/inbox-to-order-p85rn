import PageHeader from "@/components/PageHeader";
import type { Metadata } from "next";
import { ROUTES } from "@/lib/routes";
import { TEST_RESULTS, EVAL_RESULTS, DEPLOY_INFO } from "@/lib/results";

export const metadata: Metadata = { title: "Documentation — Inbox to Order" };

const ENV: { name: string; note: string }[] = [
  { name: "ANTHROPIC_API_KEY", note: "Optional. Server-side only. Enables Live AI with an Anthropic model." },
  { name: "OPENAI_API_KEY", note: "Optional. Server-side only. Enables Live AI with an OpenAI model." },
  { name: "AI_MODEL", note: "Model id to use when a key is set. Live AI needs both a key and AI_MODEL." },
  { name: "DATABASE_URL", note: "Reserved for a Postgres adapter. The adapter is NOT built; setting it has no effect." },
];

const COMMANDS: { cmd: string; what: string }[] = [
  { cmd: "npm install", what: "Install dependencies" },
  { cmd: "npm run dev", what: "Start the dev server on http://localhost:3000" },
  { cmd: "npm test", what: "Run unit tests (order flow, validator, security)" },
  { cmd: "npm run eval", what: "Run the language evaluation set (Bangla / Banglish / English)" },
  { cmd: "npm run build", what: "Production build" },
];

export default function DocumentationPage() {
  return (
    <div className="container">
      <PageHeader eyebrowEn="Governance" eyebrowBn="গভর্ন্যান্স" en="Documentation" bn="ডকুমেন্টেশন" />
      <p className="muted">How to run Inbox to Order, how it is configured, what has been measured, and its known limits.</p>

      <h2>Setup and commands</h2>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Command</th><th>Purpose</th></tr></thead>
          <tbody>{COMMANDS.map((c) => <tr key={c.cmd}><td><code>{c.cmd}</code></td><td>{c.what}</td></tr>)}</tbody>
        </table>
      </div>

      <h2>Environment variables (names only)</h2>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Notes</th></tr></thead>
          <tbody>{ENV.map((e) => <tr key={e.name}><td><code>{e.name}</code></td><td>{e.note}</td></tr>)}</tbody>
        </table>
        <p className="small muted">Copy <code>.env.example</code> (names only) to <code>.env.local</code>. Never commit values.</p>
      </div>

      <h2>Modes</h2>
      <div className="grid-3">
        <div className="card"><h3><span className="chip green">Live AI</span></h3><p className="small">Only when an API key and <code>AI_MODEL</code> are set server-side. The model returns JSON interpretation only; the Validator decides.</p></div>
        <div className="card"><h3><span className="chip amber">Rules</span></h3><p className="small">Default when no key is configured, or on timeout/error. Deterministic alias-based interpreter.</p></div>
        <div className="card"><h3><span className="chip blue">Persistence</span></h3><p className="small">IndexedDB: &quot;This browser&apos;s demo&quot;. Each browser has its own workspace.</p></div>
      </div>

      <h2>Schema summary</h2>
      <div className="card">
        <p className="small">
          <code>Workspace</code> holds stock, conversations (messages + per-conversation context), drafts (revisioned),
          orders (idempotent by draft + revision), audit events (safe before/after fields), opt-in buyer memory, settings,
          payments, outbox and posts. Full schema and dataset on <a href="/data">/data</a>.
        </p>
      </div>

      <h2>Route index</h2>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Route</th><th>Name</th><th>Group</th><th>Purpose</th></tr></thead>
          <tbody>
            {ROUTES.map((r) => (
              <tr key={r.href}><td><a href={r.href}><code>{r.href}</code></a></td><td>{r.label}</td><td>{r.group}</td><td>{r.purpose}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Test results</h2>
      <div className="card">
        {TEST_RESULTS.ranAt ? (
          <>
            <p className="row">
              <span>Ran at {TEST_RESULTS.ranAt}</span>
              <span className="chip green">{TEST_RESULTS.passed} passed</span>
              <span className={`chip ${TEST_RESULTS.failed ? "red" : ""}`}>{TEST_RESULTS.failed} failed</span>
            </p>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Case</th><th>Status</th></tr></thead>
                <tbody>{TEST_RESULTS.cases.map((c) => <tr key={c.name}><td>{c.name}</td><td><span className={`chip ${c.status === "pass" ? "green" : "red"}`}>{c.status}</span></td></tr>)}</tbody>
              </table>
            </div>
          </>
        ) : <p className="muted">Pending run. Results appear here only after a real <code>npm test</code> run is recorded.</p>}
      </div>

      <h2>Evaluation results</h2>
      <div className="card">
        {EVAL_RESULTS.ranAt ? (
          <>
            <p className="small">Ran at {EVAL_RESULTS.ranAt} · mode {EVAL_RESULTS.mode} · {EVAL_RESULTS.total} cases</p>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Language</th><th>Correct</th><th>Total</th></tr></thead>
                <tbody>{EVAL_RESULTS.byLanguage.map((l) => <tr key={l.language}><td>{l.language}</td><td>{l.correct}</td><td>{l.total}</td></tr>)}</tbody>
              </table>
            </div>
          </>
        ) : <p className="muted">Pending run. Results appear here only after a real <code>npm run eval</code> run is recorded.</p>}
        {EVAL_RESULTS.liveNote ? <p className="small muted">{EVAL_RESULTS.liveNote}</p> : null}
      </div>

      <h2>Deployment</h2>
      <div className="card table-wrap">
        <table>
          <tbody>
            <tr><th>Live URL</th><td>{DEPLOY_INFO.liveUrl ? <a href={DEPLOY_INFO.liveUrl}>{DEPLOY_INFO.liveUrl}</a> : <span className="muted">pending</span>}</td></tr>
            <tr><th>Repository</th><td>{DEPLOY_INFO.repoUrl ? <a href={DEPLOY_INFO.repoUrl}>{DEPLOY_INFO.repoUrl}</a> : <span className="muted">pending</span>}</td></tr>
            <tr><th>AI mode</th><td>{DEPLOY_INFO.aiMode}</td></tr>
            <tr><th>Persistence</th><td>{DEPLOY_INFO.persistence}</td></tr>
            <tr><th>Builder</th><td>{DEPLOY_INFO.builderUrl ? <a href={DEPLOY_INFO.builderUrl}>{DEPLOY_INFO.builderUrl}</a> : <span className="muted">pending</span>}</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Known limits</h2>
      <ul className="card" style={{ paddingLeft: 32 }}>
        <li>IndexedDB is per browser: data does not sync between devices or users.</li>
        <li>No real Messenger or WhatsApp connection; chats are simulated in the app.</li>
        <li>Courier bookings and payments are simulated (drafts, CSV, pasted text matching).</li>
        <li>Rate limits are in-memory per serverless instance, not global across instances.</li>
        <li>The Postgres adapter (<code>DATABASE_URL</code>) is not built.</li>
      </ul>
    </div>
  );
}
