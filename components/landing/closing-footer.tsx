"use client";

import dynamic from "next/dynamic";
import "@/src/sections/closing-call-to-action-and/style.css";

const ClosingCallToActionAnd = dynamic(
  () => import("@/src/sections/closing-call-to-action-and/App.jsx"),
  { ssr: false },
);

export function ClosingFooter() {
  return (
    <div className="closing-call-to-action-and-root">
      <ClosingCallToActionAnd />
    </div>
  );
}
