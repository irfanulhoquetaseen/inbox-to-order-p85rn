import PageHeader from "@/components/PageHeader";
import SellerWorkbench from "@/components/SellerWorkbench";
export const metadata = { title: "Seller workbench — Inbox to Order" };
export default function Page() {
  return (
    <div className="container">
      <PageHeader eyebrowEn="Demo" eyebrowBn="ডেমো" en="Seller workbench" bn="বিক্রেতার ওয়ার্কবেঞ্চ" subEn="Inbox → conversation → draft. The AI never confirms orders; you approve. Approval re-checks stock, revision and delivery rate in one transaction." subBn="ইনবক্স → কথোপকথন → ড্রাফট। AI কখনো নিজে অর্ডার কনফার্ম করে না; আপনি অনুমোদন দেন। অনুমোদনের সময় স্টক, রিভিশন ও ডেলিভারি চার্জ একসাথে আবার যাচাই হয়।" />
      <SellerWorkbench />
    </div>
  );
}
