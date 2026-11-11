"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/layout/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import type { Role } from "@/types/domain";

type FormErrors = {
  email?: string;
  password?: string;
};

const DEMO_ACCOUNTS: Record<string, { role: Role; name: string }> = {
  "admin@gnota.or.id": { role: "administrator", name: "Administrator" },
  "keuangan@gnota.or.id": { role: "keuangan", name: "Keuangan" },
  "pengurus@gnota.or.id": { role: "pengurus", name: "Pengurus" },
  "pelaksana@gnota.or.id": { role: "pelaksana", name: "Pelaksana" },
  "auditor@gnota.or.id": { role: "auditor", name: "Auditor" },
};

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};

    if (!email.trim()) {
      nextErrors.email = "Email harus diisi";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Format email tidak valid";
    }

    if (!password.trim()) {
      nextErrors.password = "Kata sandi harus diisi";
    }

    if (!DEMO_ACCOUNTS[email]) {
      nextErrors.email = "Email tidak ditemukan";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (password !== "password") {
      setErrors({ password: "Kata sandi salah" });
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      const account = DEMO_ACCOUNTS[email];
      login(email, account.role);
      toast(`Selamat datang, ${account.name}!`, "success");
      router.push("/dashboard");
    }, 600);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <input
          type="email"
          autoComplete="email"
          placeholder="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={`w-full px-4 py-3 rounded-lg border transition-all focus:outline-none flex items-center ${
            errors.email
              ? "border-red-300 bg-red-50 focus:border-red-400"
              : "border-gray-200 bg-gray-50 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
          }`}
        />
        {errors.email && <p className="text-xs text-red-600 mt-1.5">{errors.email}</p>}
      </div>

      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          placeholder="Kata sandi"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={`w-full px-4 py-3 rounded-lg border transition-all focus:outline-none ${
            errors.password
              ? "border-red-300 bg-red-50 focus:border-red-400"
              : "border-gray-200 bg-gray-50 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
          }`}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          {showPassword ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
            </svg>
          )}
        </button>
        {errors.password && <p className="text-xs text-red-600 mt-1.5">{errors.password}</p>}
      </div>


      <Button
        type="submit"
        loading={submitting}
        className="w-full h-11 bg-gray-800 hover:bg-gray-900 text-white font-semibold rounded-xl transition-all"
      >
        {submitting ? "Sedang masuk..." : "Masuk"}
      </Button>
    </form>
  );
}
