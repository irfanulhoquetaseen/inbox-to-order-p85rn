import PageHeader from "@/components/PageHeader";
import type { Metadata } from "next";
import { ALIASES, COLOR_LABEL, DELIVERY_FEE, KB, PRODUCTS, RESELLERS, VARIANTS, ZONE_AREAS, bdt, variantLabel } from "@/lib/domain";

export const metadata: Metadata = { title: "Data — Inbox to Order" };

const SCHEMA = `type Channel = "messenger" | "whatsapp"
type Role = "buyer" | "assistant" | "seller"
type Mode = "live" | "rules" | "seller"
type Zone = "inside" | "outside"

Product   { id, nameBn, nameEn, aliases[] }
Variant   { id, productId, attrs { color, size }, price (BDT int), seedStock }
Message   { id, conversationId, channel, role, text, mode, kbRefs[], at, agent?, quickReplies? }
Draft     { id, conversationId, revision, lines: DraftLine[], zone?, zoneSourceMessageId?,
            resellerCode?, status: pending|blocked|awaiting_buyer|ready|confirmed,
            changedFields[], createdAt, updatedAt, mode }
DraftLine { variantId, qty, sourceMessageId, issue?, alternatives[]? }
Order     { ref, draftId, conversationId, revision, idempotencyKey, lines: OrderLine[],
            subtotal, shipping, total, commission, resellerCode?, zone,
            payment: unpaid|possible_match|paid, fulfillment: ready|courier_draft,
            paymentMatch? { trxMasked, amount, provider }, createdAt, sample? }
OrderLine { variantId, qty, unitPrice }
AuditEvent { id, at, type, agent, role, mode, ref, traceId,
             before? {key: safe scalar}, after? {key: safe scalar}, sample? }
Conversation { id, channel, label, messages[], context: ConversationContext, needsReview }
ConversationContext { discussedVariants[], selectedVariant?, zone?, draftId?, draftRevision?, pendingQuestion? }
BuyerMemory { conversationId, preferredSize?, zone?, lastOrderRef?, savedAt, expiresAt }
Settings  { formOfAddress: apni|tumi, automations { lowStock, followUp, unpaidReminder, autoCourier }, lang }
PaymentRecord { id, provider, amount, trxMasked, senderMasked, at, matchedRef?, status }
Workspace { sessionId, version, stock {variantId: n}, conversations[], drafts[], orders[], audit[],
            buyerMemory[], settings, payments[], outbox[], posts[] }`;

export default function DataPage() {
  return (
    <div className="container">
      <PageHeader eyebrowEn="Governance" eyebrowBn="গভর্ন্যান্স" en="Data, memory and privacy" bn="ডেটা, মেমরি ও গোপনীয়তা" />
      <p className="muted">
        Everything shown here is fictional demo data for the shop Naksha Studio (নকশা স্টুডিও). All money is integer BDT.
        The assistant may only answer from this verified data.
      </p>

      <h2>Schema</h2>
      <pre className="code">{SCHEMA}</pre>

      <h2>Synthetic dataset — catalog</h2>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Variant</th><th>Product</th><th>Colour</th><th>Size</th><th>Price</th><th>Seed stock</th></tr></thead>
          <tbody>
            {VARIANTS.map((v) => (
              <tr key={v.id}>
                <td><code>{v.id}</code></td>
                <td>{variantLabel(v.id, "en")}<div className="small muted">{variantLabel(v.id, "bn")}</div></td>
                <td>{COLOR_LABEL[v.attrs.color]?.en ?? v.attrs.color}</td>
                <td>{v.attrs.size}</td>
                <td>{bdt(v.price)}</td>
                <td><span className={`chip ${v.seedStock === 0 ? "red" : v.seedStock === 1 ? "amber" : "green"}`}>{v.seedStock}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid-2" style={{ marginTop: 12 }}>
        <div className="card">
          <h3>Delivery fees</h3>
          <p>Inside Dhaka: {bdt(DELIVERY_FEE.inside)} · Outside Dhaka: {bdt(DELIVERY_FEE.outside)}</p>
        </div>
        <div className="card">
          <h3>Resellers (demo)</h3>
          <ul>{RESELLERS.map((r) => <li key={r.code}><code>{r.code}</code> — {r.name}, commission {Math.round(r.rate * 100)}%</li>)}</ul>
        </div>
      </div>

      <h2>Knowledge Base</h2>
      <div className="grid-2">
        {KB.map((k) => (
          <div className="card" key={k.id}>
            <div className="spread"><strong>{k.titleEn} · {k.titleBn}</strong><span className="chip amber">demo policy</span></div>
            <p className="small muted"><code>{k.id}</code></p>
            <p>{k.textEn}</p>
            <p lang="bn">{k.textBn}</p>
          </div>
        ))}
      </div>

      <h2>Delivery zones</h2>
      <div className="grid-2">
        {(["inside", "outside"] as const).map((z) => (
          <div className="card" key={z}>
            <h3>{z === "inside" ? "Inside Dhaka" : "Outside Dhaka"} ({bdt(DELIVERY_FEE[z])})</h3>
            <p className="small">{ZONE_AREAS[z].map((a) => a.join(" / ")).join(" · ")}</p>
          </div>
        ))}
      </div>

      <h2>Alias table</h2>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Kind</th><th>Canonical</th><th>Aliases (Bangla / Banglish / English)</th></tr></thead>
          <tbody>
            {PRODUCTS.map((p) => <tr key={p.id}><td>product</td><td><code>{p.id}</code></td><td>{p.aliases.join(", ")}</td></tr>)}
            {Object.entries(ALIASES.color).map(([k, v]) => <tr key={`c-${k}`}><td>colour</td><td><code>{k}</code></td><td>{v.join(", ")}</td></tr>)}
            {Object.entries(ALIASES.size).map(([k, v]) => <tr key={`s-${k}`}><td>size</td><td><code>{k}</code></td><td>{v.join(", ")}</td></tr>)}
            {Object.entries(ALIASES.quantity).map(([k, v]) => <tr key={`q-${k}`}><td>quantity</td><td><code>{k}</code></td><td>{v.join(", ")}</td></tr>)}
            <tr><td>purchase intent</td><td><code>purchase</code></td><td>{ALIASES.purchase.join(", ")}</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Memory layers</h2>
      <div className="grid-3">
        <div className="card">
          <h3>Conversation memory</h3>
          <ul className="small">
            <li>Last 6 turns used as context</li>
            <li>Selected SKU and discussed variants</li>
            <li>Delivery zone</li>
            <li>Current draft id and revision</li>
            <li>Scoped per conversation; never shared across chats</li>
          </ul>
        </div>
        <div className="card">
          <h3>Buyer memory (opt-in)</h3>
          <ul className="small">
            <li>Saved only after the buyer says yes</li>
            <li>Preferred size, zone, last order ref</li>
            <li>Retention 90 days (expiresAt)</li>
            <li>Never names, phone numbers or addresses</li>
          </ul>
        </div>
        <div className="card">
          <h3>Seller memory</h3>
          <ul className="small">
            <li>Shop policies (Knowledge Base)</li>
            <li>Form of address (apni / tumi)</li>
            <li>Automation settings</li>
          </ul>
        </div>
      </div>

      <h2>AI data flow</h2>
      <ol className="card" style={{ paddingLeft: 32 }}>
        <li>Buyer text arrives in the chat.</li>
        <li>Redaction: phone numbers, emails and links are masked.</li>
        <li>Input is limited to 400 characters.</li>
        <li>Only when an API key is configured server-side, the redacted text goes to the model provider (with <code>store: false</code> where the provider supports it). Otherwise the deterministic rules interpreter runs.</li>
        <li>The model returns a strict JSON interpretation (intent, items, zone, KB refs), never a final answer.</li>
        <li>A deterministic Validator checks it against catalog, stock and KB before any reply or draft is written.</li>
      </ol>

      <h2>Export, reset and delete</h2>
      <div className="card">
        <p>
          Data lives in this browser&apos;s IndexedDB only. On <a href="/admin">/admin</a> the seller can export the workspace as
          JSON or orders as CSV, reset to fixture data, or use <strong>Delete all</strong> to wipe the local database.
        </p>
      </div>

      <h2>Hosting region</h2>
      <div className="notice">
        No Bangladesh-region hosting or Bangladesh data-protection compliance is claimed. BD-region hosting and a
        self-hosted model are roadmap items.
      </div>
    </div>
  );
}
