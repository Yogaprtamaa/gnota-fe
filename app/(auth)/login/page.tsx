import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = { title: "Masuk — GN-OTA" };

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-200 to-sky-300 p-4">
      {/* Logo */}
      <Link href="/" className="absolute top-8 left-8 inline-flex items-center gap-2">
        <div className="w-9 h-9 rounded-lg bg-gray-800 flex items-center justify-center">
          <span className="font-black text-white text-sm">G</span>
        </div>
        <span className="font-bold text-gray-800">GN-OTA</span>
      </Link>

      {/* Main Card */}
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-2xl p-8 sm:p-10">
          {/* Header Icon */}
          <div className="flex justify-center mb-8">
            <div className="w-14 h-14 bg-sky-50 rounded-2xl flex items-center justify-center">
              <svg
                className="w-7 h-7 text-gray-700"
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

          {/* Heading */}
          <h1 className="text-2xl font-bold text-center text-gray-800 mb-3">
            Masuk ke Sistem
          </h1>
          <p className="text-center text-gray-500 text-sm mb-8 leading-relaxed">
            Platform pengelolaan donasi dan proyek untuk yayasan. Akses dashboard dengan aman.
          </p>

          {/* Form */}
          <LoginForm />

         

          {/* Social Login */}
         
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="fixed top-0 right-0 w-96 h-96 bg-sky-300/20 rounded-full blur-3xl -z-10" />
      <div className="fixed bottom-0 left-0 w-96 h-96 bg-white/20 rounded-full blur-3xl -z-10" />
    </main>
  );
}
