import type { Alokasi } from "@/types/domain";

const seed: Alokasi[] = [
  {
    id: "alc-01",
    donasiId: "dns-01",
    proyekId: "prj-01",
    nominal: 80_000_000,
    persenDariDonasi: 80,
    catatan: "Alokasi tahap 1 untuk biaya sekolah & pendampingan.",
    tanggal: "2026-01-22",
    status: "disetujui",
    dibuatOleh: "Sari Wulandari",
  },
  {
    id: "alc-02",
    donasiId: "dns-01",
    proyekId: "prj-01",
    nominal: 20_000_000,
    persenDariDonasi: 20,
    catatan: "Alokasi sisa 20% untuk seragam dan perlengkapan.",
    tanggal: "2026-02-01",
    status: "disetujui",
    dibuatOleh: "Sari Wulandari",
  },
  {
    id: "alc-03",
    donasiId: "dns-03",
    proyekId: "prj-03",
    nominal: 40_000_000,
    persenDariDonasi: 53,
    catatan: "Alokasi parsial (53%) dari dana terikat; sisa 47% dapat dialokasikan ke proyek lain yang relevan.",
    tanggal: "2026-03-02",
    status: "disetujui",
    dibuatOleh: "Sari Wulandari",
  },
  {
    id: "alc-04",
    donasiId: "dns-02",
    proyekId: "prj-02",
    nominal: 5_000_000,
    persenDariDonasi: 100,
    tanggal: "2026-11-07",
    status: "diusulkan",
    dibuatOleh: "Sari Wulandari",
  },
];

let alokasiData: Alokasi[] = [...seed];

export function listAlokasi(proyekId?: string): Alokasi[] {
  const items = proyekId
    ? alokasiData.filter((item) => item.proyekId === proyekId)
    : alokasiData;
  return [...items];
}

export function createAlokasi(
  input: Omit<Alokasi, "id" | "status" | "tanggal">,
): Alokasi {
  const item: Alokasi = {
    ...input,
    id: `alc-${crypto.randomUUID().slice(0, 8)}`,
    tanggal: new Date().toISOString().slice(0, 10),
    status: "diusulkan",
  };
  alokasiData = [item, ...alokasiData];
  return item;
}

export function setStatusAlokasi(
  id: string,
  status: Alokasi["status"],
): void {
  alokasiData = alokasiData.map((item) =>
    item.id === id ? { ...item, status } : item,
  );
}

export function totalAlokasi(donasiId: string): number {
  return alokasiData
    .filter((item) => item.donasiId === donasiId && item.status === "disetujui")
    .reduce((sum, item) => sum + item.nominal, 0);
}

export function totalAlokasiProyek(proyekId: string): number {
  return alokasiData
    .filter(
      (item) =>
        item.proyekId === proyekId &&
        (item.status === "disetujui" || item.status === "diusulkan"),
    )
    .reduce((sum, item) => sum + item.nominal, 0);
}
