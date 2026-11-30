"use client";
import { useWorkspace } from "./useWorkspace";
import ConfirmButton from "./ConfirmButton";

export default function ResetButton({ label }: { label?: string }) {
  const { reset, ws, lang } = useWorkspace();
  const en = lang === "en";
  return (
    <ConfirmButton disabled={!ws} onConfirm={reset}
      label={<>↺ {label ?? (en ? "Reset demo" : "ডেমো রিসেট")}</>}
      question={en ? "Reset the demo to the fixture data?" : "ডেমো কি শুরুর ডেটায় ফেরত নেবেন?"}
      confirmLabel={en ? "Yes, reset" : "হ্যাঁ, রিসেট করুন"} />
  );
}
