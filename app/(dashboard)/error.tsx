"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, LayoutDashboard, RotateCcw } from "lucide-react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[DashboardError]", error);
  }, [error]);

  return (
    <div className="flex min-h-[60dvh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-neutral-100 bg-neutral-0 p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="font-heading text-lg font-semibold text-primary-900">
          Gagal Memuat Halaman Dashboard
        </h2>
        <p className="mt-2 text-sm text-neutral-600 text-pretty">
          Terjadi kendala saat menampilkan data modul ini. Data sesi Anda tetap
          aman — coba muat ulang atau kembali ke ringkasan dashboard.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-primary-500 px-4 text-sm font-medium text-neutral-0 transition-colors hover:bg-primary-700"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Coba Lagi
          </button>
          <Link
            href="/dashboard"
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-neutral-100 bg-neutral-0 px-4 text-sm font-medium text-primary-900 transition-colors hover:bg-neutral-50"
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            Ke Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
