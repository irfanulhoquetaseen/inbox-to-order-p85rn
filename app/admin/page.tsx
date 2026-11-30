import PageHeader from "@/components/PageHeader";
import AdminPanel from "@/components/AdminPanel";
export const metadata = { title: "Admin — Inbox to Order" };
export default function Page() {
  return (
    <div className="container">
      <PageHeader eyebrowEn="Demo" eyebrowBn="ডেমো" en="Admin" bn="অ্যাডমিন" subEn="Orders, stock, insights brief, automations, active AI and persistence mode, export, reset and delete." subBn="অর্ডার, স্টক, ইনসাইট, অটোমেশন, AI ও স্টোরেজ মোড, এক্সপোর্ট, রিসেট ও ডিলিট।" />
      <AdminPanel />
    </div>
  );
}
