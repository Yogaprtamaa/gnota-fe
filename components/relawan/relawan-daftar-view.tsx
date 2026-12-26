"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { gsap } from "gsap";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useOrg } from "@/components/layout/org-context";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

interface LowonganPublik {
  id: string;
  posisi: string;
  program: string;
  kuota: string;
  jadwal: string;
  status: "Dibuka" | "Ditutup";
}

interface PelamarPublik {
  id: string;
  kodeLowongan: string;
  nama: string;
  posisi: string;
  keahlian: string;
  ketersediaan: string;
  status: "Menunggu" | "Diterima" | "Ditolak";
}

const STORAGE_LOWONGAN_KEY = "gnota_relawan_lowongan_proto";
const STORAGE_PELAMAR_KEY = "gnota_relawan_pelamar_proto";

const LOWONGAN_DEFAULT: LowonganPublik[] = [
  {
    id: "REL-001",
    posisi: "Pendamping Literasi & Belajar",
    program: "Program Pendidikan Anak Asuh",
    kuota: "3 / 5 Orang",
    jadwal: "Des 2026 – Feb 2027",
    status: "Dibuka",
  },
  {
    id: "REL-002",
    posisi: "Koordinator Logistik & Distribusi",
    program: "Penyaluran Paket Perlengkapan Sekolah",
    kuota: "2 / 2 Orang",
    jadwal: "Jan 2027",
    status: "Ditutup",
  },
];

const KEAHLIAN_OPTIONS = [
  "Mengajar & Literasi",
  "Pendampingan Belajar Anak",
  "Logistik & Distribusi",
  "Dokumentasi Foto & Video",
  "Kesehatan Dasar & Gizi",
  "Pelatihan Vokasi Pemuda",
  "Administrasi & Pendataan",
];

const KETERSEDIAAN_OPTIONS = [
  "Sabtu & Minggu (Pagi)",
  "Sabtu & Minggu (Sore)",
  "Hari Kerja (Fleksibel)",
  "Penugasan Lapangan Penuh",
  "Daring / Remote",
];

function subscribeStorage(callback: () => void) {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getStoredLowonganRaw() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(STORAGE_LOWONGAN_KEY);
  } catch {
    return null;
  }
}

/** Faint isometric cube pattern matching the clean architectural backdrop reference */
function IsometricBackdropPattern() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        maskImage:
          "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) 24%, rgba(0,0,0,0.92) 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) 24%, rgba(0,0,0,0.92) 100%)",
      }}
    >
      <svg className="size-full text-primary-500/[0.14]" width="100%" height="100%">
        <defs>
          <pattern
            id="gnota-iso-cubes"
            width="112"
            height="128"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M56 4 108 34v60L56 124 4 94V34L56 4Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <path
              d="M56 4v60m0 0L108 34M56 64 4 34"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.7"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#gnota-iso-cubes)" />
      </svg>
    </div>
  );
}

export function RelawanDaftarView() {
  const { org } = useOrg();
  const { toast } = useToast();
  const params = useParams<{ id: string }>();
  const idLowongan = params?.id ?? "";

  const rawStored = useSyncExternalStore(
    subscribeStorage,
    getStoredLowonganRaw,
    () => "__SERVER__",
  );

  const semuaLowongan = useMemo<LowonganPublik[] | undefined>(() => {
    if (rawStored === "__SERVER__") return undefined;
    try {
      const tersimpan: LowonganPublik[] = rawStored ? JSON.parse(rawStored) : [];
      const gabungan = [...tersimpan, ...LOWONGAN_DEFAULT];
      return gabungan.filter(
        (item, idx, arr) => arr.findIndex((x) => x.id === item.id) === idx,
      );
    } catch {
      return LOWONGAN_DEFAULT;
    }
  }, [rawStored]);

  const lowonganDitemukan = useMemo<LowonganPublik | null | undefined>(() => {
    if (semuaLowongan === undefined) return undefined;
    return (
      semuaLowongan.find(
        (item) => item.id.toLowerCase() === idLowongan.toLowerCase(),
      ) ?? null
    );
  }, [semuaLowongan, idLowongan]);

  const [namaDepan, setNamaDepan] = useState("");
  const [namaBelakang, setNamaBelakang] = useState("");
  const [kontak, setKontak] = useState("");
  const [domisili, setDomisili] = useState("");
  const [keahlian, setKeahlian] = useState("");
  const [ketersediaan, setKetersediaan] = useState("");
  const [pesan, setPesan] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedRecord, setSubmittedRecord] = useState<PelamarPublik | null>(
    null,
  );

  const pageRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-relawan-reveal]",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
        },
      );
    }, root);

    return () => ctx.revert();
  }, [lowonganDitemukan?.id, submittedRecord]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lowonganDitemukan || lowonganDitemukan.status !== "Dibuka") return;

    const nextErr: Record<string, string> = {};
    if (!namaDepan.trim()) nextErr.namaDepan = "Nama depan wajib diisi.";
    if (!kontak.trim()) nextErr.kontak = "Email atau WhatsApp wajib diisi.";
    if (!keahlian) nextErr.keahlian = "Pilih bidang keahlian.";
    if (!ketersediaan) nextErr.ketersediaan = "Pilih ketersediaan waktu.";

    if (Object.keys(nextErr).length > 0) {
      setErrors(nextErr);
      return;
    }

    const namaLengkap = [namaDepan.trim(), namaBelakang.trim()]
      .filter(Boolean)
      .join(" ");

    const pelamarBaru: PelamarPublik = {
      id: `PLM-${Date.now().toString().slice(-4)}`,
      kodeLowongan: lowonganDitemukan.id,
      nama: domisili.trim() ? `${namaLengkap} (${domisili.trim()})` : namaLengkap,
      posisi: lowonganDitemukan.posisi,
      keahlian,
      ketersediaan,
      status: "Menunggu",
    };

    try {
      const rawPelamar = localStorage.getItem(STORAGE_PELAMAR_KEY);
      const daftarLama: PelamarPublik[] = rawPelamar
        ? JSON.parse(rawPelamar)
        : [];
      localStorage.setItem(
        STORAGE_PELAMAR_KEY,
        JSON.stringify([pelamarBaru, ...daftarLama]),
      );
    } catch {
      // Abaikan error penyimpanan lokal
    }

    setErrors({});
    setSubmittedRecord(pelamarBaru);
    toast(
      `Pendaftaran ${pelamarBaru.id} berhasil dikirim. Terima kasih!`,
      "success",
    );
  };

  const handleReset = () => {
    setSubmittedRecord(null);
    setNamaDepan("");
    setNamaBelakang("");
    setKontak("");
    setDomisili("");
    setKeahlian("");
    setKetersediaan("");
    setPesan("");
    setErrors({});
  };

  if (lowonganDitemukan === undefined) {
    return (
      <main className="flex min-h-dvh w-full items-center justify-center bg-neutral-0 p-6">
        <p className="text-sm text-neutral-600">Memuat data lowongan…</p>
      </main>
    );
  }

  if (!lowonganDitemukan) {
    return (
      <main className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-neutral-0 via-[#f5f9fd] to-[#e9f2fa] px-4 py-14">
        <IsometricBackdropPattern />
        <div className="relative z-10 w-full max-w-md rounded-[26px] border border-white/60 bg-neutral-0/55 p-8 text-center shadow-[0_32px_80px_-36px_rgba(16,68,112,0.38)] ring-1 ring-white/60 backdrop-blur-2xl backdrop-saturate-150">
          <p className="text-xs font-semibold text-primary-500">
            {idLowongan || "Lowongan Relawan"}
          </p>
          <h1 className="mt-2 font-heading text-2xl font-semibold text-primary-900">
            Lowongan tidak ditemukan
          </h1>
          <p className="mt-2 text-sm leading-[1.6] text-neutral-600">
            Tautan mungkin sudah tidak berlaku atau dibuat di sesi browser lain.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/relawan/daftar/REL-001"
              className="inline-flex min-h-[42px] items-center rounded-xl bg-primary-500 px-5 text-sm font-semibold text-neutral-0 transition-colors hover:bg-primary-700"
            >
              Lihat REL-001
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-[42px] items-center rounded-xl bg-sky-50 px-5 text-sm font-semibold text-primary-900 transition-colors hover:bg-sky-100"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isOpen = lowonganDitemukan.status === "Dibuka";

  return (
    <main
      ref={pageRef}
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#f7fafd_0%,#e8f1fb_46%,#d8e7f6_100%)] px-4 py-14 sm:px-6 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-40 top-[-14%] size-[560px] rounded-full bg-primary-500/30 blur-[130px]" />
        <div className="absolute -right-32 top-[8%] size-[500px] rounded-full bg-sky-400/35 blur-[130px]" />
        <div className="absolute bottom-[-22%] left-1/2 h-[440px] w-[760px] -translate-x-1/2 rounded-full bg-accent-400/14 blur-[140px]" />
      </div>
      <IsometricBackdropPattern />

      <div className="relative z-10 mx-auto w-full max-w-[660px]">
        {/* Centered Editorial Header (No Navbar — matches clean reference) */}
        <header className="text-center">
          <p
            data-relawan-reveal
            className="text-xs font-semibold tracking-[0.02em] text-primary-500"
          >
            Daftar Relawan · {lowonganDitemukan.id} ·{" "}
            <span className={isOpen ? "text-success" : "text-neutral-500"}>
              {lowonganDitemukan.status}
            </span>
          </p>

          <h1
            data-relawan-reveal
            className="mx-auto mt-3 max-w-[18ch] font-heading text-3xl font-semibold leading-[1.1] tracking-[-0.025em] text-balance text-primary-900 sm:text-[2.85rem]"
          >
            {lowonganDitemukan.posisi}
          </h1>

          <p
            data-relawan-reveal
            className="mx-auto mt-3.5 max-w-[54ch] text-sm leading-[1.65] text-pretty text-neutral-600 sm:text-[15px]"
          >
            Bergabung bersama tim {org.nama} untuk {lowonganDitemukan.program}.{" "}
            Kuota {lowonganDitemukan.kuota} · Jadwal {lowonganDitemukan.jadwal}.
          </p>

          {semuaLowongan && semuaLowongan.length > 1 ? (
            <div
              data-relawan-reveal
              className="mt-5 inline-flex flex-wrap items-center justify-center gap-1.5"
            >
              {semuaLowongan.slice(0, 4).map((low) => {
                const active =
                  low.id.toLowerCase() === lowonganDitemukan.id.toLowerCase();
                return (
                  <Link
                    key={low.id}
                    href={`/relawan/daftar/${low.id}`}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-semibold transition-colors",
                      active
                        ? "bg-primary-900/90 text-neutral-0 ring-1 ring-primary-900/40 backdrop-blur-md"
                        : "bg-neutral-0/55 text-primary-900/80 ring-1 ring-white/70 backdrop-blur-md hover:bg-neutral-0/85 hover:text-primary-900",
                    )}
                  >
                    {low.id} · {low.status}
                  </Link>
                );
              })}
            </div>
          ) : null}
        </header>

        {/* Centered Crisp White Floating Form Card */}
        <div
          data-relawan-reveal
          className="relative mt-9 overflow-hidden rounded-[28px] border border-white/60 bg-neutral-0/55 p-6 shadow-[0_36px_90px_-36px_rgba(16,68,112,0.4)] ring-1 ring-white/60 backdrop-blur-2xl backdrop-saturate-150 [&>*]:relative sm:p-9"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/55 to-transparent"
          />
          {submittedRecord ? (
            <div className="space-y-5 py-2 text-center">
              <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-success/12 text-success">
                <CheckCircle2 className="size-6" aria-hidden />
              </span>
              <div>
                <p className="font-mono text-xs font-semibold text-primary-500">
                  {submittedRecord.id}
                </p>
                <h2 className="mt-1 font-heading text-2xl font-semibold text-primary-900">
                  Pendaftaran berhasil dikirim
                </h2>
                <p className="mx-auto mt-2 max-w-[44ch] text-sm leading-[1.6] text-neutral-600">
                  Terima kasih,{" "}
                  <strong className="font-semibold text-primary-900">
                    {submittedRecord.nama}
                  </strong>
                  . Data pendaftaran Anda sudah tercatat dan tim koordinator
                  akan menghubungi Anda melalui{" "}
                  <strong className="font-semibold text-primary-900">
                    {kontak}
                  </strong>
                  .
                </p>
              </div>

              <div className="mx-auto max-w-md space-y-2 rounded-2xl bg-neutral-0/55 p-4 text-left text-xs ring-1 ring-white/70 backdrop-blur-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-neutral-600">Posisi</span>
                  <span className="font-semibold text-primary-900">
                    {submittedRecord.posisi}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-neutral-600">Keahlian</span>
                  <span className="font-semibold text-primary-900">
                    {submittedRecord.keahlian}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-neutral-600">Ketersediaan</span>
                  <span className="font-semibold text-primary-900">
                    {submittedRecord.ketersediaan}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[42px] items-center rounded-xl bg-primary-500 px-5 text-sm font-semibold text-neutral-0 transition-colors hover:bg-primary-700"
                >
                  Kirim Pendaftaran Lain
                </button>
                <Link
                  href="/"
                  className="inline-flex min-h-[42px] items-center rounded-xl bg-sky-50 px-5 text-sm font-semibold text-primary-900 transition-colors hover:bg-sky-100"
                >
                  Kembali ke Beranda
                </Link>
              </div>
            </div>
          ) : !isOpen ? (
            <div className="space-y-4 py-4 text-center">
              <h2 className="font-heading text-xl font-semibold text-primary-900">
                Pendaftaran untuk posisi ini sudah ditutup
              </h2>
              <p className="mx-auto max-w-[42ch] text-sm leading-[1.6] text-neutral-600">
                Seluruh kuota ({lowonganDitemukan.kuota}) telah terpenuhi. Anda
                dapat melihat posisi relawan lain yang masih dibuka.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Link
                  href="/relawan/daftar/REL-001"
                  className="inline-flex min-h-[42px] items-center rounded-xl bg-primary-500 px-5 text-sm font-semibold text-neutral-0 transition-colors hover:bg-primary-700"
                >
                  Lihat Lowongan Dibuka
                </Link>
                <Link
                  href="/"
                  className="inline-flex min-h-[42px] items-center rounded-xl bg-sky-50 px-5 text-sm font-semibold text-primary-900 transition-colors hover:bg-sky-100"
                >
                  Kembali ke Beranda
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Row 1: Nama Depan & Nama Belakang */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Nama depan"
                  placeholder="nama depan"
                  value={namaDepan}
                  onChange={(e) => {
                    setNamaDepan(e.target.value);
                    if (errors.namaDepan)
                      setErrors((prev) => ({ ...prev, namaDepan: "" }));
                  }}
                  error={errors.namaDepan}
                  className="border-white/80 bg-neutral-0/60 backdrop-blur-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] transition-colors focus-visible:bg-neutral-0/90 aria-invalid:border-danger"
                />
                <Input
                  label="Nama belakang"
                  placeholder="nama belakang"
                  value={namaBelakang}
                  onChange={(e) => setNamaBelakang(e.target.value)}
                  className="border-white/80 bg-neutral-0/60 backdrop-blur-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] transition-colors focus-visible:bg-neutral-0/90 aria-invalid:border-danger"
                />
              </div>

              {/* Row 2: Email / WhatsApp & Domisili */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Email atau WhatsApp"
                  placeholder="nama@email.com / 0812…"
                  value={kontak}
                  onChange={(e) => {
                    setKontak(e.target.value);
                    if (errors.kontak)
                      setErrors((prev) => ({ ...prev, kontak: "" }));
                  }}
                  error={errors.kontak}
                  className="border-white/80 bg-neutral-0/60 backdrop-blur-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] transition-colors focus-visible:bg-neutral-0/90 aria-invalid:border-danger"
                />
                <Input
                  label="Domisili / Kota"
                  placeholder="Bandung, Jakarta, Yogyakarta…"
                  value={domisili}
                  onChange={(e) => setDomisili(e.target.value)}
                  className="border-white/80 bg-neutral-0/60 backdrop-blur-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] transition-colors focus-visible:bg-neutral-0/90 aria-invalid:border-danger"
                />
              </div>

              {/* Row 3: Keahlian & Ketersediaan (Select Dropdowns matching reference) */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label="Keahlian utama"
                  value={keahlian}
                  onChange={(e) => {
                    setKeahlian(e.target.value);
                    if (errors.keahlian)
                      setErrors((prev) => ({ ...prev, keahlian: "" }));
                  }}
                  error={errors.keahlian}
                  className="border-white/80 bg-neutral-0/60 backdrop-blur-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] transition-colors focus-visible:bg-neutral-0/90 aria-invalid:border-danger"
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
                  onChange={(e) => {
                    setKetersediaan(e.target.value);
                    if (errors.ketersediaan)
                      setErrors((prev) => ({ ...prev, ketersediaan: "" }));
                  }}
                  error={errors.ketersediaan}
                  className="border-white/80 bg-neutral-0/60 backdrop-blur-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] transition-colors focus-visible:bg-neutral-0/90 aria-invalid:border-danger"
                >
                  <option value="">Pilih ketersediaan</option>
                  {KETERSEDIAAN_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </Select>
              </div>

              {/* Row 4: Full-Width Pesan & Motivasi */}
              <Textarea
                label="Pesan & motivasi"
                rows={4}
                placeholder="Ceritakan pengalaman singkat atau bagaimana Anda ingin berkontribusi bersama anak asuh…"
                value={pesan}
                onChange={(e) => setPesan(e.target.value)}
                                className="border-white/80 bg-neutral-0/60 backdrop-blur-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] transition-colors focus-visible:bg-neutral-0/90 aria-invalid:border-danger"
                />

              {/* Bottom Left-Aligned Primary Submit Button + Subtle Back Link */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-b from-primary-500 to-primary-700 px-6 text-sm font-semibold text-neutral-0 shadow-[0_12px_28px_-12px_rgba(16,68,112,0.7),inset_0_1px_0_rgba(255,255,255,0.28)] transition-colors hover:from-primary-700 hover:to-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  Kirim Pendaftaran
                </button>

                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 transition-colors hover:text-primary-900"
                >
                  <ArrowLeft className="size-3.5" aria-hidden />
                  Kembali ke Beranda
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
