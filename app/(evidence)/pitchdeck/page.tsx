import type { Metadata } from "next";
import PitchDeck from "@/components/evidence/PitchDeck";

export const metadata: Metadata = { title: "Pitch deck — Inbox to Order" };

export default function PitchDeckPage() {
  return <PitchDeck />;
}
