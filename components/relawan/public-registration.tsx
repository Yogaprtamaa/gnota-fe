"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { formatTanggal } from "@/lib/format";
import { getProyek } from "@/mocks/proyek-store";
import { applyVolunteer, getVolunteerPosting } from "@/mocks/relawan-store";

const KEAHLIAN_OPTIONS = [
  "Mengajar & Literasi",
  "Pendampingan Belajar Anak",
  "Logistik & Distribusi",
  "Dokumentasi Foto & Video",
  "Kesehatan Dasar & Gizi",
  "Pelatihan Vokasi Pemuda",
];

const KETERSEDIAAN_OPTIONS = [
  "Sabtu & Minggu (Pagi)",
  "Sabtu & Minggu (Sore)",
  "Hari Kerja (Fleksibel)",
  "Penugasan Lapangan Penuh",
  "Daring / Remote",
];

export function PublicRegistration({ postingId }: { postingId: string }) {
  const { toast } = useToast();
  const posting = getVolunteerPosting(postingId);
  const proyek = posting ? getProyek(posting.proyekId) : undefined;
  const [namaDepan, setNamaDepan] = useState("");
  const [namaBelakang, setNamaBelakang] = useState("");
  const [kontak, setKontak] = useState("");
  const [domisili, setDomisili] = useState("");
  const [keahlian, setKeahlian] = useState("");
  const [ketersediaan, setKetersediaan] = useState("");
  const [pesan, setPesan] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  if (!posting) {
    return (
      <div className="mx-auto max-w-md rounded-[22px] bg-neutral-0 p-8 text-center shadow-[0_24px_60px_-28px_rgba(16,68,112,0.16)] ring-1 ring-primary-100/80">
        <h1 className="font-heading text-2xl font-semibold text-primary-900">
          Lowongan tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Tautan lowongan mungkin sudah tidak berlaku.
        </p>
        <Link
          href="/relawan/daftar/REL-001"
          className="mt-5 inline-flex min-h-[42px] items-center rounded-xl bg-primary-500 px-5 text-sm font-semibold text-neutral-0"
        >
          Lihat Lowongan Aktif
        </Link>
      </div>
    );
  }

  const namaLengkap = [namaDepan.trim(), namaBelakang.trim()]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="mx-auto w-full max-w-[660px]">
      <header className="text-center">
        <p className="text-xs font-semibold text-primary-500">
          {proyek?.judul ?? "Lowongan Relawan"} ·{" "}
          <span
            className={
              posting.status === "dibuka" ? "text-success" : "text-neutral-500"
            }
          >
            {posting.status === "dibuka" ? "Dibuka" : "Ditutup"}
          </span>
        </p>
        <h1 className="mx-auto mt-3 max-w-[18ch] font-heading text-3xl font-semibold leading-[1.1] tracking-[-0.025em] text-balance text-primary-900 sm:text-4xl">
          {posting.judul}
        </h1>
        <p className="mx-auto mt-3 max-w-[52ch] text-sm leading-[1.6] text-neutral-600">
          {posting.deskripsi} ({posting.lokasi}
          {proyek ? ` · Target selesai ${formatTanggal(proyek.targetSelesai)}` : ""}
          )
        </p>
      </header>

      <div className="mt-8 rounded-[22px] bg-neutral-0 p-6 shadow-[0_24px_60px_-28px_rgba(16,68,112,0.16)] ring-1 ring-primary-100/75 sm:p-9">
        {sent ? (
          <div className="space-y-4 py-3 text-center">
            <CheckCircle2 className="mx-auto size-11 text-success" aria-hidden />
            <h2 className="font-heading text-2xl font-semibold text-primary-900">
              Pendaftaran terkirim
            </h2>
            <p className="text-sm text-neutral-600">
              Terima kasih, {namaLengkap}. Tim yayasan akan menghubungi Anda
              melalui {kontak}.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/"
                className="inline-flex min-h-[42px] items-center rounded-xl bg-primary-500 px-5 text-sm font-semibold text-neutral-0"
              >
                Kembali ke Beranda
              </Link>
              <Link
                href="/relawan"
                className="inline-flex min-h-[42px] items-center rounded-xl bg-sky-50 px-5 text-sm font-semibold text-primary-900"
              >
                Portal Relawan
              </Link>
            </div>
          </div>
        ) : posting.status === "ditutup" ? (
          <Alert tone="warning" title="Lowongan sudah ditutup">
            Pendaftaran untuk posisi ini tidak lagi dibuka.
          </Alert>
        ) : (
          <form
            className="space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              if (
                !namaDepan.trim() ||
                !kontak.trim() ||
                !keahlian ||
                !ketersediaan
              ) {
                setError("Lengkapi nama, kontak, keahlian, dan ketersediaan.");
                return;
              }
              applyVolunteer({
                postingId: posting.id,
                nama: domisili.trim()
                  ? `${namaLengkap} (${domisili.trim()})`
                  : namaLengkap,
                kontak: kontak.trim(),
                keahlian,
                ketersediaan,
              });
              setError("");
              setSent(true);
              toast("Pendaftaran relawan terkirim.", "success");
            }}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Nama depan"
                placeholder="nama depan"
                value={namaDepan}
                onChange={(e) => setNamaDepan(e.target.value)}
              />
              <Input
                label="Nama belakang"
                placeholder="nama belakang"
                value={namaBelakang}
                onChange={(e) => setNamaBelakang(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Email atau WhatsApp"
                placeholder="nama@email.com / 0812…"
                value={kontak}
                onChange={(e) => setKontak(e.target.value)}
              />
              <Input
                label="Domisili / Kota"
                placeholder="Bandung, Jakarta…"
                value={domisili}
                onChange={(e) => setDomisili(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Keahlian utama"
                value={keahlian}
                onChange={(e) => setKeahlian(e.target.value)}
              >
                <option value="">Pilih keahlian</option>
                {KEAHLIAN_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </Select>
              <Select
                label="Ketersediaan waktu"
                value={ketersediaan}
                onChange={(e) => setKetersediaan(e.target.value)}
                error={error}
              >
                <option value="">Pilih ketersediaan</option>
                {KETERSEDIAAN_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </Select>
            </div>

            <Textarea
              label="Pesan & motivasi"
              rows={4}
              placeholder="Ceritakan pengalaman singkat atau alasan Anda ingin bergabung…"
              value={pesan}
              onChange={(e) => setPesan(e.target.value)}
            />

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-primary-500 px-6 text-sm font-semibold text-neutral-0 transition-colors hover:bg-primary-700"
              >
                Kirim Pendaftaran
              </button>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-primary-900"
              >
                <ArrowLeft className="size-3.5" aria-hidden />
                Kembali ke Beranda
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
