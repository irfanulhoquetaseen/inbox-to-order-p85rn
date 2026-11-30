import Link from "next/link";
import { ROUTES } from "@/lib/routes";

export default function Home() {
  return (
    <div className="container">
      <section className="hero">
        <p className="chip green">Demo · fictional shop “নকশা স্টুডিও”</p>
        <h1>Inbox to Order: turn Messenger and WhatsApp chats into verified, seller-approved orders.</h1>
        <p className="muted">An AI-native co-pilot for Bangladeshi home-based social sellers. It understands Bangla, Banglish and English. Prices and stock come only from your catalog, and nothing is confirmed until you approve it.</p>
        <div className="row">
          <Link className="btn" href="/presentation">▶ Start 90-second demo</Link>
          <Link className="btn secondary" href="/demo-user">Buyer chat</Link>
          <Link className="btn secondary" href="/demo-admin">Seller workbench</Link>
        </div>
      </section>
      <div className="grid-3" style={{ marginTop: 16 }}>
        <div className="card"><h3>Grounded answers</h3><p className="small">Price, stock, delivery fee and policy replies come from the catalog and Knowledge Base. The model only interprets the message and never sets prices.</p></div>
        <div className="card"><h3>No double-selling</h3><p className="small">Drafts are revised in place. On approval the app re-checks stock and revision and commits order, stock and audit in one transaction. If you approve twice, you get the same order reference.</p></div>
        <div className="card"><h3>Less typing</h3><p className="small">Order drafts, courier lists, payment matching, grounded posts and reseller ledgers are prepared for you. You approve each one.</p></div>
      </div>
      <h2>Judge checklist</h2>
      <div className="table-wrap card"><table>
        <thead><tr><th>Route</th><th>Purpose</th></tr></thead>
        <tbody>{ROUTES.map((r) => <tr key={r.href}><td><Link href={r.href}>{r.href}</Link></td><td>{r.purpose}</td></tr>)}</tbody>
      </table></div>
      <p className="small muted">Target metrics to measure, not claims: first-reply time, draft accuracy, zero overselling, less manual typing.</p>
    </div>
  );
}
