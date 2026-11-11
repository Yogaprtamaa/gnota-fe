"use client";

import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  FolderKanban,
  HandCoins,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { useRole } from "@/components/layout/role-context";
import { DonationBars } from "@/components/dashboard/donation-bars";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { monthlyDonations, projectBreakdown } from "@/lib/analytics";
import { ringkasanDana } from "@/lib/keuangan";
import { can } from "@/lib/permissions";
import { formatRupiah, formatRupiahCompact, formatTanggal } from "@/lib/format";
import { donationStatusMeta, projectStatusMeta } from "@/lib/status";
import { cn } from "@/lib/utils";
import { listApprovalMenunggu } from "@/mocks/approval-store";
import { listDonasi } from "@/mocks/donasi-store";
import { listDonatur } from "@/mocks/donatur-store";
import { listProyek } from "@/mocks/proyek-store";
import { listRealisasi } from "@/mocks/realisasi-store";
import type { Donasi, ProjectStatus } from "@/types/domain";

const waitingStatuses: ProjectStatus[] = [
  "diajukan",
  "dalam_verifikasi",
  "laporan_diajukan",
];

const avatarTiles = [
  "bg-primary-100 text-primary-900",
  "bg-sky-100 text-primary-700",
  "bg-accent-400/25 text-primary-900",
  "bg-success/10 text-success",
];

const projectTiles = [
  "bg-primary-50 text-primary-700",
  "bg-sky-100 text-primary-500",
  "bg-accent-400/25 text-warning",
  "bg-neutral-100 text-neutral-800",
];

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function DashboardView() {
  const { role } = useRole();
  const proyekSeed = listProyek();
  const donations = listDonasi();
  const donors = listDonatur();
  const donaturMap = new Map(donors.map((item) => [item.id, item]));
  const donaturName = (row: Donasi) => {
    const donatur = donaturMap.get(row.donaturId);
    if (!donatur) return "Tidak diketahui";
    return donatur.anonim ? "Hamba Allah" : donatur.nama;
  };

  const totalDonasi = donations.reduce((sum, item) => sum + item.nominal, 0);
  const verifiedCount = donations.filter(
    (item) => item.status !== "tercatat" && item.status !== "dikembalikan",
  ).length;
  const pendingCount = donations.filter(
    (item) => item.status === "tercatat",
  ).length;
  const monthly = monthlyDonations(donations);
  const waiting = proyekSeed.filter((item) =>
    waitingStatuses.includes(item.status),
  );
  const nextProject = waiting[0];
  const recentProjects = proyekSeed.slice(0, 4);
  const recentDonations = donations.slice(0, 4);
  const pendingApprovals = listApprovalMenunggu();
  const pendingRealisasi = listRealisasi().filter(
    (item) => item.status === "diusulkan",
  );
  const breakdown = projectBreakdown();
  const dana = ringkasanDana();
  const dataBelumLengkap = proyekSeed.filter(
    (item) => !item.picId || !item.deskripsi,
  );
  const myProjects = proyekSeed.filter((item) => item.picId === "usr-pelaksana");
  const primaryHref =
    role === "keuangan"
      ? "/donasi/baru"
      : role === "pengurus"
        ? "/persetujuan"
        : role === "pelaksana"
          ? "/proyek"
          : role === "auditor"
            ? "/audit"
            : "/proyek/baru";
  const primaryLabel =
    role === "keuangan"
      ? "Catat donasi"
      : role === "pengurus"
        ? "Buka persetujuan"
        : role === "pelaksana"
          ? "Proyek saya"
          : role === "auditor"
            ? "Buka audit"
            : "Buat proyek";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4 px-1">
        <div>
          <h1 className="text-[32px] font-semibold tracking-tight text-primary-900 sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            {role === "pengurus"
              ? "Tinjau pengajuan dan pantau proyek yang menunggu keputusan."
              : role === "keuangan"
                ? "Pantau penerimaan, realisasi, dan rekonsiliasi dana."
                : role === "pelaksana"
                  ? "Pantau proyek yang ditugaskan dan perbarui progres."
                  : role === "auditor"
                    ? "Akses baca dan ekspor jejak audit tanpa mengubah data."
                    : "Pantau kelengkapan data, proyek, dan antrean persetujuan."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={primaryHref}
            className={cn(buttonVariants({ variant: "primary" }), "h-11 px-5")}
          >
            <Plus className="size-4" aria-hidden />
            {primaryLabel}
          </Link>
          <Link
            href="/proyek"
            className={cn(
              buttonVariants({ variant: "secondary" }),
              "h-11 border-neutral-100 bg-neutral-0 px-5 text-primary-900 hover:border-primary-500",
            )}
          >
            Lihat proyek
          </Link>
        </div>
      </div>

      {role === "pengurus" ? (
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-semibold text-primary-900">
                Antrean keputusan Anda
              </h2>
              <p className="mt-1 text-sm text-neutral-600">
                {pendingApprovals.length} pengajuan menunggu keputusan.
              </p>
            </div>
            <Link
              href="/persetujuan"
              className="text-sm font-medium text-primary-500 hover:text-primary-700"
            >
              Lihat semua →
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-neutral-100">
            {pendingApprovals.slice(0, 3).map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-primary-900">{item.judul}</p>
                  <p className="text-xs text-neutral-600">{item.pemohon}</p>
                </div>
                <Badge tone="warning">Menunggu</Badge>
              </li>
            ))}
            {pendingApprovals.length === 0 ? (
              <li className="py-3 text-sm text-neutral-600">
                Tidak ada pengajuan menunggu.
              </li>
            ) : null}
          </ul>
        </Card>
      ) : null}

      {role === "keuangan" ? (
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-semibold text-primary-900">
                Ringkasan dana
              </h2>
              <p className="mt-1 text-sm text-neutral-600">
                {pendingRealisasi.length} realisasi menunggu verifikasi ·{" "}
                {pendingCount} donasi menunggu verifikasi.
              </p>
            </div>
            <Link
              href="/keuangan"
              className="text-sm font-medium text-primary-500 hover:text-primary-700"
            >
              Buka keuangan →
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-neutral-50 p-4">
              <p className="text-xs text-neutral-600">Saldo terikat</p>
              <p className="mt-1 font-semibold tabular-nums text-primary-900">
                {formatRupiah(dana.terikat.saldo)}
              </p>
            </div>
            <div className="rounded-2xl bg-neutral-50 p-4">
              <p className="text-xs text-neutral-600">Saldo tidak terikat</p>
              <p className="mt-1 font-semibold tabular-nums text-primary-900">
                {formatRupiah(dana.tidak_terikat.saldo)}
              </p>
            </div>
            <div className="rounded-2xl bg-neutral-50 p-4">
              <p className="text-xs text-neutral-600">Dana abadi</p>
              <p className="mt-1 font-semibold tabular-nums text-primary-900">
                {formatRupiah(dana.dana_abadi.saldo)}
              </p>
            </div>
          </div>
        </Card>
      ) : null}

      {role === "pelaksana" ? (
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-semibold text-primary-900">
                Proyek yang ditugaskan
              </h2>
              <p className="mt-1 text-sm text-neutral-600">
                {myProjects.length} proyek menjadi tanggung jawab Anda.
              </p>
            </div>
            <Link
              href="/proyek"
              className="text-sm font-medium text-primary-500 hover:text-primary-700"
            >
              Semua proyek →
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-neutral-100">
            {myProjects.slice(0, 3).map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <Link
                    href={`/proyek/${item.id}`}
                    className="text-sm font-medium text-primary-900 hover:text-primary-700"
                  >
                    {item.judul}
                  </Link>
                  <p className="text-xs text-neutral-600">
                    Progres {item.progress ?? 0}% · {projectStatusMeta[item.status].label}
                  </p>
                </div>
                <Link
                  href={`/proyek/${item.id}`}
                  className="text-sm font-medium text-primary-500"
                >
                  Perbarui →
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {role === "administrator" && dataBelumLengkap.length > 0 ? (
        <Card className="border-warning/40 bg-warning/5 p-5 sm:p-6">
          <h2 className="font-heading text-lg font-semibold text-primary-900">
            Data proyek perlu dilengkapi
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            {dataBelumLengkap.length} proyek belum memiliki PIC atau deskripsi.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {dataBelumLengkap.slice(0, 4).map((item) => (
              <li key={item.id}>
                <Link
                  href={`/proyek/${item.id}/ubah`}
                  className="inline-block rounded-full bg-neutral-0 px-3 py-1.5 text-xs font-medium text-primary-700"
                >
                  {item.judul}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {can.readOnly(role) ? (
        <Card className="p-4 text-sm text-neutral-800">
          Mode Auditor: seluruh data hanya baca. Gunakan menu Audit untuk
          mengekspor jejak perubahan.
        </Card>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          featured
          title="Total donasi tercatat"
          value={formatRupiahCompact(totalDonasi)}
          badgeText={`${donations.length} transaksi`}
          hint="di sesi demo ini"
        />
        <StatCard
          title="Proyek selesai"
          value={String(breakdown.completed)}
          badgeText="Selesai"
          badgeTone="success"
          href="/proyek"
        />
        <StatCard
          title="Proyek berjalan"
          value={String(breakdown.running)}
          badgeText="Aktif"
          badgeTone="info"
          href="/proyek"
        />
        <StatCard
          title="Menunggu persetujuan"
          value={String(
            role === "pengurus" ? pendingApprovals.length : breakdown.waiting,
          )}
          badgeText="Perlu tindakan"
          badgeTone="warning"
          href="/proyek"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="flex flex-col p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-semibold text-primary-900">
                Donasi per bulan
              </h2>
              <p className="mt-1 text-xs text-neutral-600">
                {monthly.length} bulan terakhir · data demo
              </p>
            </div>
            <p className="text-sm font-medium tabular-nums text-primary-900">
              {formatRupiahCompact(
                monthly.reduce((sum, item) => sum + item.value, 0),
              )}
            </p>
          </div>
          <div className="mt-5 flex-1">
            <DonationBars data={monthly} />
          </div>
        </Card>

        <Card className="flex flex-col p-6 lg:col-span-3">
          <div className="flex items-center gap-2">
            <CalendarClock className="size-4 text-primary-500" aria-hidden />
            <h2 className="font-heading text-lg font-semibold text-primary-900">
              Pengingat
            </h2>
          </div>

          {nextProject ? (
            <>
              <div className="mt-5 flex-1">
                <p className="font-heading text-xl font-semibold leading-snug text-primary-900">
                  {nextProject.judul}
                </p>
                <p className="mt-2 text-sm text-neutral-600">
                  Target{" "}
                  <span className="text-primary-900">
                    {formatTanggal(nextProject.targetSelesai)}
                  </span>
                </p>
                <p className="mt-1 text-xs text-neutral-600">
                  {projectStatusMeta[nextProject.status].label} ·{" "}
                  {nextProject.lokasi}
                </p>
                {waiting.length > 1 ? (
                  <Link
                    href="/proyek"
                    className="mt-2 inline-block text-xs font-medium text-primary-500 hover:text-primary-700"
                  >
                    +{waiting.length - 1} antrean lainnya
                  </Link>
                ) : null}
              </div>
              <Link
                href={`/proyek/${nextProject.id}`}
                className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary-700 text-sm font-medium text-neutral-0 transition-colors hover:bg-primary-900"
              >
                <ArrowRight className="size-4" aria-hidden />
                Buka proyek
              </Link>
            </>
          ) : (
            <div className="mt-5 flex flex-1 flex-col">
              <p className="text-sm text-neutral-600">
                Tidak ada proyek yang menunggu tindakan.
              </p>
            </div>
          )}
        </Card>

        <Card className="flex flex-col p-6 lg:col-span-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-semibold text-primary-900">
              Proyek
            </h2>
            <Link
              href="/proyek"
              className="rounded-full border border-neutral-100 px-3 py-1.5 text-xs font-medium text-primary-900 transition-colors hover:border-primary-500"
            >
              Lihat
            </Link>
          </div>

          <ul className="mt-4 flex-1 space-y-0.5">
            {recentProjects.map((proyek, index) => (
              <li key={proyek.id}>
                <Link
                  href={`/proyek/${proyek.id}`}
                  className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-neutral-50"
                >
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-xl",
                      projectTiles[index % projectTiles.length],
                    )}
                  >
                    <FolderKanban className="size-[18px]" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-primary-900">
                      {proyek.judul}
                    </p>
                    <p className="text-xs text-neutral-600">
                      Target {formatTanggal(proyek.targetSelesai)} ·{" "}
                      {projectStatusMeta[proyek.status].label}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="flex flex-col p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-semibold text-primary-900">
              Donasi terbaru
            </h2>
            <Link
              href="/donasi"
              className="rounded-full border border-neutral-100 px-3 py-1.5 text-xs font-medium text-primary-900 transition-colors hover:border-primary-500"
            >
              Lihat semua
            </Link>
          </div>

          <ul className="mt-4 flex-1 space-y-0.5">
            {recentDonations.length > 0 ? (
              recentDonations.map((donasi, index) => {
                const meta = donationStatusMeta[donasi.status];
                const name = donaturName(donasi);
                return (
                  <li
                    key={donasi.id}
                    className="flex items-center gap-3 rounded-xl px-2 py-2.5"
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                        avatarTiles[index % avatarTiles.length],
                      )}
                    >
                      {name === "Hamba Allah" ? "HA" : initials(name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-primary-900">
                        {name}
                      </p>
                      <p className="text-xs text-neutral-600">
                        {formatRupiahCompact(donasi.nominal)} ·{" "}
                        {formatTanggal(donasi.tanggal)}
                      </p>
                    </div>
                    <Badge tone={meta.tone} size="sm">
                      {meta.label}
                    </Badge>
                  </li>
                );
              })
            ) : (
              <li className="py-6 text-sm text-neutral-600">
                Belum ada donasi.
              </li>
            )}
          </ul>
        </Card>

      </div>
    </div>
  );
}
