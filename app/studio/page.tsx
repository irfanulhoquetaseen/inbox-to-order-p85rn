import Link from "next/link";
import ResetButton from "@/components/ResetButton";

const MODULES = [
  { href: "/studio/live", title: "Live Sale Agent", text: "Turn live-video comments into a claim queue: draft claims within stock, waitlist beyond it." },
  { href: "/studio/content", title: "Content Agent", text: "Facebook, live-script and WhatsApp copy from catalog price and current stock only." },
  { href: "/studio/payments", title: "Payment Agent", text: "Paste a bKash/Nagad SMS, see masked details and a possible order match. You mark paid." },
  { href: "/studio/courier", title: "Courier Agent", text: "Courier booking drafts with COD, weight and CSV export." },
  { href: "/studio/resellers", title: "Reseller Agent", text: "Reseller codes, commission ledger and totals per reseller." },
];

export default function StudioIndex() {
  return (
    <div className="container">
      <div className="spread">
        <h1>Seller Studio — নকশা স্টুডিও</h1>
        <ResetButton />
      </div>
      <p className="muted small">These agents run on deterministic rules (labelled &quot;Rules&quot;). Anything with consequences waits for your approval and writes an audit event.</p>
      <div className="grid-3">
        {MODULES.map((m) => (
          <Link key={m.href} href={m.href} className="card" style={{ textDecoration: "none", color: "inherit" }}>
            <h3>{m.title} <span className="chip">Rules</span></h3>
            <p className="small muted" style={{ margin: 0 }}>{m.text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
