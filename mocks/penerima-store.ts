import type { PenerimaManfaat } from "@/types/domain";

const seed: PenerimaManfaat[] = [
  {
    id: "pm-01",
    proyekId: "prj-01",
    nama: "Aisyah Nur Fadilah",
    kategori: "Anak asuh",
    lokasi: "Bandung",
    kontak: "0812-1111-0001",
    catatan: "Kelas 5 SD",
  },
  {
    id: "pm-02",
    proyekId: "prj-01",
    nama: "Rizky Maulana",
    kategori: "Anak asuh",
    lokasi: "Cimahi",
    kontak: "0812-1111-0002",
    catatan: "Kelas 2 SMP",
  },
  {
    id: "pm-03",
    proyekId: "prj-01",
    nama: "Siti Halimah",
    kategori: "Anak asuh",
    lokasi: "Bandung Barat",
    catatan: "Kelas 1 SMA",
  },
  {
    id: "pm-04",
    proyekId: "prj-03",
    nama: "Desa Sukamaju",
    kategori: "Komunitas",
    lokasi: "Nusa Tenggara Timur",
    catatan: "Sekitar 1.200 jiwa",
  },
  {
    id: "pm-05",
    proyekId: "prj-05",
    nama: "Keluarga terdampak Cianjur",
    kategori: "Kelompok",
    lokasi: "Cianjur",
    catatan: "500 keluarga",
  },
];

let penerimaData: PenerimaManfaat[] = [...seed];

export function listPenerima(proyekId?: string): PenerimaManfaat[] {
  const items = proyekId
    ? penerimaData.filter((item) => item.proyekId === proyekId)
    : penerimaData;
  return [...items];
}

export function createPenerima(
  input: Omit<PenerimaManfaat, "id">,
): PenerimaManfaat {
  const item: PenerimaManfaat = {
    ...input,
    id: `pm-${crypto.randomUUID().slice(0, 8)}`,
  };
  penerimaData = [item, ...penerimaData];
  return item;
}

export function removePenerima(id: string): void {
  penerimaData = penerimaData.filter((item) => item.id !== id);
}
