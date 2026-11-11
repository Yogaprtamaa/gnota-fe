import { updateProyek } from "@/mocks/proyek-store";
import type { ProgresUpdate, ProjectStatus } from "@/types/domain";

const seed: ProgresUpdate[] = [
  {
    id: "prg-01",
    proyekId: "prj-01",
    persen: 25,
    status: "berjalan",
    catatan: "Pencairan beasiswa tahap 1 dan pembagian seragam.",
    tanggal: "2026-03-15",
    pembuat: "Fajar Ramadhan",
  },
  {
    id: "prg-02",
    proyekId: "prj-01",
    persen: 45,
    status: "berjalan",
    catatan: "Pendampingan belajar bulan keempat berjalan.",
    kendala: "Dua anak asuh pindah domisili.",
    tanggal: "2026-06-20",
    pembuat: "Fajar Ramadhan",
  },
  {
    id: "prg-03",
    proyekId: "prj-01",
    persen: 62,
    status: "berjalan",
    catatan: "Tahap 4 diajukan, menunggu verifikasi keuangan.",
    tanggal: "2026-11-08",
    pembuat: "Fajar Ramadhan",
  },
  {
    id: "prg-04",
    proyekId: "prj-05",
    persen: 100,
    status: "selesai",
    catatan: "Seluruh paket tersalurkan dan laporan disetujui.",
    tanggal: "2026-09-05",
    pembuat: "Fajar Ramadhan",
  },
];

let progresData: ProgresUpdate[] = [...seed];

export function listProgres(proyekId: string): ProgresUpdate[] {
  return progresData
    .filter((item) => item.proyekId === proyekId)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
}

export function createProgres(input: {
  proyekId: string;
  persen: number;
  status: ProjectStatus;
  catatan: string;
  kendala?: string;
  pembuat: string;
}): ProgresUpdate {
  const item: ProgresUpdate = {
    ...input,
    id: `prg-${crypto.randomUUID().slice(0, 8)}`,
    tanggal: new Date().toISOString().slice(0, 10),
  };
  progresData = [item, ...progresData];
  updateProyek(input.proyekId, {
    progress: input.persen,
    status: input.status,
  });
  return item;
}
