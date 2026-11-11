import { donasiSeed } from "@/mocks/donasi";
import type { Donasi } from "@/types/domain";
import { proyekSeed } from "@/mocks/proyek";
import type { ProjectStatus } from "@/types/domain";

export type MonthlyDonation = {
  label: string;
  value: number;
};

const monthLabels = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export function monthlyDonations(
  donations: Donasi[] = donasiSeed,
): MonthlyDonation[] {
  const totals = new Array(12).fill(0) as number[];

  for (const donasi of donations) {
    const month = new Date(donasi.tanggal).getMonth();
    totals[month] += donasi.nominal;
  }

  const first = donations
    .map((item) => new Date(item.tanggal).getMonth())
    .reduce((min, month) => Math.min(min, month), 11);

  return totals
    .slice(first, first + 6)
    .map((value, index) => ({
      label: monthLabels[first + index],
      value,
    }));
}

export type ProjectBreakdown = {
  completed: number;
  running: number;
  waiting: number;
  other: number;
  total: number;
};

const waitingStatuses: ProjectStatus[] = [
  "diajukan",
  "dalam_verifikasi",
  "laporan_diajukan",
];

export function projectBreakdown(): ProjectBreakdown {
  const completed = proyekSeed.filter(
    (item) => item.status === "selesai",
  ).length;
  const running = proyekSeed.filter((item) => item.status === "berjalan").length;
  const waiting = proyekSeed.filter((item) =>
    waitingStatuses.includes(item.status),
  ).length;
  const total = proyekSeed.length;

  return {
    completed,
    running,
    waiting,
    other: total - completed - running - waiting,
    total,
  };
}
