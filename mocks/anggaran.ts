import type { AnggaranItem } from "@/types/domain";

const seed: AnggaranItem[] = [
  {
    id: "bgt-01",
    proyekId: "prj-01",
    kategori: "Pendidikan",
    uraian: "Biaya sekolah 40 anak",
    volume: 40,
    satuan: "anak",
    hargaSatuan: 2_500_000,
    total: 100_000_000,
  },
  {
    id: "bgt-02",
    proyekId: "prj-01",
    kategori: "Pendidikan",
    uraian: "Seragam dan perlengkapan",
    volume: 40,
    satuan: "paket",
    hargaSatuan: 1_000_000,
    total: 40_000_000,
  },
  {
    id: "bgt-03",
    proyekId: "prj-01",
    kategori: "Pendampingan",
    uraian: "Pendampingan belajar satu tahun",
    volume: 12,
    satuan: "bulan",
    hargaSatuan: 5_000_000,
    total: 60_000_000,
  },
  {
    id: "bgt-04",
    proyekId: "prj-01",
    kategori: "Operasional",
    uraian: "Transport dan administrasi",
    volume: 1,
    satuan: "paket",
    hargaSatuan: 40_000_000,
    total: 40_000_000,
  },
  {
    id: "bgt-05",
    proyekId: "prj-02",
    kategori: "Renovasi",
    uraian: "Material bangunan",
    volume: 1,
    satuan: "paket",
    hargaSatuan: 60_000_000,
    total: 60_000_000,
  },
  {
    id: "bgt-06",
    proyekId: "prj-02",
    kategori: "Renovasi",
    uraian: "Upah tukang",
    volume: 1,
    satuan: "paket",
    hargaSatuan: 25_000_000,
    total: 25_000_000,
  },
  {
    id: "bgt-07",
    proyekId: "prj-03",
    kategori: "Kesehatan",
    uraian: "Obat dan habis pakai",
    volume: 1,
    satuan: "paket",
    hargaSatuan: 60_000_000,
    total: 60_000_000,
  },
  {
    id: "bgt-08",
    proyekId: "prj-03",
    kategori: "Kesehatan",
    uraian: "Alat medis dasar",
    volume: 1,
    satuan: "paket",
    hargaSatuan: 50_000_000,
    total: 50_000_000,
  },
  {
    id: "bgt-09",
    proyekId: "prj-03",
    kategori: "Operasional",
    uraian: "Honor tenaga medis",
    volume: 4,
    satuan: "bulan",
    hargaSatuan: 10_000_000,
    total: 40_000_000,
  },
  {
    id: "bgt-10",
    proyekId: "prj-04",
    kategori: "Pelatihan",
    uraian: "Materi dan instruktur",
    volume: 1,
    satuan: "paket",
    hargaSatuan: 45_000_000,
    total: 45_000_000,
  },
  {
    id: "bgt-11",
    proyekId: "prj-04",
    kategori: "Peralatan",
    uraian: "Peralatan praktik",
    volume: 1,
    satuan: "paket",
    hargaSatuan: 15_000_000,
    total: 15_000_000,
  },
];

let anggaranData: AnggaranItem[] = [...seed];

export function listAnggaran(proyekId?: string): AnggaranItem[] {
  const items = proyekId
    ? anggaranData.filter((item) => item.proyekId === proyekId)
    : anggaranData;
  return [...items];
}

export function createAnggaran(
  input: Omit<AnggaranItem, "id" | "total">,
): AnggaranItem {
  const item: AnggaranItem = {
    ...input,
    id: `bgt-${crypto.randomUUID().slice(0, 8)}`,
    total: input.volume * input.hargaSatuan,
  };
  anggaranData = [item, ...anggaranData];
  return item;
}

export function removeAnggaran(id: string): void {
  anggaranData = anggaranData.filter((item) => item.id !== id);
}

export function totalAnggaran(proyekId: string): number {
  return listAnggaran(proyekId).reduce((sum, item) => sum + item.total, 0);
}
