import type { Metadata } from "next";
import ResetButton from "@/components/ResetButton";
import GuidedDemo from "@/components/evidence/GuidedDemo";
import StoryHead from "@/components/StoryHead";

export const metadata: Metadata = { title: "90-second demo — Inbox to Order" };

export default function PresentationPage() {
  return (
    <>
      <StoryHead kickerEn="Pitch · guided demo" kickerBn="পিচ · গাইডেড ডেমো" en="Watch one chat become one approved order." bn="একটি চ্যাট কীভাবে একটি অনুমোদিত অর্ডার হয়, দেখুন।"
        subEn="A fixed buyer scenario on the Messenger conversation, run through the real Orchestrator and Order Agent. Each step shows the expected outcome and the state actually observed in this browser's workspace."
        subBn="মেসেঞ্জার কথোপকথনে একটি নির্দিষ্ট ক্রেতার দৃশ্য, আসল অর্কেস্ট্রেটর ও অর্ডার এজেন্ট দিয়ে চালানো। প্রতিটি ধাপে প্রত্যাশিত ফল আর এই ব্রাউজারে আসলে কী হলো, দুটোই দেখায়।"
        links={[{ href: "/demo-user", en: "Buyer chat", bn: "ক্রেতার চ্যাট" }, { href: "/demo-admin", en: "Seller workbench", bn: "ওয়ার্কবেঞ্চ" }, { href: "/audit", en: "Audit log", bn: "অডিট লগ" }]}
        action={<ResetButton />} />
      <div className="container">
        <GuidedDemo />
      </div>
    </>
  );
}
