"use client";

import Link from "next/link";
import { ArrowUpRight, Calendar, Check, Sparkles, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SlideOverDrawer } from "@/components/ui/slide-over-drawer";
import { cn } from "@/lib/utils";
import {
  RATING_CONFIG,
  formatRupiah,
  getDonaturDetailPath,
  getDonaturInitials,
  getKehadiranTone,
  type DonaturItem,
  type RatingDonatur,
} from "@/components/donatur/donatur-config";

interface DonaturDetailDrawerProps {
  donatur: DonaturItem | null;
  onClose: () => void;
  onUpdateRating: (donatur: DonaturItem, ratingBaru: RatingDonatur) => void;
}

export function DonaturDetailDrawer({
  donatur,
  onClose,
  onUpdateRating,
}: DonaturDetailDrawerProps) {
  const jumlahHadir = donatur
    ? donatur.riwayatEvent.filter((ev) => ev.statusKehadiran === "Hadir").length
    : 0;

  return (
    <SlideOverDrawer
      open={donatur !== null}
      onClose={onClose}
      title={donatur?.nama ?? "Detail Donatur"}
      closeLabel="Tutup panel detail donatur"
      leading={
        donatur ? (
          <div
            aria-hidden="true"
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-700 font-heading text-sm font-bold text-neutral-0 shadow-sm"
          >
            {getDonaturInitials(donatur.nama)}
          </div>
        ) : null
      }
      badge={
        donatur ? (
          <Badge tone={RATING_CONFIG[donatur.rating].tone}>
            {RATING_CONFIG[donatur.rating].label}
          </Badge>
        ) : null
      }
      subtitle={
        donatur ? (
          <p className="truncate">
            <span className="font-mono font-medium text-neutral-800">
              {donatur.id}
            </span>{" "}
            · {donatur.kategori}
          </p>
        ) : null
      }
      footer={
        donatur ? (
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-primary-100 bg-neutral-0 px-4 text-xs font-semibold text-primary-900 transition-colors hover:border-sky-200 hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              Tutup
            </button>

            <Link
              href={getDonaturDetailPath(donatur.id)}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-primary-500 px-4 text-xs font-semibold text-neutral-0 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-1"
            >
              <span>Buka Halaman Histori Penuh</span>
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        ) : null
      }
    >
      {donatur ? (
        <div className="space-y-5">
          {/* Ringkasan metrik donatur */}
          <section
            aria-label="Ringkasan donasi dan partisipasi"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            <div className="rounded-2xl border border-primary-100 bg-primary-50/60 p-4">
              <div className="flex items-center gap-1.5 text-xs font-medium text-primary-700">
                <Wallet aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Total Donasi Tercatat</span>
              </div>
              <p className="mt-1.5 text-xl font-bold text-primary-900 tabular-nums">
                {formatRupiah(donatur.totalDonasi)}
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-100 bg-neutral-50/80 p-4">
              <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-600">
                <Calendar aria-hidden="true" className="h-3.5 w-3.5 text-primary-500" />
                <span>Partisipasi Event</span>
              </div>
              <p className="mt-1.5 text-xl font-bold text-primary-900 tabular-nums">
                {donatur.riwayatEvent.length} Event
              </p>
              <p className="mt-0.5 text-xs text-neutral-600 tabular-nums">
                {jumlahHadir} kehadiran terkonfirmasi
              </p>
            </div>
          </section>

          {/* Klasifikasi rating & kontrol ubah cepat */}
          <section aria-label="Klasifikasi dan pembaruan rating" className="space-y-3">
            <div className="rounded-2xl border border-neutral-100 bg-neutral-0 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-600">
                <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-primary-500" />
                <span>Catatan Rating Saat Ini</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-800">
                {donatur.catatanRating}
              </p>

              <div className="mt-4 border-t border-neutral-100 pt-3.5">
                <p className="mb-2 text-xs font-medium text-primary-900">
                  Ubah Tier Rating Secara Langsung
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {(["A", "B", "C"] as const).map((tier) => {
                    const meta = RATING_CONFIG[tier];
                    const isActive = donatur.rating === tier;

                    return (
                      <button
                        key={tier}
                        type="button"
                        aria-pressed={isActive}
                        aria-label={`Set ${donatur.nama} ke ${meta.label}`}
                        onClick={() => onUpdateRating(donatur, tier)}
                        className={cn(
                          "flex min-h-11 items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                          isActive
                            ? "border-primary-500 bg-primary-50/80"
                            : "border-neutral-100 bg-neutral-0 hover:border-sky-200 hover:bg-sky-50/50",
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "h-2.5 w-2.5 shrink-0 rounded-full",
                              meta.dotClassName,
                            )}
                          />
                          <div className="min-w-0">
                            <p
                              className={cn(
                                "text-sm leading-tight",
                                isActive
                                  ? "font-semibold text-primary-900"
                                  : "font-medium text-neutral-800",
                              )}
                            >
                              {meta.label}
                            </p>
                            <p className="mt-0.5 text-xs text-neutral-600">
                              {meta.shortDesc}
                            </p>
                          </div>
                        </div>

                        {isActive ? (
                          <Check
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-primary-700"
                            strokeWidth={2.2}
                          />
                        ) : (
                          <span className="shrink-0 text-xs font-medium text-neutral-600">
                            Pilih
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Riwayat event donatur */}
          <section aria-label="Riwayat keterlibatan event" className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                Riwayat Keterlibatan Event
              </h3>
              <span className="text-xs text-neutral-600 tabular-nums">
                {donatur.riwayatEvent.length} catatan
              </span>
            </div>

            {donatur.riwayatEvent.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-primary-100 bg-sky-50/40 px-4 py-6 text-center text-xs text-neutral-600">
                Belum ada riwayat kehadiran event untuk donatur ini.
              </div>
            ) : (
              <ul className="space-y-2.5">
                {donatur.riwayatEvent.map((ev) => (
                  <li
                    key={`${donatur.id}-${ev.id}`}
                    className="rounded-2xl border border-neutral-100 bg-neutral-0 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] font-medium text-neutral-600 tabular-nums">
                          {ev.id} · {ev.tanggal}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold leading-snug text-primary-900">
                          {ev.namaEvent}
                        </p>
                        <p className="mt-0.5 text-xs text-neutral-600">
                          {ev.peran}
                        </p>
                      </div>

                      <Badge tone={getKehadiranTone(ev.statusKehadiran)}>
                        {ev.statusKehadiran}
                      </Badge>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-2.5 text-xs">
                      <span className="text-neutral-600">Kontribusi event</span>
                      <span className="font-semibold text-primary-900 tabular-nums">
                        {formatRupiah(ev.kontribusi)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : null}
    </SlideOverDrawer>
  );
}