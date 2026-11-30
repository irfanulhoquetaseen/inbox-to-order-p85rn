import Link from "next/link";
import ResetButton from "@/components/ResetButton";
import PageHeader from "@/components/PageHeader";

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
      <PageHeader eyebrowEn="Studio · নকশা স্টুডিও" eyebrowBn="স্টুডিও · নকশা স্টুডিও" en="Seller Studio" bn="সেলার স্টুডিও" actions={<ResetButton />}
        subEn="These agents run on deterministic rules (labelled “Rules”). Anything with consequences waits for your approval and writes an audit event."
        subBn="এই এজেন্টগুলো নির্দিষ্ট নিয়মে চলে (“Rules” লেবেল)। যেকোনো গুরুত্বপূর্ণ কাজ আপনার অনুমোদনের অপেক্ষায় থাকে এবং অডিটে লেখা হয়।" />
      <div className="grid-3">
        {MODULES.map((m) => (
          <Link key={m.href} href={m.href} className="card" style={{ textDecoration: "none", color: "inherit" }}>
            <div className="card-head"><h3>{m.title}</h3><span className="chip">Rules</span></div>
            <p className="small muted" style={{ margin: 0 }}>{m.text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
