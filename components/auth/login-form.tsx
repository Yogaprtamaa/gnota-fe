"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

type FormErrors = {
  email?: string;
  password?: string;
};

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Masukkan email yang valid.";
    }
    if (password.length < 6) {
      nextErrors.password = "Password minimal 6 karakter.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      toast("Berhasil masuk (demo). Tidak ada autentikasi sungguhan.", "success");
      router.push("/dashboard");
    }, 500);
  };

  return (
    <Card>
      <CardContent className="space-y-4 p-6 sm:p-8">
        <Alert tone="info" title="Mode demo">
          Gunakan email apa pun dan password minimal 6 karakter. Tidak ada
          autentikasi sungguhan.
        </Alert>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            type="email"
            label="Email"
            autoComplete="email"
            placeholder="nama@gnota.or.id"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
          />
          <Input
            type="password"
            label="Password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
          />
          <div className="flex justify-end">
            <Link
              href="/lupa-password"
              className="text-xs font-medium text-primary-500 hover:text-primary-700"
            >
              Lupa password?
            </Link>
          </div>
          <Button type="submit" className="w-full" loading={submitting}>
            Masuk
          </Button>
        </form>

        <p className="text-center text-xs text-neutral-600">
          Akun dibuat oleh Administrator. Tidak ada registrasi mandiri.
        </p>
      </CardContent>
    </Card>
  );
}
