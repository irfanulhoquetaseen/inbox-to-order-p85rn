import type { Metadata } from "next";
import ResetButton from "@/components/ResetButton";
import PageHeader from "@/components/PageHeader";
import StudioCards from "@/components/StudioCards";

export const metadata: Metadata = { title: "Seller Studio — Inbox to Order" };

export default function StudioIndex() {
  return (
    <div className="container">
      <PageHeader eyebrowEn="Studio · নকশা স্টুডিও" eyebrowBn="স্টুডিও · নকশা স্টুডিও" en="Seller Studio" bn="সেলার স্টুডিও" actions={<ResetButton />}
        subEn="These agents run on deterministic rules (labelled “Rules”). Anything with consequences waits for your approval and writes an audit event."
        subBn="এই এজেন্টগুলো নির্দিষ্ট নিয়মে চলে (“Rules” লেবেল)। যেকোনো গুরুত্বপূর্ণ কাজ আপনার অনুমোদনের অপেক্ষায় থাকে এবং অডিটে লেখা হয়।" />
      <StudioCards />
    </div>
  );
}
