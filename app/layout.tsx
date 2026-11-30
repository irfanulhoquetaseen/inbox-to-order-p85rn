import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import { WorkspaceProvider } from "@/components/useWorkspace";

export const metadata: Metadata = {
  title: "Inbox to Order — AI co-pilot for home-based social sellers",
  description: "Turns Messenger/WhatsApp conversations into verified, seller-approved orders. Demo with fictional shop data.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600;700&display=swap" />
      </head>
      <body>
        <WorkspaceProvider>
          <Nav />
          <main>{children}</main>
          <footer className="container small muted">Demo with fictional data (Naksha Studio). AI assistant replies are labelled Live AI / Rules / Seller. Every order needs seller approval.</footer>
        </WorkspaceProvider>
      </body>
    </html>
  );
}
