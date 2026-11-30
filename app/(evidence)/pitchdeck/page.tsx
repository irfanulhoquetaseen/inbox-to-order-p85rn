import type { Metadata } from "next";
import StoryHead from "@/components/StoryHead";

export const metadata: Metadata = { title: "Pitch deck — Inbox to Order" };

function Slide({ n, title, label, dark, children }: { n: number; title: string; label: string; dark?: boolean; children: React.ReactNode }) {
  return (
    <section className={`slide${dark ? " dark" : ""}`} aria-labelledby={`s${n}`}>
      <div><div className="no" aria-hidden="true">{String(n).padStart(2, "0")}</div><p className="label">{label}</p></div>
      <div style={{ minWidth: 0 }}>
        <h2 id={`s${n}`}>{title}</h2>
        {children}
      </div>
    </section>
  );
}

export default function PitchDeckPage() {
  return (
    <>
    <StoryHead kickerEn="Pitch deck · 9 slides" kickerBn="পিচ ডেক · ৯টি স্লাইড" en="Inbox to Order: orders from chats, approved by the seller." bn="ইনবক্স টু অর্ডার: চ্যাট থেকে অর্ডার, বিক্রেতার অনুমোদনে।"
      subEn="An AI co-pilot that turns Messenger and WhatsApp chats into verified, seller-approved orders for home-based social sellers in Bangladesh."
      subBn="বাংলাদেশের ঘরোয়া অনলাইন বিক্রেতাদের জন্য AI সহকারী, যা মেসেঞ্জার ও হোয়াটসঅ্যাপের চ্যাটকে যাচাই করা, বিক্রেতার অনুমোদিত অর্ডারে রূপ দেয়।" />
    <div className="container" style={{ maxWidth: 1080 }}>
    <div className="deck">
      <Slide n={1} label="Problem" dark title="The problem">
        <ul>
          <li>Home-based sellers sell through Facebook pages, Messenger and WhatsApp, in Bangla, Banglish and English.</li>
          <li>Orders are buried in chats: price, size, stock and delivery questions are answered by hand, late at night.</li>
          <li>Mistakes are costly: overselling the last piece, wrong delivery fee, double-booked orders, fake payment screenshots.</li>
        </ul>
      </Slide>

      <Slide n={2} label="Persona" title="Seller persona (fictional)">
        <p>
          <strong>Nusrat, owner of Naksha Studio (নকশা স্টুডিও)</strong> — a fictional home-based seller of linen kurtis and
          tote bags. She runs the shop from her phone, keeps stock in a notebook, and relies on a few resellers and cash on
          delivery. She wants to answer faster without losing control of what is promised to buyers.
        </p>
      </Slide>

      <Slide n={3} label="Solution" title="Solution">
        <ul>
          <li>Reads buyer chats in Bangla / Banglish / English and builds a draft order.</li>
          <li>Every answer comes from verified catalog, stock and policy data, never invented.</li>
          <li>The seller approves each order; stock and audit change together in one transaction.</li>
        </ul>
      </Slide>

      <Slide n={4} label="System" title="Agents">
        <p>Orchestrator → Order Agent (Interpreter → Validator → Responder), plus Knowledge, Live Sale, Content, Payment, Courier, Reseller and Insights agents. See <a href="/architecture">Architecture</a>.</p>
      </Slide>

      <Slide n={5} label="Demo" dark title="Live demo flow">
        <ol>
          <li>Buyer asks: “apu কালো M আছে? outside Dhaka delivery koto?” → price, stock and delivery fee from data.</li>
          <li>Buyer asks for two when one is left → blocked, no overselling.</li>
          <li>Buyer switches to Navy L → draft updated, total recalculated.</li>
          <li>Seller approves → order, stock and audit in one step; a second approval returns the same order.</li>
        </ol>
        <p><a className="btn" href="/presentation" style={{ background: "#f3efe4", color: "#10291b", borderColor: "#f3efe4" }}>Run the 90-second demo</a></p>
      </Slide>

      <Slide n={6} label="Model" title="Business model (hypothesis)">
        <div className="notice">Hypothesis only. Not validated with paying customers; no prices are claimed.</div>
        <ul>
          <li><strong>Free</strong> tier for a single seller with basic chat-to-order.</li>
          <li><strong>Pro</strong> monthly subscription for automations, multiple channels and insights.</li>
          <li><strong>Reseller-network fee</strong> on orders that come through reseller codes.</li>
        </ul>
      </Slide>

      <Slide n={7} label="Growth" title="Go-to-market">
        <ul>
          <li>Seller communities and Facebook groups for home-based businesses.</li>
          <li>Resellers who bring several sellers at once.</li>
          <li>Diaspora Bangladeshi sellers who sell to buyers in Bangladesh.</li>
        </ul>
      </Slide>

      <Slide n={8} label="Trust" title="Responsible AI">
        <ul>
          <li><strong>Human in the loop:</strong> every order needs seller approval.</li>
          <li><strong>Badges:</strong> every reply is labelled Live AI, Rules or Seller.</li>
          <li><strong>Grounding:</strong> answers come only from catalog, stock and Knowledge Base; KB refs are shown.</li>
          <li><strong>Privacy:</strong> redaction before any model call, opt-in buyer memory, no names/phones/addresses stored.</li>
          <li><strong>Language fairness:</strong> Bangla, Banglish and English are evaluated separately.</li>
        </ul>
      </Slide>

      <Slide n={9} label="Next" dark title="Roadmap">
        <ul>
          <li>Official Messenger, WhatsApp Business and Instagram integrations.</li>
          <li>Courier and bKash / Nagad merchant APIs.</li>
          <li>Postgres adapter, Bangladesh-region hosting, self-hosted model.</li>
        </ul>
        <p className="small muted">All roadmap items are not built yet.</p>
      </Slide>
    </div>
    </div>
    </>
  );
}
