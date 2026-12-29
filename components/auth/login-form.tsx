"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, LogIn, Mail } from "lucide-react";
import { useAuth } from "@/components/layout/auth-context";
import { useOrg } from "@/components/layout/org-context";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { Role } from "@/types/domain";

type FormErrors = {
  email?: string;
  password?: string;
};

interface DemoAccount {
  readonly prefix: "admin" | "pengurus" | "pelaksana";
  readonly role: Role;
  readonly label: string;
}

const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  { prefix: "admin", role: "administrator", label: "Administrator" },
  { prefix: "pengurus", role: "pengurus", label: "Pengurus" },
  { prefix: "pelaksana", role: "pelaksana", label: "Tim Pelaksana" },
] as const;

const ALLOWED_STATIC_DOMAINS = ["gnota.or.id", "yayasan.or.id"] as const;
const DEMO_PASSWORD = "password";
const DEMO_SUBMIT_DELAY_MS = 450;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SHOW_DEMO_ACCOUNTS = process.env.NEXT_PUBLIC_ENABLE_DEMO !== "false";

function resolveDemoAccount(
  rawEmail: string,
  domainEmail: string,
): DemoAccount | undefined {
  const normalized = rawEmail.trim().toLowerCase();
  const parts = normalized.split("@");
  if (parts.length !== 2) return undefined;

  const [prefix, domain] = parts;
  if (!prefix || !domain) return undefined;

  const allowedDomains = new Set<string>([
    ...ALLOWED_STATIC_DOMAINS,
    domainEmail.trim().toLowerCase(),
  ]);
  if (!allowedDomains.has(domain)) return undefined;

  return DEMO_ACCOUNTS.find((account) => account.prefix === prefix);
}

function getEmailError(
  rawEmail: string,
  domainEmail: string,
): string | undefined {
  const trimmed = rawEmail.trim();
  if (!trimmed) return "Email harus diisi";
  if (!EMAIL_PATTERN.test(trimmed)) return "Format email tidak valid";
  if (!resolveDemoAccount(trimmed, domainEmail)) return "Email tidak ditemukan";
  return undefined;
}

function getPasswordError(password: string): string | undefined {
  // Saat integrasi backend nyata, ubah menjadi `!password` agar passphrase berspasi tetap valid.
  if (!password.trim()) return "Kata sandi harus diisi";
  return undefined;
}

function getInputClassName(hasError: boolean, extraPaddingClass: string): string {
  return cn(
    "min-h-11 w-full rounded-xl border py-2.5 pl-10 text-base text-neutral-800 placeholder:text-neutral-600 transition-colors sm:text-sm",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-1",
    "disabled:cursor-not-allowed disabled:opacity-60",
    extraPaddingClass,
    hasError
      ? "border-danger bg-danger/5 focus-visible:border-danger"
      : "border-neutral-100 bg-neutral-50/90 hover:border-sky-200 focus-visible:border-primary-500 focus-visible:bg-neutral-0",
  );
}

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const { login } = useAuth();
  const { org } = useOrg();

  const headingId = useId();
  const emailId = useId();
  const emailErrorId = useId();
  const passwordId = useId();
  const passwordErrorId = useId();
  const demoGroupLabelId = useId();

  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Bersihkan timer jika komponen di-unmount sebelum redirect selesai (cegah memory leak & hijack navigasi).
  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const matchedEmailAccount = resolveDemoAccount(email, org.domainEmail);

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (errors.email) {
      setErrors((prev) => ({ ...prev, email: undefined }));
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (errors.password) {
      setErrors((prev) => ({ ...prev, password: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedEmail = email.trim().toLowerCase();
    const emailError = getEmailError(trimmedEmail, org.domainEmail);
    const passwordError = getPasswordError(password);

    if (emailError || passwordError) {
      setErrors({ email: emailError, password: passwordError });
      if (emailError) {
        emailInputRef.current?.focus();
      } else {
        passwordInputRef.current?.focus();
      }
      return;
    }

    const account = resolveDemoAccount(trimmedEmail, org.domainEmail);
    if (!account) {
      setErrors({ email: "Email tidak ditemukan" });
      emailInputRef.current?.focus();
      return;
    }

    // Boundary auth demo — saat migrasi ke Laravel Sanctum, ganti blok ini dengan:
    // GET /sanctum/csrf-cookie -> POST /api/v1/auth/login (credentials: "include"),
    // gunakan pesan error generik untuk mencegah user enumeration, dan tangani status 401/403/429.
    if (password !== DEMO_PASSWORD) {
      setErrors({ password: "Kata sandi salah" });
      passwordInputRef.current?.focus();
      return;
    }

    setErrors({});
    setSubmitting(true);

    redirectTimerRef.current = setTimeout(() => {
      redirectTimerRef.current = null;
      login(trimmedEmail, account.role);
      toast(`Selamat datang, ${account.label}!`, "success");
      router.replace("/dashboard");
    }, DEMO_SUBMIT_DELAY_MS);
  };

  const quickFill = (account: DemoAccount) => {
    if (submitting) return;
    setEmail(`${account.prefix}@${org.domainEmail}`);
    setPassword(DEMO_PASSWORD);
    setErrors({});
  };

  return (
    <>
      {/* Desktop: absolute agar kartu tepat di tengah vertikal tanpa terpotong di layar 1366x768 */}
      <header className="relative z-10 flex w-full items-center justify-between px-4 pt-3 sm:px-6 sm:pt-4 lg:absolute lg:inset-x-0 lg:top-0">
        <Link
          href="/"
          aria-label={`Kembali ke beranda ${org.nama}`}
          className="group inline-flex min-h-11 items-center gap-3 rounded-xl px-1.5 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-sky-100"
        >
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-700 text-xs font-bold tracking-tight text-neutral-0 shadow-sm transition-colors group-hover:bg-primary-900">
            {org.singkatan}
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-heading text-sm font-semibold tracking-tight text-primary-900">
              {org.nama}
            </span>
            <span className="text-xs text-neutral-800">{org.tagline}</span>
          </span>
        </Link>

        <Link
          href="/"
          aria-label="Kembali ke beranda"
          className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-primary-900 transition-colors hover:bg-neutral-0/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
          <span className="hidden sm:inline">Beranda</span>
        </Link>
      </header>

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-4 sm:px-6">
        <section
          aria-labelledby={headingId}
          className="login-glass-card login-enter w-full max-w-[420px] rounded-[28px] p-5 sm:px-7 sm:py-5"
        >
          {/* Tile ikon putih melayang menggantikan ikon perisai lama */}
          <div className="login-icon-tile mx-auto flex h-11 w-11 items-center justify-center rounded-2xl text-primary-900">
            <LogIn aria-hidden="true" className="h-5 w-5" strokeWidth={1.9} />
          </div>

          <div className="mt-3 text-center">
            <h1
              id={headingId}
              className="font-heading text-2xl font-semibold leading-tight tracking-[-0.02em] text-primary-900"
            >
              Masuk ke Sistem
            </h1>
            <p className="mx-auto mt-1 max-w-[34ch] text-xs leading-snug text-neutral-600">
              Platform fleksibel pengelolaan donasi, proposal program, dan
              catatan keuangan untuk yayasan.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3">
            {/* Field Email */}
            <div>
              <label
                htmlFor={emailId}
                className="mb-1 block text-xs font-medium text-neutral-800"
              >
                Email internal
              </label>
              <div className="relative">
                <Mail
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-600"
                  strokeWidth={1.8}
                />
                <input
                  ref={emailInputRef}
                  id={emailId}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  disabled={submitting}
                  placeholder={`admin@${org.domainEmail}`}
                  value={email}
                  onChange={(event) => handleEmailChange(event.target.value)}
                  onBlur={() => {
                    if (email.trim()) {
                      setErrors((prev) => ({
                        ...prev,
                        email: getEmailError(email, org.domainEmail),
                      }));
                    }
                  }}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? emailErrorId : undefined}
                  className={getInputClassName(Boolean(errors.email), "pr-4")}
                />
              </div>
              {errors.email ? (
                <p id={emailErrorId} role="alert" className="mt-1 text-xs text-danger">
                  {errors.email}
                </p>
              ) : null}
            </div>

            {/* Field Kata Sandi */}
            <div>
              <label
                htmlFor={passwordId}
                className="mb-1 block text-xs font-medium text-neutral-800"
              >
                Kata sandi
              </label>
              <div className="relative">
                <Lock
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-600"
                  strokeWidth={1.8}
                />
                <input
                  ref={passwordInputRef}
                  id={passwordId}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  disabled={submitting}
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(event) => handlePasswordChange(event.target.value)}
                  onBlur={() => {
                    if (password) {
                      setErrors((prev) => ({
                        ...prev,
                        password: getPasswordError(password),
                      }));
                    }
                  }}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? passwordErrorId : undefined}
                  className={getInputClassName(Boolean(errors.password), "pr-12")}
                />
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  aria-pressed={showPassword}
                  className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {showPassword ? (
                    <Eye aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
                  ) : (
                    <EyeOff
                      aria-hidden="true"
                      className="h-4 w-4"
                      strokeWidth={1.8}
                    />
                  )}
                </button>
              </div>

              {errors.password ? (
                <p
                  id={passwordErrorId}
                  role="alert"
                  className="mt-1 text-xs text-danger"
                >
                  {errors.password}
                </p>
              ) : null}

              <div className="mt-0.5 flex justify-end">
                <Link
                  href="/lupa-password"
                  className="inline-flex min-h-11 items-center rounded-md px-1 text-xs font-medium text-primary-700 transition-colors hover:text-primary-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:min-h-7"
                >
                  Lupa kata sandi?
                </Link>
              </div>
            </div>

            {/* Tombol Submit */}
            <Button
              type="submit"
              loading={submitting}
              disabled={submitting}
              className="h-11 w-full rounded-xl bg-primary-900 text-sm font-semibold text-neutral-0 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? "Sedang masuk…" : "Masuk"}
            </Button>

            {/* Akun Demo Cepat */}
            {SHOW_DEMO_ACCOUNTS ? (
              <div
                role="group"
                aria-labelledby={demoGroupLabelId}
                className="pt-2"
              >
                <div
                  id={demoGroupLabelId}
                  className="flex w-full items-center gap-2.5 text-center text-xs text-neutral-600"
                >
                  <span
                    aria-hidden="true"
                    className="h-px flex-1 border-t border-dashed border-neutral-500/45"
                  />
                  <span>
                    Akun demo (sandi:{" "}
                    <code className="rounded bg-neutral-100/80 px-1.5 py-0.5 font-mono text-xs text-neutral-800">
                      {DEMO_PASSWORD}
                    </code>
                    )
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-px flex-1 border-t border-dashed border-neutral-500/45"
                  />
                </div>

                <div className="mt-2 grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
                  {DEMO_ACCOUNTS.map((account) => {
                    const targetEmail =
                      `${account.prefix}@${org.domainEmail}`.toLowerCase();
                    const isSelected =
                      matchedEmailAccount?.prefix === account.prefix &&
                      email.trim().toLowerCase() === targetEmail;

                    return (
                      <button
                        key={account.prefix}
                        type="button"
                        disabled={submitting}
                        aria-pressed={isSelected}
                        onClick={() => quickFill(account)}
                        className={cn(
                          "flex min-h-12 flex-col items-start justify-center rounded-xl border px-3 py-1.5 text-left transition-colors",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2",
                          "disabled:cursor-not-allowed disabled:opacity-60",
                          isSelected
                            ? "border-primary-500 bg-primary-50"
                            : "border-neutral-100 bg-neutral-0 hover:border-sky-200 hover:bg-sky-50/60",
                        )}
                      >
                        <span className="w-full truncate text-xs font-semibold leading-tight text-primary-900">
                          {account.label}
                        </span>
                        <span className="mt-0.5 w-full truncate text-xs leading-tight text-neutral-600">
                          {account.prefix}@
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </form>
        </section>
      </main>
    </>
  );
}