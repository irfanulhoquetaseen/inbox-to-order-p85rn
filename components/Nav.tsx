"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useWorkspace } from "./useWorkspace";

type Item = { href: string; en: string; bn: string; dEn: string; dBn: string };
type Group = { id: string; en: string; bn: string; items: Item[] };

export const NAV_GROUPS: Group[] = [
  { id: "demo", en: "Demo", bn: "ডেমো", items: [
    { href: "/demo-user", en: "Buyer chat", bn: "ক্রেতার চ্যাট", dEn: "Messenger and WhatsApp buyer view", dBn: "মেসেঞ্জার ও হোয়াটসঅ্যাপ ক্রেতার ভিউ" },
    { href: "/demo-admin", en: "Seller workbench", bn: "বিক্রেতার ওয়ার্কবেঞ্চ", dEn: "Inbox, order drafts, approve", dBn: "ইনবক্স, অর্ডার ড্রাফট, অনুমোদন" },
    { href: "/admin", en: "Admin", bn: "অ্যাডমিন", dEn: "Orders, stock, insights, automations", dBn: "অর্ডার, স্টক, ইনসাইট, অটোমেশন" },
    { href: "/app", en: "App overview", bn: "অ্যাপ পরিচিতি", dEn: "Product intro with the workbench", dBn: "ওয়ার্কবেঞ্চসহ পরিচিতি" },
  ] },
  { id: "studio", en: "Studio", bn: "স্টুডিও", items: [
    { href: "/studio", en: "All modules", bn: "সব মডিউল", dEn: "Tier-2 agents overview", dBn: "অন্যান্য এজেন্টের সারাংশ" },
    { href: "/studio/live", en: "Live sale", bn: "লাইভ সেল", dEn: "Comment claim queue and waitlist", dBn: "কমেন্ট ক্লেইম ও ওয়েটলিস্ট" },
    { href: "/studio/content", en: "Content", bn: "কনটেন্ট", dEn: "Posts grounded in catalog truth", dBn: "ক্যাটালগভিত্তিক পোস্ট" },
    { href: "/studio/payments", en: "Payments", bn: "পেমেন্ট", dEn: "bKash/Nagad text matching", dBn: "বিকাশ/নগদ মেসেজ মিলানো" },
    { href: "/studio/courier", en: "Courier", bn: "কুরিয়ার", dEn: "Booking drafts and CSV", dBn: "বুকিং ড্রাফট ও CSV" },
    { href: "/studio/resellers", en: "Resellers", bn: "রিসেলার", dEn: "Codes and commission ledger", dBn: "কোড ও কমিশন হিসাব" },
  ] },
  { id: "gov", en: "Governance", bn: "গভর্ন্যান্স", items: [
    { href: "/audit", en: "Audit log", bn: "অডিট লগ", dEn: "Every agent and seller action", dBn: "প্রতিটি এজেন্ট ও বিক্রেতার কাজ" },
    { href: "/data", en: "Data & privacy", bn: "ডেটা ও গোপনীয়তা", dEn: "Schema, memory, retention", dBn: "স্কিমা, মেমরি, সংরক্ষণকাল" },
    { href: "/security", en: "Security", bn: "নিরাপত্তা", dEn: "Threat model and controls", dBn: "ঝুঁকি ও নিয়ন্ত্রণ" },
    { href: "/architecture", en: "Architecture", bn: "আর্কিটেকচার", dEn: "Agents, modes, roadmap", dBn: "এজেন্ট, মোড, রোডম্যাপ" },
    { href: "/documentation", en: "Documentation", bn: "ডকুমেন্টেশন", dEn: "Setup, tests, eval, limits", dBn: "সেটআপ, টেস্ট, ইভাল, সীমা" },
    { href: "/prompt", en: "Master prompt", bn: "মাস্টার প্রম্পট", dEn: "Exact source text, if present", dBn: "মূল প্রম্পটের হুবহু লেখা" },
  ] },
  { id: "pitch", en: "Pitch", bn: "পিচ", items: [
    { href: "/presentation", en: "90-second demo", bn: "৯০ সেকেন্ডের ডেমো", dEn: "Guided steps with observed state", dBn: "ধাপে ধাপে গাইডেড ডেমো" },
    { href: "/pitchdeck", en: "Pitch deck", bn: "পিচ ডেক", dEn: "Problem, persona, model", dBn: "সমস্যা, পারসোনা, মডেল" },
  ] },
];

export default function Nav() {
  const path = usePathname();
  const { lang, setLang } = useWorkspace();
  const en = lang === "en";
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { setOpen(null); setMobile(false); }, [path]);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); setMobile(false); } };
    document.addEventListener("mousedown", onDoc); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, []);
  useEffect(() => { document.body.style.overflow = mobile ? "hidden" : ""; }, [mobile]);

  const active = (g: Group) => g.items.some((i) => path === i.href || (i.href !== "/studio" && path.startsWith(i.href + "/")));

  return (
    <header className="topbar">
      <div className="topbar-inner" ref={ref}>
        <Link href="/" className="brand" translate="no"><svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64" rx="14" fill="#14532d" /><path d="M14 10h36a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H29l-11 9v-9h-4a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6z" fill="#f6f3ec" /><path d="M32 17l12 5.500v11L32 39 20 33.500v-11z" fill="#14532d" /><path d="M20 22.500L32 28l12-5.500M32 28v11" fill="none" stroke="#f6f3ec" strokeWidth="2.200" strokeLinejoin="round" strokeLinecap="round" /><circle cx="49" cy="49" r="10" fill="#f6f3ec" stroke="#14532d" strokeWidth="3" /><path d="M44.500 49l3.500 3.500 6-7" fill="none" stroke="#14532d" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round" /></svg>Inbox to Order</Link>
        <nav className="navgroups" aria-label={en ? "Main" : "প্রধান মেনু"}>
          {NAV_GROUPS.map((g) => (
            <div className="navgroup" key={g.id}>
              <button className="navbtn" aria-expanded={open === g.id} aria-controls={`menu-${g.id}`} data-active={active(g)}
                onClick={() => setOpen(open === g.id ? null : g.id)}>
                {en ? g.en : g.bn}<span className="caret" aria-hidden="true" />
              </button>
              {open === g.id && (
                <div className="menu" id={`menu-${g.id}`}>
                  {g.items.map((i) => (
                    <Link key={i.href} href={i.href} aria-current={path === i.href ? "page" : undefined}>
                      <span className="t">{en ? i.en : i.bn}</span><span className="d">{en ? i.dEn : i.dBn}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="topbar-end">
          <button className="btn ghost small" onClick={() => setLang(en ? "bn" : "en")} aria-label={en ? "বাংলায় দেখুন" : "Switch to English"}>{en ? "বাংলা" : "English"}</button>
          <button className="btn secondary small menu-toggle" aria-expanded={mobile} aria-controls="mobile-menu" onClick={() => setMobile(!mobile)}>
            {mobile ? (en ? "Close" : "বন্ধ") : (en ? "Menu" : "মেনু")}
          </button>
        </div>
      </div>
      {mobile && (
        <nav id="mobile-menu" className="mobile-menu" aria-label={en ? "Main" : "প্রধান মেনু"}>
          <Link href="/" aria-current={path === "/" ? "page" : undefined}>{en ? "Home" : "হোম"}</Link>
          {NAV_GROUPS.map((g) => (
            <div key={g.id}>
              <h2>{en ? g.en : g.bn}</h2>
              {g.items.map((i) => <Link key={i.href} href={i.href} aria-current={path === i.href ? "page" : undefined}>{en ? i.en : i.bn}</Link>)}
            </div>
          ))}
        </nav>
      )}
    </header>
  );
}
