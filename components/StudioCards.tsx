"use client";
import Link from "next/link";
import { useWorkspace } from "./useWorkspace";
import { statusLabel } from "./i18n";

const MODULES = [
  { href: "/studio/live", en: "Live Sale Agent", bn: "লাইভ সেল এজেন্ট", textEn: "Turn live-video comments into a claim queue: draft claims within stock, waitlist beyond it.", textBn: "লাইভ ভিডিওর কমেন্টকে ক্লেইম কিউতে আনে: স্টকের মধ্যে ড্রাফট ক্লেইম, বেশি হলে অপেক্ষা তালিকা।" },
  { href: "/studio/content", en: "Content Agent", bn: "কনটেন্ট এজেন্ট", textEn: "Facebook, live-script and WhatsApp copy from catalog price and current stock only.", textBn: "শুধু ক্যাটালগের দাম ও বর্তমান স্টক থেকে ফেসবুক, লাইভ-স্ক্রিপ্ট ও হোয়াটসঅ্যাপের লেখা।" },
  { href: "/studio/payments", en: "Payment Agent", bn: "পেমেন্ট এজেন্ট", textEn: "Paste a bKash/Nagad SMS, see masked details and a possible order match. You mark paid.", textBn: "বিকাশ/নগদ SMS পেস্ট করুন, আংশিক লুকানো তথ্য ও সম্ভাব্য অর্ডার মিল দেখুন। পরিশোধিত চিহ্নিত করেন আপনি।" },
  { href: "/studio/courier", en: "Courier Agent", bn: "কুরিয়ার এজেন্ট", textEn: "Courier booking drafts with COD, weight and CSV export.", textBn: "COD, ওজন ও CSV এক্সপোর্টসহ কুরিয়ার বুকিং ড্রাফট।" },
  { href: "/studio/resellers", en: "Reseller Agent", bn: "রিসেলার এজেন্ট", textEn: "Reseller codes, commission ledger and totals per reseller.", textBn: "রিসেলার কোড, কমিশনের খতিয়ান ও প্রতি রিসেলারের মোট।" },
];

export default function StudioCards() {
  const { lang } = useWorkspace();
  const en = lang === "en";
  return (
    <div className="grid-3">
      {MODULES.map((m) => (
        <Link key={m.href} href={m.href} className="card" style={{ textDecoration: "none", color: "inherit" }}>
          <div className="card-head"><h3>{en ? m.en : m.bn}</h3><span className="chip">{statusLabel("rules", lang)}</span></div>
          <p className="small muted" style={{ margin: 0 }}>{en ? m.textEn : m.textBn}</p>
        </Link>
      ))}
    </div>
  );
}
