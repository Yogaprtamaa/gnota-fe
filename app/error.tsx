"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AppError]", error);
  }, [error]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-neutral-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-neutral-100 bg-neutral-0 p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-heading text-xl font-semibold text-primary-900">
          Terjadi Kendala Sementara
        </h1>
        <p className="mt-2 text-sm text-neutral-600 text-pretty">
          Halaman mengalami gangguan tak terduga. Anda dapat mencoba memuat
          ulang bagian ini atau kembali ke beranda.
        </p>
        {error.digest ? (
          <p className="mt-3 font-mono text-xs text-neutral-500">
            Kode referensi: {error.digest}
          </p>
        ) : null}
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-primary-500 px-5 text-sm font-medium text-neutral-0 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Coba Lagi
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-neutral-100 bg-neutral-0 px-5 text-sm font-medium text-primary-900 transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
