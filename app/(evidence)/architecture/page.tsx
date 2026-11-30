import PageHeader from "@/components/PageHeader";
import type { Metadata } from "next";
import { AGENT_CARDS } from "@/lib/agents/cards";
import HealthStatus from "@/components/evidence/HealthStatus";

export const metadata: Metadata = { title: "Architecture — Inbox to Order" };

const box = { fill: "#ffffff", stroke: "#14532d", strokeWidth: 1.5 } as const;
const AGENTS = ["Knowledge", "Live Sale", "Content", "Payment", "Courier", "Reseller", "Insights"];

const ROADMAP: { name: string; detail: string }[] = [
  { name: "Official Messenger Platform webhook", detail: "Permissions pages_messaging, pages_manage_metadata; page access token; Meta app review." },
  { name: "WhatsApp Business Platform (Cloud API)", detail: "Permissions whatsapp_business_messaging, whatsapp_business_management; verified business." },
  { name: "Instagram Messaging API", detail: "Permissions instagram_basic, instagram_manage_messages." },
  { name: "Courier APIs", detail: "Real courier booking instead of simulated drafts/CSV." },
  { name: "Payment APIs", detail: "bKash / Nagad merchant APIs instead of pasted SMS text matching." },
  { name: "Postgres adapter", detail: "Server-side Store implementation behind the same Store interface (DATABASE_URL)." },
  { name: "Bangladesh-region hosting", detail: "Data residency in a BD region." },
  { name: "Self-hosted model", detail: "Open-weight interpreter model hosted by us instead of a third-party API." },
];

export default function ArchitecturePage() {
  return (
    <div className="container">
      <PageHeader eyebrowEn="Governance" eyebrowBn="গভর্ন্যান্স" en="Architecture" bn="আর্কিটেকচার" />
      <p className="muted">
        Buyer messages flow through an Orchestrator to specialised agents. Models only interpret; a deterministic Validator
        checks every claim against verified data, and nothing becomes an order without seller approval. Order, stock and
        audit are written together in one IndexedDB transaction.
      </p>

      <div className="card" style={{ overflowX: "auto" }}>
        <svg viewBox="0 0 760 560" role="img" aria-labelledby="arch-title" style={{ width: "100%", minWidth: 520, height: "auto" }}>
          <title id="arch-title">Buyer chat to Orchestrator to agents to Validator to seller approval to one transaction</title>
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#14532d" />
            </marker>
          </defs>
          <g fontSize="13" fill="#1d2420" fontFamily="system-ui, sans-serif">
            <rect x="260" y="10" width="240" height="50" rx="10" {...box} />
            <text x="380" y="31" textAnchor="middle" fontWeight="700">Buyer chat</text>
            <text x="380" y="49" textAnchor="middle" fontSize="11">Messenger / WhatsApp tabs (simulated)</text>

            <line x1="380" y1="60" x2="380" y2="88" stroke="#14532d" markerEnd="url(#arr)" />
            <rect x="260" y="90" width="240" height="40" rx="10" fill="#dcfce7" stroke="#14532d" />
            <text x="380" y="115" textAnchor="middle" fontWeight="700">Orchestrator</text>

            <line x1="330" y1="130" x2="170" y2="168" stroke="#14532d" markerEnd="url(#arr)" />
            <line x1="430" y1="130" x2="560" y2="168" stroke="#14532d" markerEnd="url(#arr)" />

            <rect x="20" y="170" width="320" height="120" rx="10" {...box} />
            <text x="180" y="192" textAnchor="middle" fontWeight="700">Order Agent</text>
            <rect x="35" y="210" width="90" height="56" rx="8" fill="#f3efe7" stroke="#e2dccf" />
            <text x="80" y="236" textAnchor="middle" fontSize="12">Interpreter</text>
            <text x="80" y="252" textAnchor="middle" fontSize="10">JSON only</text>
            <rect x="135" y="210" width="90" height="56" rx="8" fill="#f3efe7" stroke="#e2dccf" />
            <text x="180" y="236" textAnchor="middle" fontSize="12">Validator</text>
            <text x="180" y="252" textAnchor="middle" fontSize="10">deterministic</text>
            <rect x="235" y="210" width="90" height="56" rx="8" fill="#f3efe7" stroke="#e2dccf" />
            <text x="280" y="236" textAnchor="middle" fontSize="12">Responder</text>
            <text x="280" y="252" textAnchor="middle" fontSize="10">templates</text>
            <line x1="125" y1="238" x2="133" y2="238" stroke="#14532d" markerEnd="url(#arr)" />
            <line x1="225" y1="238" x2="233" y2="238" stroke="#14532d" markerEnd="url(#arr)" />

            <rect x="380" y="170" width="360" height="120" rx="10" {...box} />
            <text x="560" y="192" textAnchor="middle" fontWeight="700">Specialist agents</text>
            {AGENTS.map((a, i) => {
              const col = i % 4; const row = Math.floor(i / 4);
              return (
                <g key={a}>
                  <rect x={392 + col * 86} y={206 + row * 40} width="80" height="32" rx="6" fill="#f3efe7" stroke="#e2dccf" />
                  <text x={432 + col * 86} y={226 + row * 40} textAnchor="middle" fontSize="11">{a}</text>
                </g>
              );
            })}

            <line x1="180" y1="290" x2="330" y2="328" stroke="#14532d" markerEnd="url(#arr)" />
            <line x1="560" y1="290" x2="430" y2="328" stroke="#14532d" markerEnd="url(#arr)" />
            <rect x="230" y="330" width="300" height="50" rx="10" fill="#fef3c7" stroke="#92400e" />
            <text x="380" y="352" textAnchor="middle" fontWeight="700">Validator</text>
            <text x="380" y="369" textAnchor="middle" fontSize="11">catalog · stock · KB · zone · revision checks</text>

            <line x1="380" y1="380" x2="380" y2="408" stroke="#14532d" markerEnd="url(#arr)" />
            <rect x="230" y="410" width="300" height="44" rx="10" fill="#dbeafe" stroke="#1e3a8a" />
            <text x="380" y="437" textAnchor="middle" fontWeight="700">Seller approval (human in the loop)</text>

            <line x1="380" y1="454" x2="380" y2="482" stroke="#14532d" markerEnd="url(#arr)" />
            <rect x="160" y="484" width="440" height="60" rx="10" fill="#14532d" stroke="#14532d" />
            <text x="380" y="508" textAnchor="middle" fontWeight="700" fill="#ffffff">Order + Stock + Audit</text>
            <text x="380" y="528" textAnchor="middle" fontSize="11" fill="#e7f5ec">one readwrite transaction (IndexedDB) · idempotent by draft + revision</text>
          </g>
        </svg>
      </div>

      <h2>Deployed mode</h2>
      <div className="card">
        <p className="small muted">Read live from <code>/api/health</code> on this deployment.</p>
        <HealthStatus />
      </div>

      <h2>Agent cards</h2>
      <div className="grid-2">
        {AGENT_CARDS.map((a) => (
          <div className="card" key={a.name}>
            <h3>{a.name}</h3>
            <p className="small">{a.role}</p>
            <p className="small"><strong>Input:</strong> {a.input}</p>
            <p className="small"><strong>Tools:</strong> {a.tools.join(", ") || "—"}</p>
            <p className="small"><strong>Output:</strong> {a.output}</p>
            <p className="small"><strong>Forbidden:</strong></p>
            <ul className="small">{a.forbidden.map((f) => <li key={f}>{f}</li>)}</ul>
          </div>
        ))}
      </div>

      <h2>Roadmap (not built)</h2>
      <div className="notice">Everything in this section is roadmap only. None of it is built or connected in this demo.</div>
      <div className="grid-2" style={{ marginTop: 12 }}>
        {ROADMAP.map((r) => (
          <div className="card" key={r.name}>
            <div className="spread"><strong>{r.name}</strong><span className="chip amber">Roadmap · not built</span></div>
            <p className="small">{r.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
