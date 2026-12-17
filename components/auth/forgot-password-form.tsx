"use client";

import { useState } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

export function ForgotPasswordForm() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <Card>
      <CardContent className="space-y-4 p-6 sm:p-8">
        <Alert tone="info" title="Mode demo">
          Tautan reset tidak benar-benar dikirim. Di produksi, tautan sekali
          pakai berlaku 30 menit.
        </Alert>

        {sent ? (
          <div className="space-y-3">
            <p className="text-sm text-neutral-800">
              Jika email <span className="font-medium">{email}</span> terdaftar,
              instruksi reset password akan dikirim. Periksa email masuk dan
              spam.
            </p>
            <Link
              href="/login"
              className="inline-block text-sm font-medium text-primary-500 hover:text-primary-700"
            >
              ← Kembali ke halaman masuk
            </Link>
          </div>
        ) : (
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                setError("Masukkan email yang valid.");
                return;
              }
              setError("");
              setSent(true);
              toast("Instruksi reset disimulasikan.", "success");
            }}
          >
            <Input
              type="email"
              label="Email akun"
              placeholder="nama@yayasan.or.id"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={error}
            />
            <Button type="submit" className="w-full">
              Kirim instruksi reset
            </Button>
            <Link
              href="/login"
              className="block text-center text-xs font-medium text-primary-500 hover:text-primary-700"
            >
              Kembali ke halaman masuk
            </Link>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
