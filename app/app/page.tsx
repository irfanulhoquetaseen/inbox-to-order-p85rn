import Link from "next/link";
import SellerWorkbench from "@/components/SellerWorkbench";
export const metadata = { title: "App — Inbox to Order" };
export default function Page() {
  return (
    <div className="container">
      <h1>Inbox to Order — app</h1>
      <p className="muted">The AI drafts orders from buyer chats. You review and approve them. Open the <Link href="/demo-user">buyer chat</Link> in another tab to see changes live, or <Link href="/presentation">run the 90-second demo</Link>.</p>
      <SellerWorkbench />
    </div>
  );
}
