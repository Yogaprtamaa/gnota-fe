import type { DokumenProyek } from "@/types/domain";

const seed: DokumenProyek[] = [
  {
    id: "doc-00",
    proyekId: "prj-01",
    jenis: "proposal",
    nama: "proposal-beasiswa-angkatan-12.pdf",
    ukuran: "640 KB",
    diunggahOleh: "Fajar Ramadhan",
    tanggal: "2025-12-15",
    status: "diterima",
  },
  {
    id: "doc-01",
    proyekId: "prj-01",
    jenis: "rab",
    nama: "rab-beasiswa-2026.pdf",
    ukuran: "248 KB",
    diunggahOleh: "Fajar Ramadhan",
    tanggal: "2025-12-18",
    status: "diterima",
  },
  {
    id: "doc-02",
    proyekId: "prj-01",
    jenis: "dokumentasi",
    nama: "dokumentasi-penyaluran-tahap-2.jpg",
    ukuran: "1.2 MB",
    diunggahOleh: "Fajar Ramadhan",
    tanggal: "2026-10-14",
    status: "diterima",
  },
  {
    id: "doc-03",
    proyekId: "prj-05",
    jenis: "laporan",
    nama: "laporan-akhir-bantuan-cianjur.pdf",
    ukuran: "3.4 MB",
    diunggahOleh: "Fajar Ramadhan",
    tanggal: "2026-09-02",
    status: "diterima",
  },
  {
    id: "doc-04",
    proyekId: "prj-04",
    jenis: "rab",
    nama: "rab-pelatihan-pemuda.pdf",
    ukuran: "186 KB",
    diunggahOleh: "Fajar Ramadhan",
    tanggal: "2026-11-04",
    status: "menunggu",
  },
  {
    id: "doc-05",
    proyekId: "prj-04",
    jenis: "proposal",
    nama: "proposal-pelatihan-keterampilan-pemuda.pdf",
    ukuran: "512 KB",
    diunggahOleh: "Fajar Ramadhan",
    tanggal: "2026-11-04",
    status: "menunggu",
  },
];

let dokumenData: DokumenProyek[] = [...seed];

export function listDokumen(proyekId?: string): DokumenProyek[] {
  const items = proyekId
    ? dokumenData.filter((item) => item.proyekId === proyekId)
    : dokumenData;
  return [...items];
}

export function createDokumen(input: {
  proyekId: string;
  jenis: DokumenProyek["jenis"];
  nama: string;
  ukuran: string;
  diunggahOleh: string;
}): DokumenProyek {
  const item: DokumenProyek = {
    ...input,
    id: `doc-${crypto.randomUUID().slice(0, 8)}`,
    tanggal: new Date().toISOString().slice(0, 10),
    status: "menunggu",
  };
  dokumenData = [item, ...dokumenData];
  return item;
}

export function setStatusDokumen(
  id: string,
  status: DokumenProyek["status"],
): void {
  dokumenData = dokumenData.map((item) =>
    item.id === id ? { ...item, status } : item,
  );
}
