import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <main className="grid min-h-full flex-1 lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-gradient-to-br from-primary-900 to-primary-700 p-10 text-white relative lg:flex overflow-hidden">
        {/* Gradient accent circles */}
        <div className="pointer-events-none absolute -right-32 -top-32 size-72 rounded-full bg-primary-700/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 size-96 rounded-full bg-accent-400/10 blur-3xl" />
        
        <div className="relative z-10 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded bg-accent-400 text-xs font-bold tracking-wide text-primary-900">
            OTA
          </span>
          <div>
            <p className="font-heading text-lg font-semibold leading-tight">
              GN-OTA
            </p>
            <p className="text-xs text-sky-200">Sistem Internal Donasi</p>
          </div>
        </div>

        <div className="relative z-10 max-w-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-300">
            Pengelolaan donasi dan proyek
          </p>
          <h1 className="mt-5 font-heading text-4xl font-bold leading-tight">
            Satu tempat untuk donatur, donasi, dan proyek yayasan.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-sky-100">
            Pencatatan donasi, klasifikasi dana, dan pemantauan proyek dengan peran yang terpisah.
          </p>
        </div>

        <p className="relative z-10 text-xs text-sky-300">
          Demo internal — seluruh data fiktif.
        </p>
      </section>

      <section className="flex flex-1 flex-col items-center justify-center bg-neutral-50 px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex size-10 items-center justify-center rounded-lg bg-primary-700 text-xs font-bold tracking-wide text-accent-400">
              OTA
            </span>
            <div>
              <p className="font-heading text-base font-bold leading-tight text-primary-900">
                GN-OTA
              </p>
              <p className="text-xs text-neutral-600">Sistem Internal Donasi</p>
            </div>
          </div>

          <div className="mb-8">
            <h1 className="font-heading text-3xl font-bold text-primary-900">
              Masuk
            </h1>
            <p className="mt-2 text-sm text-neutral-700">
              Masuk dengan akun internal yang diberikan Administrator.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm border border-neutral-100">
            <LoginForm />
          </div>

          <div className="mt-8 text-center">
            <p className="text-xs text-neutral-600">
              Atau{" "}
              <Link href="/dashboard" className="font-medium text-primary-600 hover:text-primary-700">
                lanjut sebagai tamu demo
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
