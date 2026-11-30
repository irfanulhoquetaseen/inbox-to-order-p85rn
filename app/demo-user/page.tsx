import PageHeader from "@/components/PageHeader";
import BuyerChat from "@/components/BuyerChat";
export const metadata = { title: "Buyer chat — Inbox to Order" };
export default function Page() {
  return (
    <div className="container">
      <PageHeader eyebrowEn="Demo · নকশা স্টুডিও" eyebrowBn="ডেমো · নকশা স্টুডিও" en="Buyer chat" bn="ক্রেতার চ্যাট" subEn="Fictional shop. Messenger and WhatsApp tabs are simulated channels. Every reply carries a Live AI, Rules or Seller badge." subBn="কাল্পনিক দোকান। মেসেঞ্জার ও হোয়াটসঅ্যাপ ট্যাব সিমুলেটেড। প্রতিটি উত্তরে Live AI, Rules বা Seller ব্যাজ থাকে।" />
      <BuyerChat />
    </div>
  );
}
