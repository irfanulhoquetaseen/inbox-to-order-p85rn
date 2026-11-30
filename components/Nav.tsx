"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROUTES } from "@/lib/routes";

export default function Nav() {
  const path = usePathname();
  return (
    <nav className="nav" aria-label="Main">
      <div className="nav-inner">
        <Link href="/" className="brand">Inbox to Order</Link>
        {ROUTES.filter((r) => r.href !== "/").map((r) => (
          <Link key={r.href} href={r.href} aria-current={path === r.href ? "page" : undefined}>{r.label}</Link>
        ))}
      </div>
    </nav>
  );
}
