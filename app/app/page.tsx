import Link from "next/link";
import SellerWorkbench from "@/components/SellerWorkbench";
import PageHeader from "@/components/PageHeader";
export const metadata = { title: "App — Inbox to Order" };
export default function Page() {
  return (
    <div className="container">
      <PageHeader eyebrowEn="Demo" eyebrowBn="ডেমো" en="Inbox to Order app" bn="ইনবক্স টু অর্ডার অ্যাপ"
        subEn={<>The AI drafts orders from buyer chats. You review and approve them. Open the <Link href="/demo-user">buyer chat</Link> in another tab to see changes live, or <Link href="/presentation">run the 90-second demo</Link>.</>}
        subBn={<>AI ক্রেতার চ্যাট থেকে অর্ডার ড্রাফট করে; আপনি দেখে অনুমোদন দেন। লাইভ পরিবর্তন দেখতে অন্য ট্যাবে <Link href="/demo-user">ক্রেতার চ্যাট</Link> খুলুন, অথবা <Link href="/presentation">৯০ সেকেন্ডের ডেমো</Link> চালান।</>} />
      <SellerWorkbench />
    </div>
  );
}
