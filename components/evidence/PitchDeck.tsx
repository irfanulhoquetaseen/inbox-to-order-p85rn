"use client";
import type { ReactNode } from "react";
import { useWorkspace } from "@/components/useWorkspace";
import StoryHead from "@/components/StoryHead";

function Slide({ n, title, label, dark, bn, children }: { n: number; title: string; label: string; dark?: boolean; bn: boolean; children: ReactNode }) {
  const no = String(n).padStart(2, "0");
  return (
    <section className={`slide${dark ? " dark" : ""}`} aria-labelledby={`s${n}`} lang={bn ? "bn" : "en"}>
      <div><div className="no" aria-hidden="true">{bn ? no.replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]) : no}</div><p className="label">{label}</p></div>
      <div style={{ minWidth: 0 }}>
        <h2 id={`s${n}`}>{title}</h2>
        {children}
      </div>
    </section>
  );
}

export default function PitchDeck() {
  const { lang } = useWorkspace();
  const bn = lang === "bn";
  const t = (e: ReactNode, b: ReactNode) => (bn ? b : e);
  const s = (e: string, b: string) => (bn ? b : e);
  return (
    <>
      <StoryHead kickerEn="Pitch deck · 9 slides" kickerBn="পিচ ডেক · ৯টি স্লাইড" en="Inbox to Order: orders from chats, approved by the seller." bn="ইনবক্স টু অর্ডার: চ্যাট থেকে অর্ডার, বিক্রেতার অনুমোদনে।"
        subEn="An AI co-pilot that turns Messenger and WhatsApp chats into verified, seller-approved orders for home-based social sellers in Bangladesh."
        subBn="বাংলাদেশের ঘরোয়া অনলাইন বিক্রেতাদের জন্য AI সহকারী, যা মেসেঞ্জার ও হোয়াটসঅ্যাপের চ্যাটকে যাচাই করা, বিক্রেতার অনুমোদিত অর্ডারে রূপ দেয়।" />
      <div className="container" style={{ maxWidth: 1080 }}>
        <div className="deck">
          <Slide n={1} bn={bn} label={s("Problem", "সমস্যা")} dark title={s("The problem", "সমস্যা")}>
            <ul>
              <li>{t("Home-based sellers sell through Facebook pages, Messenger and WhatsApp, in Bangla, Banglish and English.", "ঘরোয়া বিক্রেতারা ফেসবুক পেজ, মেসেঞ্জার ও হোয়াটসঅ্যাপে বাংলা, বাংলিশ ও ইংরেজিতে বিক্রি করেন।")}</li>
              <li>{t("Orders are buried in chats: price, size, stock and delivery questions are answered by hand, late at night.", "অর্ডার চ্যাটের ভিড়ে হারিয়ে যায়: দাম, সাইজ, স্টক ও ডেলিভারির প্রশ্নের উত্তর হাতে দিতে হয়, অনেক রাত পর্যন্ত।")}</li>
              <li>{t("Mistakes are costly: overselling the last piece, wrong delivery fee, double-booked orders, fake payment screenshots.", "ভুলের দাম বেশি: শেষ পিস দুজনকে বিক্রি, ভুল ডেলিভারি চার্জ, একই অর্ডার দুবার, ভুয়া পেমেন্ট স্ক্রিনশট।")}</li>
            </ul>
          </Slide>

          <Slide n={2} bn={bn} label={s("Persona", "পারসোনা")} title={s("Seller persona (fictional)", "বিক্রেতার পারসোনা (কাল্পনিক)")}>
            <p>{t(
              <><strong>Nusrat, owner of Naksha Studio (নকশা স্টুডিও)</strong> — a fictional home-based seller of linen kurtis and tote bags. She runs the shop from her phone, keeps stock in a notebook, and relies on a few resellers and cash on delivery. She wants to answer faster without losing control of what is promised to buyers.</>,
              <><strong>নুসরাত, নকশা স্টুডিওর মালিক</strong> — লিনেন কুর্তি ও টোট ব্যাগের একজন কাল্পনিক ঘরোয়া বিক্রেতা। ফোন থেকেই দোকান চালান, স্টকের হিসাব রাখেন খাতায়, আর ভরসা করেন কয়েকজন রিসেলার ও ক্যাশ অন ডেলিভারির ওপর। তিনি দ্রুত উত্তর দিতে চান, কিন্তু ক্রেতাকে কী প্রতিশ্রুতি দেওয়া হচ্ছে তার নিয়ন্ত্রণ হারাতে চান না।</>)}</p>
          </Slide>

          <Slide n={3} bn={bn} label={s("Solution", "সমাধান")} title={s("Solution", "সমাধান")}>
            <ul>
              <li>{t("Reads buyer chats in Bangla / Banglish / English and builds a draft order.", "বাংলা / বাংলিশ / ইংরেজিতে ক্রেতার চ্যাট পড়ে অর্ডার ড্রাফট তৈরি করে।")}</li>
              <li>{t("Every answer comes from verified catalog, stock and policy data, never invented.", "প্রতিটি উত্তর আসে যাচাই করা ক্যাটালগ, স্টক ও নীতির ডেটা থেকে, কখনো বানানো নয়।")}</li>
              <li>{t("The seller approves each order; stock and audit change together in one transaction.", "প্রতিটি অর্ডার বিক্রেতা অনুমোদন দেন; স্টক ও অডিট একটি ট্রানজ্যাকশনে একসাথে বদলায়।")}</li>
            </ul>
          </Slide>

          <Slide n={4} bn={bn} label={s("System", "সিস্টেম")} title={s("Agents", "এজেন্ট")}>
            <p>{t(
              <>Orchestrator → Order Agent (Interpreter → Validator → Responder), plus Knowledge, Live Sale, Content, Payment, Courier, Reseller and Insights agents. See <a href="/architecture">Architecture</a>.</>,
              <>অর্কেস্ট্রেটর → অর্ডার এজেন্ট (ইন্টারপ্রেটার → ভ্যালিডেটর → রেসপন্ডার), সাথে নলেজ, লাইভ সেল, কনটেন্ট, পেমেন্ট, কুরিয়ার, রিসেলার ও ইনসাইট এজেন্ট। বিস্তারিত: <a href="/architecture">আর্কিটেকচার</a>।</>)}</p>
          </Slide>

          <Slide n={5} bn={bn} label={s("Demo", "ডেমো")} dark title={s("Live demo flow", "লাইভ ডেমোর ধাপ")}>
            <ol>
              <li>{t(<>Buyer asks: “apu কালো M আছে? outside Dhaka delivery koto?” → price, stock and delivery fee from data.</>, <>ক্রেতা জিজ্ঞেস করেন: “apu কালো M আছে? outside Dhaka delivery koto?” → দাম, স্টক ও ডেলিভারি চার্জ আসে ডেটা থেকে।</>)}</li>
              <li>{t("Buyer asks for two when one is left → blocked, no overselling.", "একটি বাকি থাকতে ক্রেতা দুটি চান → আটকে যায়, বাড়তি বিক্রি হয় না।")}</li>
              <li>{t("Buyer switches to Navy L → draft updated, total recalculated.", "ক্রেতা নেভি L নেন → ড্রাফট আপডেট, মোট আবার হিসাব হয়।")}</li>
              <li>{t("Seller approves → order, stock and audit in one step; a second approval returns the same order.", "বিক্রেতা অনুমোদন দেন → অর্ডার, স্টক ও অডিট এক ধাপে; দ্বিতীয়বার অনুমোদনে একই অর্ডার ফেরত আসে।")}</li>
            </ol>
            <p><a className="btn" href="/presentation" style={{ background: "#f3efe4", color: "#10291b", borderColor: "#f3efe4" }}>{s("Run the 90-second demo", "৯০ সেকেন্ডের ডেমো চালান")}</a></p>
          </Slide>

          <Slide n={6} bn={bn} label={s("Model", "মডেল")} title={s("Business model (hypothesis)", "ব্যবসার মডেল (অনুমান)")}>
            <div className="notice">{t("Hypothesis only. Not validated with paying customers; no prices are claimed.", "শুধু অনুমান। অর্থ দেওয়া গ্রাহকদের সাথে যাচাই করা হয়নি; কোনো দাম দাবি করা হচ্ছে না।")}</div>
            <ul>
              <li>{t(<><strong>Free</strong> tier for a single seller with basic chat-to-order.</>, <>একজন বিক্রেতার জন্য <strong>ফ্রি</strong> স্তর, মৌলিক চ্যাট-টু-অর্ডার সহ।</>)}</li>
              <li>{t(<><strong>Pro</strong> monthly subscription for automations, multiple channels and insights.</>, <>অটোমেশন, একাধিক চ্যানেল ও ইনসাইটের জন্য মাসিক <strong>প্রো</strong> সাবস্ক্রিপশন।</>)}</li>
              <li>{t(<><strong>Reseller-network fee</strong> on orders that come through reseller codes.</>, <>রিসেলার কোডের মাধ্যমে আসা অর্ডারে <strong>রিসেলার-নেটওয়ার্ক ফি</strong>।</>)}</li>
            </ul>
          </Slide>

          <Slide n={7} bn={bn} label={s("Growth", "প্রবৃদ্ধি")} title={s("Go-to-market", "বাজারে পৌঁছানো")}>
            <ul>
              <li>{t("Seller communities and Facebook groups for home-based businesses.", "ঘরোয়া ব্যবসার বিক্রেতা কমিউনিটি ও ফেসবুক গ্রুপ।")}</li>
              <li>{t("Resellers who bring several sellers at once.", "রিসেলার, যারা একসাথে কয়েকজন বিক্রেতাকে নিয়ে আসেন।")}</li>
              <li>{t("Diaspora Bangladeshi sellers who sell to buyers in Bangladesh.", "প্রবাসী বাংলাদেশি বিক্রেতা, যারা বাংলাদেশের ক্রেতাদের কাছে বিক্রি করেন।")}</li>
            </ul>
          </Slide>

          <Slide n={8} bn={bn} label={s("Trust", "আস্থা")} title={s("Responsible AI", "দায়িত্বশীল AI")}>
            <ul>
              <li>{t(<><strong>Human in the loop:</strong> every order needs seller approval.</>, <><strong>মানুষের নিয়ন্ত্রণ:</strong> প্রতিটি অর্ডারে বিক্রেতার অনুমোদন লাগে।</>)}</li>
              <li>{t(<><strong>Badges:</strong> every reply is labelled Live AI, Rules or Seller.</>, <><strong>ব্যাজ:</strong> প্রতিটি উত্তরে Live AI, রুলস বা বিক্রেতা লেবেল থাকে।</>)}</li>
              <li>{t(<><strong>Grounding:</strong> answers come only from catalog, stock and Knowledge Base; KB refs are shown.</>, <><strong>ভিত্তি:</strong> উত্তর আসে শুধু ক্যাটালগ, স্টক ও নলেজ বেস থেকে; KB সূত্র দেখানো হয়।</>)}</li>
              <li>{t(<><strong>Privacy:</strong> redaction before any model call, opt-in buyer memory, no names/phones/addresses stored.</>, <><strong>গোপনীয়তা:</strong> মডেলে পাঠানোর আগে তথ্য মুছে ফেলা হয়, ক্রেতার মেমোরি শুধু সম্মতিতে, নাম/ফোন/ঠিকানা রাখা হয় না।</>)}</li>
              <li>{t(<><strong>Language fairness:</strong> Bangla, Banglish and English are evaluated separately.</>, <><strong>ভাষার ন্যায্যতা:</strong> বাংলা, বাংলিশ ও ইংরেজি আলাদাভাবে মূল্যায়ন করা হয়।</>)}</li>
            </ul>
          </Slide>

          <Slide n={9} bn={bn} label={s("Next", "পরবর্তী")} dark title={s("Roadmap", "রোডম্যাপ")}>
            <ul>
              <li>{t("Official Messenger, WhatsApp Business and Instagram integrations.", "অফিশিয়াল মেসেঞ্জার, হোয়াটসঅ্যাপ বিজনেস ও ইনস্টাগ্রাম ইন্টিগ্রেশন।")}</li>
              <li>{t("Courier and bKash / Nagad merchant APIs.", "কুরিয়ার এবং বিকাশ / নগদ মার্চেন্ট API।")}</li>
              <li>{t("Postgres adapter, Bangladesh-region hosting, self-hosted model.", "Postgres অ্যাডাপ্টার, বাংলাদেশ-অঞ্চলে হোস্টিং, নিজস্ব হোস্ট করা মডেল।")}</li>
            </ul>
            <p className="small muted">{t("All roadmap items are not built yet.", "রোডম্যাপের কোনো কিছুই এখনো তৈরি হয়নি।")}</p>
          </Slide>
        </div>
      </div>
    </>
  );
}
