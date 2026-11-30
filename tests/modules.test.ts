import { test } from "node:test";
import assert from "node:assert/strict";
import { fixtureWorkspace, VARIANTS, DELIVERY_FEE, type Order } from "../lib/domain";
import { MemoryStore } from "../lib/store";
import { parsePaymentText, ingestPayment, markPaid, PAYMENT_SAMPLES } from "../lib/modules/payment";
import { commissionFor, parseResellerCode, resellerLedger } from "../lib/modules/reseller";
import { generatePosts, groundingCheck, publishPost } from "../lib/modules/content";
import { classifyComment, projectQueue, draftLiveClaim } from "../lib/modules/liveSale";
import { runAutomationTick, approveOutbox } from "../lib/modules/automations";
import { createCourierDraft, courierRows, toCsv } from "../lib/modules/courier";
import { buildInsights } from "../lib/modules/insights";

test("payment parse masks sender and TrxID", () => {
  const p = parsePaymentText(PAYMENT_SAMPLES[0].text);
  assert.equal(p.provider, "bKash");
  assert.equal(p.amount, 1700);
  assert.equal(p.trxMasked, "BK7X••••1A");
  assert.equal(p.senderMasked, "017•••••678");
  const json = JSON.stringify(p);
  assert.ok(!json.includes("01712345678"));
  assert.ok(!json.includes("BK7X9Q2M1A"));
  const n = parsePaymentText(PAYMENT_SAMPLES[1].text);
  assert.equal(n.provider, "Nagad");
  assert.equal(n.amount, 910);
});

test("payment matches unpaid order by amount, seller marks paid, audit is safe", async () => {
  const store = new MemoryStore();
  const { result } = await store.transact((ws) => ingestPayment(ws, PAYMENT_SAMPLES[1].text));
  assert.deepEqual(result.candidates, ["NS-SMPL02"]);
  assert.equal(result.record.status, "possible_match");
  let ws = await store.load();
  const o = ws.orders.find((x) => x.ref === "NS-SMPL02")!;
  assert.equal(o.payment, "possible_match");
  assert.equal(o.paymentMatch?.amount, 910);
  await store.transact((w) => markPaid(w, "NS-SMPL02", result.record.id));
  ws = await store.load();
  assert.equal(ws.orders.find((x) => x.ref === "NS-SMPL02")!.payment, "paid");
  const ev = ws.audit.find((a) => a.type === "payment_marked_paid" && a.ref === "NS-SMPL02" && !a.sample)!;
  assert.equal(ev.agent, "Payment Agent"); assert.equal(ev.role, "seller");
  const all = JSON.stringify(ws.audit) + JSON.stringify(ws.payments);
  assert.ok(!all.includes("01898765432") && !all.includes("7NG4K2P9XZ"));
  // unmatched amount
  const r2 = await store.transact((w) => ingestPayment(w, PAYMENT_SAMPLES[2].text));
  assert.equal(r2.result.record.status, "unmatched");
});

test("reseller commission and code parsing", () => {
  assert.equal(commissionFor("RS-RUMA", 1580), 158);
  assert.equal(parseResellerCode("code rs-ruma please"), "RS-RUMA");
  assert.equal(parseResellerCode("RS-NOBODY"), undefined);
  const { totals } = resellerLedger(fixtureWorkspace("t"));
  assert.equal(totals.find((t) => t.code === "RS-RUMA")!.commission, 114);
});

test("content is grounded: catalog prices only, no out-of-stock variant, banned phrases detected", () => {
  const ws = fixtureWorkspace("t");
  const posts = generatePosts(ws, "KURTI");
  const allowed = new Set([...VARIANTS.map((v) => v.price), ...Object.values(DELIVERY_FEE)]);
  for (const text of Object.values(posts)) {
    assert.deepEqual(groundingCheck(text, ws), [], text);
    for (const m of text.matchAll(/BDT ([\d,]+)/g)) assert.ok(allowed.has(Number(m[1].replace(/,/g, ""))));
    assert.ok(!text.includes("Black L") && !text.includes("কালো L"), "BLACK-L is out of stock");
  }
  assert.ok(posts.fb_bn.includes("স্টকে ১টি"));
  assert.ok(groundingCheck("Best quality guaranteed! 100% original", ws).some((v) => v.kind === "banned_phrase"));
  assert.ok(groundingCheck("Linen Kurti BDT 650 only", ws).some((v) => v.kind === "price"));
  assert.ok(groundingCheck("Linen Kurti — Black L available", ws).some((v) => v.kind === "out_of_stock"));
  assert.throws(() => publishPost(ws, "KURTI", "fb_en", "limited time BDT 500"));
  publishPost(ws, "KURTI", "fb_en", posts.fb_en);
  assert.equal(ws.posts.length, 1);
  assert.ok(ws.audit.some((a) => a.type === "content_published_simulated" && a.agent === "Content Agent"));
});

test("live sale: parsing and claims beyond stock go to waitlist without reserving stock", () => {
  assert.deepEqual(classifyComment("BLACK M 1ta").variantId, "BLACK-M");
  assert.equal(classifyComment("NAVY L ২টা").qty, 2);
  assert.equal(classifyComment("kalo M ekta").variantId, "BLACK-M");
  assert.deepEqual([classifyComment("tote 2ta").variantId, classifyComment("tote 2ta").qty], ["NATURAL-ONE", 2]);
  assert.equal(classifyComment("price?").kind, "question");
  assert.equal(classifyComment("dm").kind, "other");
  const ws = fixtureWorkspace("t");
  const rows = projectQueue([
    { id: "1", text: "BLACK M 1ta", at: "" }, { id: "2", text: "kalo M ekta", at: "" }, { id: "3", text: "NAVY L ২টা", at: "" },
  ], ws.stock);
  assert.deepEqual(rows.map((r) => r.allocation), ["draft_claim", "waitlist", "draft_claim"]);
  const before = JSON.stringify(ws.stock);
  draftLiveClaim(ws, "BLACK-M", 1);
  assert.equal(JSON.stringify(ws.stock), before);
  assert.ok(ws.audit.some((a) => a.type === "live_claim_drafted" && a.agent === "Live Sale Agent"));
});

test("automations create drafts, never sends; approval is seller action", () => {
  const ws = fixtureWorkspace("t");
  const now = new Date(Date.UTC(2026, 10, 30, 12));
  const ids = runAutomationTick(ws, now);
  assert.ok(ids.length > 0);
  assert.ok(ws.outbox.every((o) => o.status === "draft"));
  assert.ok(ws.outbox.some((o) => o.kind === "low_stock_alert" && o.ref === "BLACK-M"));
  assert.ok(ws.outbox.some((o) => o.kind === "payment_reminder_draft" && o.ref === "NS-SMPL02"));
  assert.equal(runAutomationTick(ws, now).length, 0, "deduped within same day");
  ws.settings.automations.lowStock = false;
  const ws2 = fixtureWorkspace("t2"); ws2.settings.automations = { lowStock: false, followUp: false, unpaidReminder: false, autoCourier: false };
  assert.equal(runAutomationTick(ws2, now).length, 0);
  const item = approveOutbox(ws, ids[0]);
  assert.equal(item.status, "sent");
  assert.ok(ws.audit.some((a) => a.type === "outbox_sent_simulated" && a.role === "seller"));
});

test("courier drafts and CSV; insights numbers", () => {
  const ws = fixtureWorkspace("t");
  const row = createCourierDraft(ws, "NS-SMPL02");
  assert.equal(row.cod, 910); assert.equal(row.weightKg, 0.3);
  assert.throws(() => createCourierDraft(ws, "NS-SMPL02"));
  const csv = toCsv(courierRows(ws));
  assert.ok(csv.startsWith("ref,zone,cod_bdt,items,weight_kg,fulfillment"));
  const paid = courierRows(ws).find((r) => r.ref === "NS-SMPL04")!;
  assert.equal(paid.cod, 0); assert.equal(paid.weightKg, 0.5);
  const ins = buildInsights(ws);
  assert.equal(ins.salesTotal, ws.orders.reduce((s: number, o: Order) => s + o.total, 0));
  assert.equal(ins.unpaidOrders, 2);
  assert.ok(ins.lowStock.some((l) => l.variantId === "BLACK-L" && l.stock === 0));
  assert.ok(ins.suggestions.some((s) => s.includes("Restock")));
});
