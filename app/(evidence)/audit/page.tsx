import type { Metadata } from "next";
import ResetButton from "@/components/ResetButton";
import PageHeader from "@/components/PageHeader";
import AuditTable from "@/components/evidence/AuditTable";

export const metadata: Metadata = { title: "Audit log — Inbox to Order" };

export default function AuditPage() {
  return (
    <div className="container">
      <PageHeader eyebrowEn="Governance" eyebrowBn="গভর্ন্যান্স" en="Audit log" bn="অডিট লগ" actions={<ResetButton />}
        subEn={<>Every agent and seller action is recorded with only safe before/after fields (no message text, phone numbers, tokens or addresses). Newest first. Events marked <span className="chip blue">Sample history</span> are fixture history and never changed live stock. Data lives in this browser&apos;s IndexedDB.</>}
        subBn={<>প্রতিটি এজেন্ট ও বিক্রেতার কাজ শুধু নিরাপদ আগে/পরের তথ্যসহ রেকর্ড হয় (মেসেজের লেখা, ফোন নম্বর, টোকেন বা ঠিকানা নয়)। নতুনগুলো আগে। <span className="chip blue">Sample history</span> চিহ্নিত ইভেন্টগুলো নমুনা ইতিহাস; লাইভ স্টক বদলায়নি। ডেটা এই ব্রাউজারের IndexedDB-তে থাকে।</>} />
      <AuditTable />
    </div>
  );
}
