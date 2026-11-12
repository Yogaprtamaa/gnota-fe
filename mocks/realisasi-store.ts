import type { Realisasi } from "@/types/domain";

const seed: Realisasi[] = [
  {
    id: "rlz-01",
    proyekId: "prj-01",
    anggaranItemId: "bgt-01",
    alokasiItemId: "ali-01",
    tanggal: "2026-11-08",
    nominal: 12_000_000,
    kategori: "Pendidikan",
    penerima: "40 anak asuh",
    uraian: "Pencairan beasiswa tahap 4",
    buktiNama: "transfer-beasiswa-tahap-4.pdf",
    status: "diusulkan",
    pencatat: "Nur Aini",
  },
  {
    id: "rlz-02",
    proyekId: "prj-01",
    anggaranItemId: "bgt-02",
    alokasiItemId: "ali-02",
    tanggal: "2026-10-12",
    nominal: 18_000_000,
    kategori: "Pendidikan",
    penerima: "40 anak asuh",
    uraian: "Pengadaan seragam tahap 2",
    buktiNama: "invoice-seragam-tahap-2.pdf",
    status: "diverifikasi",
    pencatat: "Fajar Ramadhan",
    verifikator: "Nur Aini",
    catatanVerifikasi: "Bukti dan penerima sesuai.",
  },
  {
    id: "rlz-03",
    proyekId: "prj-05",
    anggaranItemId: undefined,
    tanggal: "2026-08-20",
    nominal: 45_000_000,
    kategori: "Bencana",
    penerima: "500 keluarga",
    uraian: "Distribusi 500 paket sembako",
    buktiNama: "distribusi-sembako-cianjur.pdf",
    status: "dibukukan",
    pencatat: "Nur Aini",
    verifikator: "Hadi Pranoto",
    catatanVerifikasi: "Sesuai laporan akhir.",
  },
  {
    id: "rlz-04",
    proyekId: "prj-01",
    anggaranItemId: "bgt-03",
    alokasiItemId: "ali-03",
    tanggal: "2026-11-02",
    nominal: 6_000_000,
    kategori: "Pendampingan",
    penerima: "Tim pendamping",
    uraian: "Honor pendamping bulan Oktober",
    buktiNama: "honor-oktober.pdf",
    status: "perlu_perbaikan",
    pencatat: "Fajar Ramadhan",
    verifikator: "Nur Aini",
    catatanVerifikasi: "Lampiran daftar hadir belum diunggah.",
  },
];

let realisasiData: Realisasi[] = [...seed];

export function listRealisasi(proyekId?: string): Realisasi[] {
  const items = proyekId
    ? realisasiData.filter((item) => item.proyekId === proyekId)
    : realisasiData;
  return [...items];
}

export function createRealisasi(
  input: Omit<Realisasi, "id" | "status">,
): Realisasi {
  const item: Realisasi = {
    ...input,
    id: `rlz-${crypto.randomUUID().slice(0, 8)}`,
    status: "diusulkan",
  };
  realisasiData = [item, ...realisasiData];
  return item;
}

export function setStatusRealisasi(
  id: string,
  status: Realisasi["status"],
  verifikator?: string,
  catatanVerifikasi?: string,
): void {
  realisasiData = realisasiData.map((item) =>
    item.id === id ? { ...item, status, verifikator, catatanVerifikasi } : item,
  );
}

export function totalRealisasi(proyekId: string): number {
  return listRealisasi(proyekId)
    .filter((item) =>
      ["diverifikasi", "disetujui", "dibukukan", "terkunci"].includes(
        item.status,
      ),
    )
    .reduce((sum, item) => sum + item.nominal, 0);
}
