import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center bg-sky-50 px-4 py-20 sm:py-12">
      <Link
        href="/"
        className="absolute left-5 top-[max(1.25rem,env(safe-area-inset-top))] inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 sm:left-8 sm:top-8"
      >
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary-900">
          <span className="text-xs font-bold text-accent-400">OTA</span>
        </div>
        <div>
          <span className="block font-heading text-sm font-bold leading-tight text-primary-900">
            Sistem Donasi Yayasan
          </span>
          <span className="block text-[11px] text-neutral-600">
            Demo default: GN-OTA
          </span>
        </div>
      </Link>

      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-sky-200/80 bg-neutral-0 p-7 shadow-lg sm:p-10">
          <div className="mb-6 flex justify-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-sky-100 text-primary-900">
              <ShieldCheck className="size-7" aria-hidden />
            </div>
          </div>

          <h1 className="mb-2 text-center font-heading text-2xl font-bold text-primary-900">
            Masuk ke Sistem
          </h1>
          <p className="mb-6 text-center text-sm leading-relaxed text-pretty text-neutral-600">
            Platform fleksibel pengelolaan donasi, proposal program, dan catatan
            keuangan untuk yayasan.
          </p>

          <LoginForm />
        </div>
      </div>
    </main>
  );
}
