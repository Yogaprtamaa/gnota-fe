import { donasiSeed } from "@/mocks/donasi";
import type {
  Donasi,
  DonationStatus,
  FundClass,
  PaymentMethod,
} from "@/types/domain";

let donations: Donasi[] = donasiSeed.map((item) => ({
  ...item,
  proyekIds: [...item.proyekIds],
}));

function sortByDateDesc(items: Donasi[]): Donasi[] {
  return [...items].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
}

export function listDonasi(): Donasi[] {
  return sortByDateDesc(donations).map((item) => ({
    ...item,
    proyekIds: [...item.proyekIds],
  }));
}

export type NewDonasiInput = {
  donaturId: string;
  nominal: number;
  tanggal: string;
  metode: PaymentMethod;
  klasifikasi: FundClass;
  proyekIds?: string[];
  catatan?: string;
  buktiNama?: string;
};

export function addDonasi(input: NewDonasiInput): Donasi {
  const donasi: Donasi = {
    ...input,
    id: `dns-${crypto.randomUUID()}`,
    status: "tercatat",
    proyekIds: [...(input.proyekIds ?? [])],
  };
  donations = [donasi, ...donations];
  return donasi;
}

export function updateDonasiStatus(id: string, status: DonationStatus): void {
  donations = donations.map((item) =>
    item.id === id ? { ...item, status } : item,
  );
}

export function removeDonasi(id: string): void {
  donations = donations.filter((item) => item.id !== id);
}
