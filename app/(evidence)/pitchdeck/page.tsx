import type { Metadata } from "next";

export const metadata: Metadata = { title: "Pitch deck — Inbox to Order" };

const slide = { minHeight: 220, marginBottom: 16, padding: 20 } as const;

function Slide({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="card" style={slide} aria-labelledby={`s${n}`}>
      <p className="small muted" style={{ margin: 0 }}>Slide {n}</p>
      <h2 id={`s${n}`} style={{ marginTop: 4 }}>{title}</h2>
      {children}
    </section>
  );
}

export default function PitchDeckPage() {
  return (
    <div className="container" style={{ maxWidth: 900 }}>
      <h1>Inbox to Order — pitch deck</h1>
      <p className="muted">An AI co-pilot that turns Messenger and WhatsApp chats into verified, seller-approved orders for home-based social sellers in Bangladesh.</p>

      <Slide n={1} title="Problem">
        <ul>
          <li>Home-based sellers sell through Facebook pages, Messenger and WhatsApp, in Bangla, Banglish and English.</li>
          <li>Orders are buried in chats: price, size, stock and delivery questions are answered by hand, late at night.</li>
          <li>Mistakes are costly: overselling the last piece, wrong delivery fee, double-booked orders, fake payment screenshots.</li>
        </ul>
      </Slide>

      <Slide n={2} title="Seller persona (fictional)">
        <p>
          <strong>Nusrat, owner of Naksha Studio (নকশা স্টুডিও)</strong> — a fictional home-based seller of linen kurtis and
          tote bags. She runs the shop from her phone, keeps stock in a notebook, and relies on a few resellers and cash on
          delivery. She wants to answer faster without losing control of what is promised to buyers.
        </p>
      </Slide>

      <Slide n={3} title="Solution">
        <ul>
          <li>Reads buyer chats in Bangla / Banglish / English and builds a draft order.</li>
          <li>Every answer comes from verified catalog, stock and policy data, never invented.</li>
          <li>The seller approves each order; stock and audit change together in one transaction.</li>
        </ul>
      </Slide>

      <Slide n={4} title="Agents">
        <p>Orchestrator → Order Agent (Interpreter → Validator → Responder), plus Knowledge, Live Sale, Content, Payment, Courier, Reseller and Insights agents. See <a href="/architecture">Architecture</a>.</p>
      </Slide>

      <Slide n={5} title="Live demo flow">
        <ol>
          <li>Buyer asks: “apu কালো M আছে? outside Dhaka delivery koto?” → price, stock and delivery fee from data.</li>
          <li>Buyer asks for two when one is left → blocked, no overselling.</li>
          <li>Buyer switches to Navy L → draft updated, total recalculated.</li>
          <li>Seller approves → order, stock and audit in one step; a second approval returns the same order.</li>
        </ol>
        <p><a className="btn small" href="/presentation">Run the 90-second demo</a></p>
      </Slide>

      <Slide n={6} title="Business model (hypothesis)">
        <div className="notice">Hypothesis only. Not validated with paying customers; no prices are claimed.</div>
        <ul>
          <li><strong>Free</strong> tier for a single seller with basic chat-to-order.</li>
          <li><strong>Pro</strong> monthly subscription for automations, multiple channels and insights.</li>
          <li><strong>Reseller-network fee</strong> on orders that come through reseller codes.</li>
        </ul>
      </Slide>

      <Slide n={7} title="Go-to-market">
        <ul>
          <li>Seller communities and Facebook groups for home-based businesses.</li>
          <li>Resellers who bring several sellers at once.</li>
          <li>Diaspora Bangladeshi sellers who sell to buyers in Bangladesh.</li>
        </ul>
      </Slide>

      <Slide n={8} title="Responsible AI">
        <ul>
          <li><strong>Human in the loop:</strong> every order needs seller approval.</li>
          <li><strong>Badges:</strong> every reply is labelled Live AI, Rules or Seller.</li>
          <li><strong>Grounding:</strong> answers come only from catalog, stock and Knowledge Base; KB refs are shown.</li>
          <li><strong>Privacy:</strong> redaction before any model call, opt-in buyer memory, no names/phones/addresses stored.</li>
          <li><strong>Language fairness:</strong> Bangla, Banglish and English are evaluated separately.</li>
        </ul>
      </Slide>

      <Slide n={9} title="Roadmap">
        <ul>
          <li>Official Messenger, WhatsApp Business and Instagram integrations.</li>
          <li>Courier and bKash / Nagad merchant APIs.</li>
          <li>Postgres adapter, Bangladesh-region hosting, self-hosted model.</li>
        </ul>
        <p className="small muted">All roadmap items are not built yet.</p>
      </Slide>
    </div>
  );
}
