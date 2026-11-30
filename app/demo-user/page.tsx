import BuyerChat from "@/components/BuyerChat";
export const metadata = { title: "Buyer chat — Inbox to Order" };
export default function Page() {
  return (
    <div className="container">
      <h1>Buyer chat · নকশা স্টুডিও</h1>
      <p className="muted small">Fictional shop. Messenger/WhatsApp tabs are simulated channels. Every reply carries a Live AI / Rules / Seller badge.</p>
      <BuyerChat />
    </div>
  );
}
