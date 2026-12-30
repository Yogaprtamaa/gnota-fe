"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[GlobalError]", error);
  }, [error]);

  return (
    <html lang="id">
      <body className="flex min-h-dvh items-center justify-center bg-neutral-50 px-4 py-12 text-neutral-900 antialiased">
        <div className="w-full max-w-md rounded-2xl border border-neutral-100 bg-neutral-0 p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-semibold text-primary-900">
            Sistem Mengalami Gangguan
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            Terjadi kesalahan pada tingkat aplikasi. Silakan muat ulang halaman
            untuk memulihkan sesi Anda.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-primary-500 px-5 text-sm font-medium text-neutral-0 transition-colors hover:bg-primary-700"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Muat Ulang Aplikasi
          </button>
        </div>
      </body>
    </html>
  );
}
