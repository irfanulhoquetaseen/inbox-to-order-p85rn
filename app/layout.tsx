import type { Metadata, Viewport } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import { WorkspaceProvider } from "@/components/useWorkspace";
import { SiteFooter, SkipLink } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Inbox to Order — chats to seller-approved orders",
  description: "Turns Messenger/WhatsApp conversations into verified, seller-approved orders. Demo with fictional shop data.",
};
export const viewport: Viewport = { themeColor: "#f6f3ec", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap" />
      </head>
      <body>
        <WorkspaceProvider>
          <SkipLink />
          <Nav />
          <main id="main">{children}</main>
          <SiteFooter />
        </WorkspaceProvider>
      </body>
    </html>
  );
}
