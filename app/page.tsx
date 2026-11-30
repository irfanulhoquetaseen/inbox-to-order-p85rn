"use client";
import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { TEST_RESULTS, EVAL_RESULTS } from "@/lib/results";
import { DELIVERY_FEE, VARIANTS, bdt } from "@/lib/domain";
import { NAV_GROUPS } from "@/components/Nav";
import { useWorkspace } from "@/components/useWorkspace";

const price = (id: string) => VARIANTS.find((v) => v.id === id)?.price ?? 0;

/** Static rendering of the fixed demo scenario (steps 1 and 4), with prices taken from the catalog. */
function DemoFrame() {
  const lines = [{ id: "BLACK-M", label: "Linen Kurti — Black M" }, { id: "NAVY-L", label: "Linen Kurti — Navy L" }];
  const subtotal = lines.reduce((s, l) => s + price(l.id), 0);
  const ship = DELIVERY_FEE.outside;
  return (
    <div className="app-frame" aria-label="Preview of the fixed demo scenario in the seller workbench">
      <div className="bar"><i /><i /><i /><span>Seller workbench · fixed demo scenario</span></div>
      <div className="split">
        <div className="pane" lang="bn">
          <div className="bubble buyer">apu কালো M আছে? outside Dhaka delivery koto?</div>
          <div className="bubble assistant">লিনেন কুর্তি — কালো M — দাম ৳৭৯০, স্টকে ১টি আছে। ঢাকার বাইরে ডেলিভারি চার্জ ৳১২০।<div className="meta"><span className="chip">Rules</span><span>Order Agent</span></div></div>
          <div className="bubble buyer">একটা M, একটা L হবে</div>
          <div className="bubble assistant">কালো L: স্টকে নেই। বিকল্প: নেভি L (স্টক ২) — নেবেন?<div className="meta"><span className="chip">Rules</span><span>Order Agent</span></div></div>
          <div className="bubble buyer">ঠিক আছে, L নেভি দিন</div>
        </div>
        <div className="pane">
          <div className="spread"><strong style={{ fontSize: 14 }}>Order draft</strong><span className="chip green">ready · rev 3</span></div>
          {lines.map((l) => <div className="line" key={l.id}><span>{l.label} ×1</span><span>{bdt(price(l.id))}</span></div>)}
          <div className="line"><s>Linen Kurti — Black L</s><span className="chip red">out of stock</span></div>
          <div className="line"><span>Delivery, outside Dhaka</span><span>{bdt(ship)}</span></div>
          <div className="spread" style={{ marginTop: 6 }}><span className="small muted">Total</span><span className="total-line">{bdt(subtotal + ship)}</span></div>
          <div className="fake-btn" aria-hidden="true">Approve order</div>
          <span className="small muted">Nothing is confirmed until the seller approves.</span>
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
              <div><strong>{TEST_RESULTS.passed}/{TEST_RESULTS.passed + TEST_RESULTS.failed}</strong>{en ? "unit tests passing" : "ইউনিট টেস্ট পাস"}</div>
              <div><strong>{evalCorrect}/{EVAL_RESULTS.total}</strong>{en ? "rules eval, in-sample" : "রুলস ইভাল (ইন-স্যাম্পল)"}</div>
              <div><strong>3</strong>{en ? "languages: Bangla, Banglish, English" : "ভাষা: বাংলা, বাংলিশ, ইংরেজি"}</div>
            </div>
          </div>
          <DemoFrame />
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
                  <li key={i.href}><Link href={i.href}><span className="t">{en ? i.en : i.bn}<code>{i.href}</code></span><span className="d">{purpose(i.href)}</span></Link></li>
                ))}</ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
