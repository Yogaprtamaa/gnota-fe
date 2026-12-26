import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata = { title: "Lupa password" };

export default function LupaPasswordPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-neutral-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary-700 text-xs font-bold tracking-wide text-accent-400">
            OTA
          </span>
          <div>
            <p className="font-heading text-lg font-semibold leading-tight text-primary-900">
              Sistem Donasi Yayasan
            </p>
            <p className="text-xs text-neutral-600">Portal Pengelolaan Internal</p>
          </div>
        </div>
        <h1 className="text-2xl font-semibold text-primary-900">
          Lupa password
        </h1>
        <p className="mb-6 mt-1 text-sm text-pretty text-neutral-800">
          Masukkan email akun untuk menerima instruksi reset.
        </p>
        <ForgotPasswordForm />
        <p className="mt-4 text-center text-xs text-neutral-600">
          <Link href="/login" className="hover:text-primary-700">
            Masuk ke sistem
          </Link>
        </p>
      </div>
    </main>
  );
}
