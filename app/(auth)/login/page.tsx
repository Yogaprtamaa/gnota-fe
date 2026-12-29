import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { LoginSkyBackdrop } from "@/components/auth/login-sky-backdrop";

export const metadata: Metadata = {
  title: "Masuk · Sistem Donasi Yayasan",
  description:
    "Portal autentikasi internal untuk pengelolaan donasi, proposal program, dan catatan keuangan yayasan.",
};

export default function LoginPage() {
  return (
    <div className="relative isolate flex min-h-dvh w-full flex-col overflow-x-clip">
      {/* Sesuaikan ekstensi (.jpg / .webp / .png) dengan file di public/images/ */}
      <LoginSkyBackdrop cloudImageSrc="/images/login-clouds.jpg" />
      <LoginForm />
    </div>
  );
}