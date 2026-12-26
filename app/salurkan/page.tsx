import { Suspense } from "react";
import { SalurkanView } from "@/components/landing/salurkan-view";

export const metadata = {
  title: "Salurkan Donasi",
  description:
    "Formulir donasi publik untuk program pendidikan, kesehatan, dan kemanusiaan yang transparan dan terukur.",
};

export default function SalurkanPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-neutral-50 text-sm text-neutral-600">
          Memuat formulir donasi…
        </div>
      }
    >
      <SalurkanView />
    </Suspense>
  );
}
