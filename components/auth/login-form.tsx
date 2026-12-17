"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/layout/auth-context";
import { useOrg } from "@/components/layout/org-context";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { Role } from "@/types/domain";

type FormErrors = {
  email?: string;
  password?: string;
};

const ROLE_BY_PREFIX: Record<string, { role: Role; name: string }> = {
  admin: { role: "administrator", name: "Administrator" },
  pengurus: { role: "pengurus", name: "Pengurus" },
  pelaksana: { role: "pelaksana", name: "Tim Pelaksana" },
};

function resolveDemoAccount(
  email: string,
  domainEmail: string,
): { role: Role; name: string } | undefined {
  const normalized = email.trim().toLowerCase();
  const [prefix, domain] = normalized.split("@");
  if (!prefix || !domain) return undefined;
  const allowedDomains = new Set([
    "gnota.or.id",
    "yayasan.or.id",
    domainEmail.toLowerCase(),
  ]);
  if (!allowedDomains.has(domain)) return undefined;
  return ROLE_BY_PREFIX[prefix];
}

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const { login } = useAuth();
  const { org } = useOrg();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};
    const account = resolveDemoAccount(email, org.domainEmail);

    if (!email.trim()) {
      nextErrors.email = "Email harus diisi";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Format email tidak valid";
    } else if (!account) {
      nextErrors.email = "Email tidak ditemukan";
    }

    if (!password.trim()) {
      nextErrors.password = "Kata sandi harus diisi";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !account) return;

    if (password !== "password") {
      setErrors({ password: "Kata sandi salah" });
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      login(email.trim().toLowerCase(), account.role);
      toast(`Selamat datang, ${account.name}!`, "success");
      router.push("/dashboard");
    }, 450);
  };

  const quickFill = (prefix: keyof typeof ROLE_BY_PREFIX) => {
    setEmail(`${prefix}@${org.domainEmail}`);
    setPassword("password");
    setErrors({});
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <input
          type="email"
          autoComplete="email"
          placeholder={`admin@${org.domainEmail}`}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={`flex w-full items-center rounded-lg border px-4 py-3 transition-all focus:outline-none ${
            errors.email
              ? "border-danger bg-danger/5 focus:border-danger"
              : "border-neutral-100 bg-neutral-50 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
          }`}
        />
        {errors.email ? (
          <p className="mt-1.5 text-xs text-danger">{errors.email}</p>
        ) : null}
      </div>

      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          placeholder="Kata sandi"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={`w-full rounded-lg border px-4 py-3 transition-all focus:outline-none ${
            errors.password
              ? "border-danger bg-danger/5 focus:border-danger"
              : "border-neutral-100 bg-neutral-50 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
          }`}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-primary-900"
        >
          {showPassword ? (
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          ) : (
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
            </svg>
          )}
        </button>
        {errors.password ? (
          <p className="mt-1.5 text-xs text-danger">{errors.password}</p>
        ) : null}
      </div>

      <Button
        type="submit"
        loading={submitting}
        className="h-11 w-full rounded-xl bg-primary-900 font-semibold text-neutral-0 transition-all hover:bg-primary-700"
      >
        {submitting ? "Sedang masuk..." : "Masuk"}
      </Button>

      <div className="border-t border-neutral-100 pt-4">
        <p className="mb-2 text-xs font-medium text-neutral-600">
          Akun demo cepat (3 role, sandi: <code className="rounded bg-neutral-50 px-1.5 py-0.5 font-mono">password</code>):
        </p>
        <div className="grid grid-cols-3 gap-2">
          {(["admin", "pengurus", "pelaksana"] as const).map((prefix) => (
            <button
              key={prefix}
              type="button"
              onClick={() => quickFill(prefix)}
              className="rounded-xl border border-neutral-100 bg-neutral-50 px-2.5 py-2 text-left transition-colors hover:border-primary-500 hover:bg-primary-50"
            >
              <p className="text-xs font-semibold text-primary-900">
                {ROLE_BY_PREFIX[prefix].name}
              </p>
              <p className="truncate text-[11px] text-neutral-600">
                {prefix}@
              </p>
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
