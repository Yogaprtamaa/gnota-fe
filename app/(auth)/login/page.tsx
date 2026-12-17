import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-100 to-sky-200 p-4">
      <Link
        href="/"
        className="absolute left-6 top-6 inline-flex items-center gap-2.5 sm:left-8 sm:top-8"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-900">
          <span className="text-xs font-bold tracking-wide text-accent-400">
            OTA
          </span>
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
        <div className="rounded-3xl bg-neutral-0 p-8 shadow-2xl sm:p-10">
          <div className="mb-6 flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100">
              <svg
                className="h-7 w-7 text-primary-900"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
          </div>

          <h1 className="mb-2 text-center font-heading text-2xl font-bold text-primary-900">
            Masuk ke Sistem
          </h1>
          <p className="mb-6 text-center text-sm leading-relaxed text-neutral-600">
            Platform fleksibel pengelolaan donasi, proposal program, dan catatan
            keuangan untuk yayasan.
          </p>

          <LoginForm />
        </div>
      </div>

      <div className="fixed right-0 top-0 -z-10 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="fixed bottom-0 left-0 -z-10 h-96 w-96 rounded-full bg-neutral-0/40 blur-3xl" />
    </main>
  );
}
