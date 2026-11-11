import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <main className="grid min-h-full flex-1 lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-primary-700 p-10 text-white lg:flex">
        <div className="flex items-center gap-3">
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

        <div className="max-w-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-400">
            Pengelolaan donasi dan proyek
          </p>
          <h1 className="mt-4 font-heading text-3xl font-semibold leading-tight">
            Satu tempat untuk donatur, donasi, dan proyek yayasan.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-sky-100">
            Pencatatan donasi, klasifikasi dana, dan pemantauan proyek dengan
            peran yang terpisah.
          </p>
        </div>

        <p className="text-xs text-sky-200">
          Demo internal — seluruh data fiktif.
        </p>
      </section>

      <section className="flex flex-1 items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex size-9 items-center justify-center rounded bg-accent-400 text-xs font-bold tracking-wide text-primary-900">
              OTA
            </span>
            <div>
              <p className="font-heading text-base font-semibold leading-tight text-primary-900">
                GN-OTA
              </p>
              <p className="text-xs text-neutral-600">Sistem Internal</p>
            </div>
          </div>

          <h1 className="text-2xl font-semibold">Masuk</h1>
          <p className="mt-1 text-sm text-neutral-800">
            Gunakan akun internal yang diberikan Administrator.
          </p>

          <div className="mt-6">
            <LoginForm />
          </div>

          <p className="mt-6 text-center text-xs text-neutral-600">
            <Link href="/dashboard" className="hover:text-primary-700">
              Lanjut sebagai tamu demo
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
