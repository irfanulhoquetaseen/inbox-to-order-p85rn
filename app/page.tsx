"use client";
import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { TEST_RESULTS, EVAL_RESULTS } from "@/lib/results";
import { DELIVERY_FEE, VARIANTS, variantLabel } from "@/lib/domain";
import { money, num, statusLabel, type Lang } from "@/components/i18n";
import { NAV_GROUPS } from "@/components/Nav";
import { useWorkspace } from "@/components/useWorkspace";

const price = (id: string) => VARIANTS.find((v) => v.id === id)?.price ?? 0;

/** Static rendering of the fixed demo scenario (steps 1 and 4), with prices taken from the catalog. */
function DemoFrame({ lang }: { lang: Lang }) {
  const en = lang === "en";
  const t = (e: string, b: string) => (en ? e : b);
  const m = (x: number) => money(x, lang);
  const lines = [{ id: "BLACK-M" }, { id: "NAVY-L" }];
  const subtotal = lines.reduce((s, l) => s + price(l.id), 0);
  const ship = DELIVERY_FEE.outside;
  return (
    <div className="app-frame" aria-label={t("Preview of the fixed demo scenario in the seller workbench", "সেলার ওয়ার্কবেঞ্চে নির্দিষ্ট ডেমো দৃশ্যের প্রিভিউ")}>
      <div className="bar"><i /><i /><i /><span>{t("Seller workbench · fixed demo scenario", "বিক্রেতার ওয়ার্কবেঞ্চ · নির্দিষ্ট ডেমো দৃশ্য")}</span></div>
      <div className="split">
        <div className="pane">
          <div className="bubble buyer" lang="bn">apu কালো M আছে? outside Dhaka delivery koto?</div>
          <div className="bubble assistant" lang={lang}>{t(`Linen Kurti — Black M — price ${m(price("BLACK-M"))}, 1 in stock. Delivery outside Dhaka is ${m(ship)}.`, `লিনেন কুর্তি — কালো M — দাম ${m(price("BLACK-M"))}, স্টকে ${num(1, "bn")}টি আছে। ঢাকার বাইরে ডেলিভারি চার্জ ${m(ship)}।`)}<div className="meta"><span className="chip">{statusLabel("rules", lang)}</span><span>Order Agent</span></div></div>
          <div className="bubble buyer" lang="bn">একটা M, একটা L হবে</div>
          <div className="bubble assistant" lang={lang}>{t("Black L: out of stock. Alternative: Navy L (2 in stock) — would you like it?", `কালো L: স্টকে নেই। বিকল্প: নেভি L (স্টক ${num(2, "bn")}) — নেবেন?`)}<div className="meta"><span className="chip">{statusLabel("rules", lang)}</span><span>Order Agent</span></div></div>
          <div className="bubble buyer" lang="bn">ঠিক আছে, L নেভি দিন</div>
        </div>
        <div className="pane">
          <div className="spread"><strong style={{ fontSize: 14 }}>{t("Order draft", "অর্ডার ড্রাফট")}</strong><span className="chip green">{statusLabel("ready", lang)} · {t("rev", "রিভিশন")} {num(3, lang)}</span></div>
          {lines.map((l) => <div className="line" key={l.id}><span>{variantLabel(l.id, lang)} ×{num(1, lang)}</span><span className="nowrap">{m(price(l.id))}</span></div>)}
          <div className="line"><s>{variantLabel("BLACK-L", lang)}</s><span className="chip red">{t("out of stock", "স্টকে নেই")}</span></div>
          <div className="line"><span>{t("Delivery, outside Dhaka", "ডেলিভারি, ঢাকার বাইরে")}</span><span className="nowrap">{m(ship)}</span></div>
          <div className="spread" style={{ marginTop: 6 }}><span className="small muted">{t("Total", "মোট")}</span><span className="total-line">{m(subtotal + ship)}</span></div>
          <div className="fake-btn" aria-hidden="true">{t("Approve order", "অর্ডার অনুমোদন দিন")}</div>
          <span className="small muted">{t("Nothing is confirmed until the seller approves.", "বিক্রেতা অনুমোদন না দেওয়া পর্যন্ত কিছুই কনফার্ম হয় না।")}</span>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { lang } = useWorkspace();
  const en = lang === "en";
  const purpose = (href: string) => ROUTES.find((r) => r.href === href)?.purpose ?? "";
  const evalCorrect = EVAL_RESULTS.byLanguage.reduce((s, l) => s + l.correct, 0);

  return (
    <>
      <section className="story-hero">
        <div className="wrap">
          <div>
            <span className="kicker">{en ? "Demo · fictional shop “নকশা স্টুডিও”" : "ডেমো · কাল্পনিক দোকান “নকশা স্টুডিও”"}</span>
            {en
              ? <h1 lang="en">Turn Messenger and WhatsApp chats into <em>seller-approved orders.</em></h1>
              : <h1 lang="bn">মেসেঞ্জার আর হোয়াটসঅ্যাপের চ্যাট থেকে <em>বিক্রেতার অনুমোদিত অর্ডার।</em></h1>}
            <p className="lead">{en
              ? "An AI co-pilot for Bangladeshi home-based social sellers. It reads Bangla, Banglish and English, answers price and stock from your catalog only, and confirms nothing until you approve it."
              : "বাংলাদেশের ঘরোয়া অনলাইন বিক্রেতাদের জন্য AI সহকারী। বাংলা, বাংলিশ ও ইংরেজি বোঝে, দাম ও স্টকের উত্তর দেয় শুধু আপনার ক্যাটালগ থেকে, আর আপনার অনুমোদন ছাড়া কিছুই কনফার্ম করে না।"}</p>
            <div className="row">
              <Link className="btn primary-light" href="/presentation">{en ? "Start the 90-second demo" : "৯০ সেকেন্ডের ডেমো শুরু করুন"}</Link>
              <Link className="btn outline-light" href="/demo-admin">{en ? "Open the seller workbench" : "বিক্রেতার ওয়ার্কবেঞ্চ খুলুন"}</Link>
            </div>
            <div className="hero-facts">
              <div><strong>{num(TEST_RESULTS.passed, lang)}/{num(TEST_RESULTS.passed + TEST_RESULTS.failed, lang)}</strong>{en ? "unit tests passing" : "ইউনিট টেস্ট পাস"}</div>
              <div><strong>{num(evalCorrect, lang)}/{num(EVAL_RESULTS.total, lang)}</strong>{en ? "rules eval, in-sample" : "রুলস ইভাল (ইন-স্যাম্পল)"}</div>
              <div><strong>{num(3, lang)}</strong>{en ? "languages: Bangla, Banglish, English" : "ভাষা: বাংলা, বাংলিশ, ইংরেজি"}</div>
            </div>
          </div>
          <DemoFrame lang={lang} />
        </div>
      </section>

      <section className="story-section" aria-labelledby="how">
        <h2 id="how">{en ? "How a chat becomes an order" : "চ্যাট যেভাবে অর্ডার হয়"}</h2>
        <p className="lead">{en ? "The model only interprets the message. Prices, stock and delivery fees always come from your data." : "মডেল শুধু মেসেজ বোঝে। দাম, স্টক ও ডেলিভারি চার্জ সবসময় আপনার ডেটা থেকে আসে।"}</p>
        <div className="steps">
          <div className="step"><h3>{en ? "Buyer asks" : "ক্রেতা জিজ্ঞেস করেন"}</h3><p>{en ? "“apu কালো M আছে?” Price, stock and delivery are answered from the catalog and Knowledge Base, with the source shown." : "“apu কালো M আছে?” দাম, স্টক ও ডেলিভারির উত্তর আসে ক্যাটালগ ও নলেজ বেস থেকে, সূত্রসহ।"}</p></div>
          <div className="step"><h3>{en ? "Draft is revised in place" : "ড্রাফট একই জায়গায় আপডেট হয়"}</h3><p>{en ? "Each buyer change revises the same draft. Out-of-stock lines are blocked and an in-stock alternative is offered." : "ক্রেতার প্রতিটি পরিবর্তনে একই ড্রাফট আপডেট হয়। স্টকে না থাকলে আটকে যায় এবং বিকল্প দেখানো হয়।"}</p></div>
          <div className="step"><h3>{en ? "Seller approves" : "বিক্রেতা অনুমোদন দেন"}</h3><p>{en ? "Approval re-checks stock and revision, then writes order, stock and audit in one transaction. Approving twice returns the same reference." : "অনুমোদনের সময় স্টক ও রিভিশন আবার যাচাই হয়, তারপর অর্ডার, স্টক ও অডিট একসাথে লেখা হয়। দুবার অনুমোদনেও একই রেফারেন্স।"}</p></div>
        </div>
      </section>

      <div className="band">
        <section className="story-section" aria-labelledby="checklist">
          <h2 id="checklist">{en ? "Every page, for judges" : "বিচারকদের জন্য সব পেজ"}</h2>
          <p className="lead">{en ? "Target metrics to measure, not claims: first-reply time, draft accuracy, zero overselling, less manual typing." : "যেসব মেট্রিক মাপা হবে (দাবি নয়): প্রথম উত্তরের সময়, ড্রাফটের নির্ভুলতা, শূন্য ওভারসেলিং, কম টাইপিং।"}</p>
          <div className="route-groups">
            {NAV_GROUPS.map((g) => (
              <div key={g.id}>
                <h3>{en ? g.en : g.bn}</h3>
                <ul>{g.items.map((i) => (
                  <li key={i.href}><Link href={i.href}><span className="t">{en ? i.en : i.bn}<code>{i.href}</code></span><span className="d">{en ? purpose(i.href) : i.dBn}</span></Link></li>
                ))}</ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
