"use client";
import { useEffect } from "react";
import { useWorkspace } from "./useWorkspace";

/** Skip link in the selected language; also keeps <html lang> in step with the toggle. */
export function SkipLink() {
  const { lang } = useWorkspace();
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  return <a href="#main" className="skip">{lang === "en" ? "Skip to content" : "মূল অংশে যান"}</a>;
}

export function SiteFooter() {
  const { lang } = useWorkspace();
  return (
    <footer className="site-footer"><div className="container small muted" style={{ paddingTop: 20, paddingBottom: 32 }}>
      {lang === "en"
        ? "Demo with fictional data (Naksha Studio). AI assistant replies are labelled Live AI / Rules / Seller. Every order needs seller approval."
        : "কাল্পনিক ডেটা দিয়ে ডেমো (নকশা স্টুডিও)। AI সহকারীর উত্তরে Live AI / রুলস / বিক্রেতা লেবেল থাকে। প্রতিটি অর্ডারে বিক্রেতার অনুমোদন লাগে।"}
    </div></footer>
  );
}
