"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  HeartHandshake,
  MapPin,
  Share2,
  ShieldCheck,
  Users,
} from "lucide-react";
import { ClosingFooter } from "@/components/landing/closing-footer";
import {
  getImpactMessage,
  NOMINAL_PRESETS,
} from "@/components/landing/impact-copy";
import { PROGRAM_CARD_THEMES } from "@/components/landing/program-fan-deck";
import { useOrg } from "@/components/layout/org-context";
import { useToast } from "@/components/ui/toast";
import {
  formatRupiah,
  formatRupiahCompact,
  formatTanggal,
} from "@/lib/format";
import { projectStatusMeta } from "@/lib/status";
import { cn } from "@/lib/utils";
import { listAlokasiItem } from "@/mocks/alokasi-item-store";
import { listAnggaran, totalAnggaran } from "@/mocks/anggaran";
import { listDonasi } from "@/mocks/donasi-store";
import { listDonatur } from "@/mocks/donatur-store";
import { listPenerima } from "@/mocks/penerima-store";
import { listProgres } from "@/mocks/progres-store";
import { getProyek, listProyek } from "@/mocks/proyek-store";

gsap.registerPlugin(ScrollTrigger);

interface ProgramDetailViewProps {
  programId: string;
}

const DEFAULT_THEME = {
  image: "/images/impact-community.jpg",
  tag: "Program Yayasan",
  surface: "#184c84",
  ambient: "rgba(95, 178, 228, 0.2)",
  pillBg: "rgba(255, 255, 255, 0.16)",
};

export function ProgramDetailView({ programId }: ProgramDetailViewProps) {
  const { org } = useOrg();
  const { toast } = useToast();
  const [selectedNominal, setSelectedNominal] = useState<number>(250_000);
  const pageRef = useRef<HTMLDivElement | null>(null);

  const proyek = getProyek(programId);

  useEffect(() => {
    const root = pageRef.current;
    if (!root || !proyek) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        root.querySelectorAll("[data-detail-hero]"),
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.1,
          ease: "power3.out",
        },
      );

      root.querySelectorAll<HTMLElement>("[data-detail-block]").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.68,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, [proyek]);
  const allProjects = listProyek();

  const rabItems = useMemo(
    () => (proyek ? listAnggaran(proyek.id) : []),
    [proyek],
  );
  const rabTotal = useMemo(
    () => (proyek ? totalAnggaran(proyek.id) : 0),
    [proyek],
  );
  const progresList = useMemo(
    () => (proyek ? listProgres(proyek.id) : []),
    [proyek],
  );
  const penerimaList = useMemo(
    () => (proyek ? listPenerima(proyek.id) : []),
    [proyek],
  );

  const relatedDonations = useMemo(() => {
    if (!proyek) return [];
    const donors = new Map(listDonatur().map((d) => [d.id, d]));
    return listDonasi()
      .filter(
        (d) => d.status !== "dikembalikan" && d.proyekIds.includes(proyek.id),
      )
      .slice(0, 6)
      .map((donasi) => {
        const donor = donors.get(donasi.donaturId);
        return {
          donasi,
          nama: donor?.anonim ? "Hamba Allah" : (donor?.nama ?? "Donatur"),
        };
      });
  }, [proyek]);

  const otherPrograms = useMemo(
    () => allProjects.filter((item) => item.id !== programId).slice(0, 3),
    [allProjects, programId],
  );

  const handleShare = () => {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    navigator.clipboard?.writeText(url);
    toast("Tautan program berhasil disalin.", "info");
  };

  if (!proyek) {
    return (
      <div className="flex min-h-dvh flex-col bg-neutral-0 text-neutral-800">
        <header className="mx-auto flex w-full max-w-[1140px] items-center justify-between px-4 py-5 sm:px-6">
          <Link
            href="/#program"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-sky-50 px-4 text-xs font-semibold text-primary-900 transition-colors hover:bg-sky-100"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Kembali ke Beranda
          </Link>
          <span className="font-heading text-sm font-semibold text-primary-900">
            {org.nama}
          </span>
        </header>

        <main className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center px-4 py-16 text-center">
          <h1 className="font-heading text-3xl font-semibold tracking-[-0.02em] text-primary-900">
            Program tidak ditemukan
          </h1>
          <p className="mt-3 text-sm leading-[1.6] text-pretty text-neutral-600">
            Program yang Anda cari mungkin sudah dipindahkan atau kode tautannya
            tidak sesuai. Anda dapat menelusuri program aktif lainnya di beranda.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/#program"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary-900 px-5 text-sm font-semibold text-neutral-0 transition-colors hover:bg-primary-700"
            >
              Lihat Daftar Program
            </Link>
            <Link
              href="/salurkan"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-sky-50 px-5 text-sm font-semibold text-primary-900 transition-colors hover:bg-sky-100"
            >
              Salurkan Dana Umum
            </Link>
          </div>
        </main>

        <ClosingFooter />
      </div>
    );
  }

  const theme = PROGRAM_CARD_THEMES[proyek.id] ?? DEFAULT_THEME;
  const statusMeta = projectStatusMeta[proyek.status];
  const isCompleted = proyek.status === "selesai";
  const progress = proyek.progress ?? 0;
  const estimasiTercapai = Math.round((proyek.anggaran * progress) / 100);
  const totalTeralokasiRab = rabItems.reduce((sum, item) => {
    const alokasi = listAlokasiItem(item.id).reduce(
      (acc, a) => acc + a.nominal,
      0,
    );
    return sum + alokasi;
  }, 0);
  const danaTerpetakan = Math.max(estimasiTercapai, totalTeralokasiRab);
  const persenTerpetakan =
    proyek.anggaran > 0
      ? Math.min(100, Math.round((danaTerpetakan / proyek.anggaran) * 100))
      : 0;
  const persenBar = isCompleted ? 100 : Math.max(persenTerpetakan, progress);

  return (
    <div ref={pageRef} className="min-h-dvh bg-neutral-0 text-neutral-800">
      {/* Minimal Sticky Top Navigation */}
      <header className="sticky top-0 z-30 bg-neutral-0/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/#program"
              className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full bg-sky-50 px-4 text-xs font-semibold text-primary-900 transition-colors hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <ArrowLeft className="size-3.5" aria-hidden />
              Kembali
            </Link>
            <span className="hidden text-xs font-medium text-neutral-500 sm:inline">
              {org.nama}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full bg-neutral-50 px-3.5 text-xs font-semibold text-primary-900 transition-colors hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Share2 className="size-3.5" aria-hidden />
              Bagikan
            </button>

            <Link
              href={
                isCompleted
                  ? "/salurkan"
                  : `/salurkan?proyek=${proyek.id}&nominal=${selectedNominal}`
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-900 px-4 text-xs font-semibold text-neutral-0 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              {isCompleted ? "Dukung Program Lain" : "Salurkan Donasi"}
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] px-4 pb-20 pt-6 sm:px-6 sm:pt-10">
        {/* Editorial Hero Header */}
        <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div data-detail-hero className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-accent-400 px-3.5 py-1 text-xs font-semibold text-primary-900">
                {theme.tag}
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                  isCompleted
                    ? "bg-success/12 text-success"
                    : "bg-sky-50 text-primary-700",
                )}
              >
                {isCompleted ? (
                  <CheckCircle2 className="size-3.5" aria-hidden />
                ) : null}
                {statusMeta.label}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600">
                <MapPin className="size-3.5 text-primary-500" aria-hidden />
                {proyek.lokasi}
              </span>
            </div>

            <h1 className="mt-4 font-heading text-3xl font-semibold leading-[1.1] tracking-[-0.02em] text-balance text-primary-900 sm:text-5xl">
              {proyek.judul}
            </h1>

            <p className="mt-4 max-w-[56ch] text-base leading-[1.65] text-pretty text-neutral-600">
              {proyek.deskripsi ?? proyek.tujuan}
            </p>

            {proyek.proposalRingkasan ? (
              <p className="mt-3 max-w-[56ch] rounded-2xl bg-sky-50/75 px-4 py-3 text-sm leading-[1.6] text-primary-900/90">
                {proyek.proposalRingkasan}
              </p>
            ) : null}

            {/* Quick Facts Row */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-neutral-50 px-4 py-3.5">
                <p className="text-[11px] font-medium text-neutral-600">
                  Target RAB
                </p>
                <p className="mt-1 font-sans text-lg font-semibold tabular-nums text-primary-900">
                  {formatRupiahCompact(proyek.anggaran)}
                </p>
              </div>
              <div className="rounded-2xl bg-neutral-50 px-4 py-3.5">
                <p className="text-[11px] font-medium text-neutral-600">
                  Target Selesai
                </p>
                <p className="mt-1 font-sans text-sm font-semibold tabular-nums text-primary-900">
                  {formatTanggal(proyek.targetSelesai)}
                </p>
              </div>
              <div className="col-span-2 rounded-2xl bg-neutral-50 px-4 py-3.5 sm:col-span-1">
                <p className="text-[11px] font-medium text-neutral-600">
                  Progres Lapangan
                </p>
                <p className="mt-1 font-sans text-lg font-semibold tabular-nums text-primary-900">
                  {isCompleted ? "100% Tuntas" : `${progress}%`}
                </p>
              </div>
            </div>
          </div>

          {/* Clean Editorial Photo + Light Architectural Funding Strip Below */}
          <div data-detail-hero className="space-y-4 lg:col-span-6">
            <div className="overflow-hidden rounded-[28px] bg-sky-50">
              <div className="aspect-[16/10] w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={theme.image}
                  alt={proyek.judul}
                  className="size-full object-cover"
                />
              </div>
            </div>

            <div className="rounded-[22px] border border-primary-100/90 bg-neutral-0 px-5 py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2 tabular-nums">
                  <span className="font-heading text-xl font-semibold text-primary-900">
                    {formatRupiahCompact(danaTerpetakan)}
                  </span>
                  <span className="text-xs text-neutral-600">
                    terpetakan dari {formatRupiahCompact(proyek.anggaran)}
                  </span>
                </div>

                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums",
                    isCompleted
                      ? "bg-success/10 text-success"
                      : "bg-sky-50 text-primary-700",
                  )}
                >
                  {isCompleted
                    ? "100% tuntas"
                    : progress > 0
                      ? `${progress}% berjalan`
                      : `${persenTerpetakan}% dialokasikan`}
                </span>
              </div>

              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-sky-100">
                <div
                  className={cn(
                    "h-full rounded-full transition-[width] duration-500",
                    isCompleted ? "bg-success" : "bg-primary-500",
                  )}
                  style={{ width: `${Math.max(persenBar, 4)}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Main 2-Column Body + Sticky Quick-Donate Panel */}
        <section className="mt-14 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Left Detailed Transparency Feed */}
          <div className="space-y-10 lg:col-span-8">
            {/* 1. Rincian Anggaran RAB */}
            <div
              data-detail-block
              className="rounded-[28px] bg-neutral-50/85 p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-full bg-primary-900 text-neutral-0">
                    <ClipboardList className="size-4" aria-hidden />
                  </span>
                  <div>
                    <h2 className="font-heading text-xl font-semibold tracking-[-0.015em] text-primary-900 sm:text-2xl">
                      Rincian Anggaran (RAB)
                    </h2>
                    <p className="text-xs text-neutral-600">
                      Setiap pos anggaran diverifikasi Pengurus sebelum
                      pencairan dana.
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-neutral-0 px-3.5 py-1.5 text-xs font-semibold tabular-nums text-primary-900">
                  Total {formatRupiah(rabTotal || proyek.anggaran)}
                </span>
              </div>

              {rabItems.length > 0 ? (
                <div className="mt-6 space-y-3">
                  {rabItems.map((item) => {
                    const allocated = listAlokasiItem(item.id).reduce(
                      (sum, a) => sum + a.nominal,
                      0,
                    );
                    const pct =
                      item.total > 0
                        ? Math.min(100, Math.round((allocated / item.total) * 100))
                        : 0;

                    return (
                      <div
                        key={item.id}
                        className="rounded-2xl bg-neutral-0 p-4 sm:p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <span className="inline-flex rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-primary-700">
                              {item.kategori}
                            </span>
                            <h3 className="mt-1.5 font-sans text-sm font-semibold text-primary-900 sm:text-base">
                              {item.uraian}
                            </h3>
                            <p className="mt-0.5 text-xs tabular-nums text-neutral-600">
                              {item.volume} {item.satuan} ×{" "}
                              {formatRupiah(item.hargaSatuan)}
                            </p>
                          </div>

                          <div className="text-right tabular-nums">
                            <p className="text-sm font-semibold text-primary-900 sm:text-base">
                              {formatRupiah(item.total)}
                            </p>
                            <p className="mt-0.5 text-xs text-neutral-600">
                              Teralokasi {formatRupiahCompact(allocated)} ({pct}
                              %)
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
                          <div
                            className="h-full rounded-full bg-primary-500"
                            style={{ width: `${Math.max(pct, allocated > 0 ? 4 : 0)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-5 rounded-2xl bg-neutral-0 p-5 text-sm leading-[1.6] text-neutral-600">
                  Anggaran senilai{" "}
                  <strong className="font-semibold text-primary-900">
                    {formatRupiah(proyek.anggaran)}
                  </strong>{" "}
                  telah dibukukan dan diaudit penuh sesuai laporan penutupan
                  program.
                </div>
              )}
            </div>

            {/* 2. Perkembangan Lapangan */}
            <div
              data-detail-block
              className="rounded-[28px] bg-neutral-50/85 p-6 sm:p-8"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-full bg-sky-400 text-primary-900">
                  <CalendarDays className="size-4" aria-hidden />
                </span>
                <div>
                  <h2 className="font-heading text-xl font-semibold tracking-[-0.015em] text-primary-900 sm:text-2xl">
                    Perkembangan Lapangan
                  </h2>
                  <p className="text-xs text-neutral-600">
                    Catatan berkala dari pelaksana program di wilayah tugas.
                  </p>
                </div>
              </div>

              {progresList.length > 0 ? (
                <ol className="mt-6 space-y-4">
                  {progresList.map((upd) => (
                    <li
                      key={upd.id}
                      className="rounded-2xl bg-neutral-0 p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold tabular-nums text-primary-900">
                          Progres {upd.persen}%
                        </span>
                        <span className="text-xs tabular-nums text-neutral-600">
                          {formatTanggal(upd.tanggal)} · {upd.pembuat}
                        </span>
                      </div>
                      <p className="mt-2.5 text-sm leading-[1.6] text-primary-900">
                        {upd.catatan}
                      </p>
                      {upd.kendala ? (
                        <p className="mt-2 rounded-xl bg-accent-400/18 px-3 py-2 text-xs leading-[1.55] text-primary-900">
                          <strong>Catatan lapangan:</strong> {upd.kendala}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="mt-5 rounded-2xl bg-neutral-0 p-5 text-sm leading-[1.6] text-neutral-600">
                  Program berada pada tahap{" "}
                  <strong className="font-semibold text-primary-900">
                    {statusMeta.label}
                  </strong>
                  . Pembaruan lapangan pertama akan dipublikasikan segera
                  setelah penyaluran dimulai
                  {proyek.targetMulai
                    ? ` (rencana mulai ${formatTanggal(proyek.targetMulai)})`
                    : ""}
                  .
                </div>
              )}
            </div>

            {/* 3. Penerima Manfaat */}
            <div
              data-detail-block
              className="rounded-[28px] bg-neutral-50/85 p-6 sm:p-8"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-full bg-success text-neutral-0">
                  <Users className="size-4" aria-hidden />
                </span>
                <div>
                  <h2 className="font-heading text-xl font-semibold tracking-[-0.015em] text-primary-900 sm:text-2xl">
                    Penerima Manfaat
                  </h2>
                  <p className="text-xs text-neutral-600">
                    Sasaran utama program: {proyek.tujuan}
                  </p>
                </div>
              </div>

              {penerimaList.length > 0 ? (
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {penerimaList.map((pm) => (
                    <div
                      key={pm.id}
                      className="rounded-2xl bg-neutral-0 px-4 py-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-primary-900">
                          {pm.nama}
                        </p>
                        <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-medium text-primary-700">
                          {pm.kategori}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-neutral-600">
                        {pm.lokasi}
                        {pm.catatan ? ` · ${pm.catatan}` : ""}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 rounded-2xl bg-neutral-0 p-4 text-sm text-neutral-600">
                  Pendataan penerima manfaat terverifikasi disiapkan bersama
                  mitra sekolah &amp; relawan di {proyek.lokasi}.
                </p>
              )}
            </div>

            {/* 4. Dukungan Donatur Terbaru */}
            <div
              data-detail-block
              className="rounded-[28px] bg-neutral-50/85 p-6 sm:p-8"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-full bg-accent-400 text-primary-900">
                  <HeartHandshake className="size-4" aria-hidden />
                </span>
                <div>
                  <h2 className="font-heading text-xl font-semibold tracking-[-0.015em] text-primary-900 sm:text-2xl">
                    Dukungan Donatur Terbaru
                  </h2>
                  <p className="text-xs text-neutral-600">
                    Identitas donatur anonim otomatis ditampilkan sebagai Hamba
                    Allah.
                  </p>
                </div>
              </div>

              {relatedDonations.length > 0 ? (
                <ul className="mt-5 space-y-2.5">
                  {relatedDonations.map(({ donasi, nama }) => (
                    <li
                      key={donasi.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-neutral-0 px-4 py-3.5"
                    >
                      <div>
                        <p className="text-sm font-semibold text-primary-900">
                          {nama}
                        </p>
                        <p className="text-xs text-neutral-600">
                          {formatTanggal(donasi.tanggal)}
                          {donasi.catatan ? ` · “${donasi.catatan}”` : ""}
                        </p>
                      </div>
                      <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold tabular-nums text-primary-900">
                        {formatRupiah(donasi.nominal)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 rounded-2xl bg-neutral-0 p-4 text-sm text-neutral-600">
                  Jadilah donatur pertama yang menggerakkan program ini melalui
                  penyaluran langsung di panel samping.
                </p>
              )}
            </div>
          </div>

          {/* Right Sticky Quick-Donate Panel */}
          <aside data-detail-hero className="lg:sticky lg:top-22 lg:col-span-4">
            <div className="rounded-[30px] bg-sky-50/85 p-6 sm:p-7">
              {isCompleted ? (
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-success px-3.5 py-1 text-xs font-semibold text-neutral-0">
                    <CheckCircle2 className="size-3.5" aria-hidden />
                    Program Tuntas 100%
                  </span>
                  <h2 className="mt-4 font-heading text-2xl font-semibold leading-[1.2] text-primary-900">
                    Terima kasih atas amanah yang telah ditunaikan.
                  </h2>
                  <p className="mt-2.5 text-sm leading-[1.6] text-neutral-600">
                    Seluruh paket bantuan pada program ini telah tersalurkan dan
                    dilaporkan tuntas pada {formatTanggal(proyek.targetSelesai)}.
                  </p>
                  <Link
                    href="/salurkan"
                    className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-primary-900 px-5 text-sm font-semibold text-neutral-0 transition-colors hover:bg-primary-700"
                  >
                    Dukung Program Aktif Lainnya
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              ) : (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.06em] text-primary-700">
                    Salurkan Dukungan
                  </p>
                  <p className="mt-2 font-heading text-3xl font-semibold tabular-nums text-primary-900">
                    {formatRupiahCompact(danaTerpetakan)}
                  </p>
                  <p className="mt-0.5 text-xs tabular-nums text-neutral-600">
                    {persenBar}% dari target {formatRupiah(proyek.anggaran)}
                  </p>

                  <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-neutral-0">
                    <div
                      className="h-full rounded-full bg-primary-500"
                      style={{ width: `${Math.max(persenBar, 4)}%` }}
                    />
                  </div>

                  {/* Quick Nominal Picker */}
                  <div className="mt-6">
                    <p className="text-xs font-semibold text-primary-900">
                      Pilih nominal cepat
                    </p>
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      {NOMINAL_PRESETS.slice(0, 4).map((preset) => {
                        const active = selectedNominal === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setSelectedNominal(preset)}
                            className={cn(
                              "min-h-[42px] rounded-full px-3 text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                              active
                                ? "bg-primary-900 text-neutral-0"
                                : "bg-neutral-0 text-primary-900 hover:bg-sky-100",
                            )}
                          >
                            {formatRupiah(preset)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dynamic Impact Note */}
                  <div className="mt-4 rounded-2xl bg-neutral-0 px-4 py-3 text-xs leading-[1.55] text-primary-900/90">
                    {getImpactMessage(selectedNominal)}
                  </div>

                  <Link
                    href={`/salurkan?proyek=${proyek.id}&nominal=${selectedNominal}`}
                    className="mt-5 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-primary-900 px-5 text-sm font-semibold text-neutral-0 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    Donasi {formatRupiah(selectedNominal)}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>

                  <div className="mt-4 flex items-start gap-2 text-[11px] leading-[1.5] text-neutral-600">
                    <ShieldCheck
                      className="mt-0.5 size-4 shrink-0 text-primary-500"
                      aria-hidden
                    />
                    <span>
                      100% dana dicatat sebagai dana terikat untuk{" "}
                      <strong className="font-semibold text-primary-900">
                        {proyek.judul}
                      </strong>{" "}
                      dengan tanda terima &amp; jejak audit internal.
                    </span>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </section>

        {/* Other Programs */}
        {otherPrograms.length > 0 ? (
          <section className="mt-20">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-heading text-2xl font-semibold tracking-[-0.015em] text-primary-900 sm:text-3xl">
                  Program Lainnya
                </h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Jelajahi inisiatif pendidikan, kesehatan, dan vokasi lainnya.
                </p>
              </div>
              <Link
                href="/#program"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 hover:text-primary-900"
              >
                Semua program
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              {otherPrograms.map((other) => {
                const otherTheme =
                  PROGRAM_CARD_THEMES[other.id] ?? DEFAULT_THEME;
                const otherProgress = other.progress ?? 0;

                return (
                  <Link
                    key={other.id}
                    href={`/program/${other.id}`}
                    className="group flex flex-col overflow-hidden rounded-[24px] bg-neutral-50 transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={otherTheme.image}
                        alt={other.judul}
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-accent-400 px-3 py-0.5 text-[11px] font-semibold text-primary-900">
                        {otherTheme.tag}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <p className="text-[11px] font-medium text-neutral-600">
                          {other.lokasi}
                        </p>
                        <h3 className="mt-1 font-heading text-lg font-semibold leading-[1.25] text-primary-900 group-hover:text-primary-700">
                          {other.judul}
                        </h3>
                      </div>

                      <div className="mt-4 flex items-center justify-between text-xs tabular-nums text-neutral-600">
                        <span className="font-semibold text-primary-900">
                          {formatRupiahCompact(other.anggaran)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-primary-700">
                          {other.status === "selesai"
                            ? "Tuntas"
                            : `${otherProgress}%`}
                          <ArrowRight className="size-3" aria-hidden />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}
      </main>

      <ClosingFooter />
    </div>
  );
}
