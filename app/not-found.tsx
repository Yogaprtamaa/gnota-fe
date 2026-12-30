import Link from "next/link";
import { Home, LayoutDashboard } from "lucide-react";
import { RetroTvError } from "@/components/ui/retro-tv-error";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-neutral-50 px-4 py-12 text-center">
      <RetroTvError errorCode="404" errorMessage="TIDAK DITEMUKAN" />

      <div className="relative z-10 mt-2 max-w-md space-y-3">
        <h1 className="font-heading text-2xl font-semibold text-primary-900 sm:text-3xl">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-sm text-neutral-600 text-pretty">
          Tautan yang Anda buka mungkin sudah dipindahkan, dihapus, atau alamat
          URL kurang tepat.
        </p>
        <div className="flex flex-col justify-center gap-2.5 pt-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-primary-500 px-5 text-sm font-medium text-neutral-0 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Kembali ke Beranda
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-neutral-100 bg-neutral-0 px-5 text-sm font-medium text-primary-900 transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            Ke Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
