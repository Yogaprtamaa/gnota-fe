"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { formatTanggal } from "@/lib/format";
import {
  applyVolunteer,
  getVolunteerPosting,
} from "@/mocks/relawan-store";
import { getProyek } from "@/mocks/proyek-store";

export function PublicRegistration({ postingId }: { postingId: string }) {
  const { toast } = useToast();
  const posting = getVolunteerPosting(postingId);
  const proyek = posting ? getProyek(posting.proyekId) : undefined;
  const [nama, setNama] = useState("");
  const [kontak, setKontak] = useState("");
  const [keahlian, setKeahlian] = useState("");
  const [ketersediaan, setKetersediaan] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  if (!posting) {
    return (
      <Card className="p-8">
        <h1 className="font-heading text-xl font-semibold text-primary-900">
          Lowongan tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Tautan mungkin sudah tidak berlaku.
        </p>
        <Link
          href="/login"
          className="mt-4 inline-block text-sm font-medium text-primary-500"
        >
          Kembali ke sistem internal
        </Link>
      </Card>
    );
  }

  if (sent) {
    return (
      <Card className="p-8 text-center">
        <CheckCircle2 className="mx-auto size-12 text-success" aria-hidden />
        <h1 className="mt-4 font-heading text-xl font-semibold text-primary-900">
          Pendaftaran terkirim
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Terima kasih, {nama}. Tim yayasan akan menghubungi Anda melalui{" "}
          {kontak}.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block text-sm font-medium text-primary-500"
        >
          Kembali ke sistem internal
        </Link>
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={posting.status === "dibuka" ? "success" : "neutral"}>
          {posting.status === "dibuka" ? "Menerima pelamar" : "Ditutup"}
        </Badge>
        <Badge tone="info">{proyek?.judul ?? "Proyek yayasan"}</Badge>
      </div>
      <h1 className="mt-3 font-heading text-2xl font-semibold text-primary-900">
        {posting.judul}
      </h1>
      <p className="mt-1 text-sm text-neutral-600">
        {posting.lokasi} · {proyek?.lokasi ?? "Indonesia"}
      </p>
      <p className="mt-4 text-sm text-neutral-800">{posting.deskripsi}</p>
      {proyek ? (
        <p className="mt-1 text-xs text-neutral-600">
          Target proyek selesai {formatTanggal(proyek.targetSelesai)}.
        </p>
      ) : null}

      {posting.status === "ditutup" ? (
        <div className="mt-5">
          <Alert tone="warning" title="Lowongan sudah ditutup">
            Pendaftaran untuk posisi ini tidak lagi dibuka.
          </Alert>
        </div>
      ) : (
        <form
          className="mt-6 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (
              !nama.trim() ||
              !kontak.trim() ||
              !keahlian.trim() ||
              !ketersediaan.trim()
            ) {
              setError("Semua kolom wajib diisi.");
              return;
            }
            applyVolunteer({
              postingId: posting.id,
              nama: nama.trim(),
              kontak: kontak.trim(),
              keahlian: keahlian.trim(),
              ketersediaan: ketersediaan.trim(),
            });
            setError("");
            setSent(true);
            toast("Pendaftaran relawan terkirim.", "success");
          }}
        >
          <h2 className="font-heading text-base font-semibold text-primary-900">
            Daftar sebagai relawan
          </h2>
          <Input
            label="Nama lengkap"
            value={nama}
            onChange={(event) => setNama(event.target.value)}
          />
          <Input
            label="Kontak (WhatsApp/email)"
            value={kontak}
            onChange={(event) => setKontak(event.target.value)}
          />
          <Input
            label="Keahlian"
            value={keahlian}
            onChange={(event) => setKeahlian(event.target.value)}
            placeholder="Contoh: guru SD, perawat"
          />
          <Input
            label="Ketersediaan"
            value={ketersediaan}
            onChange={(event) => setKetersediaan(event.target.value)}
            placeholder="Contoh: Sabtu pagi"
            error={error}
          />
          <p className="text-xs text-neutral-600">
            Data hanya digunakan untuk seleksi relawan. Jangan kirim data
            sensitif.
          </p>
          <Button type="submit" className="w-full">
            Kirim pendaftaran
          </Button>
        </form>
      )}
    </Card>
  );
}
