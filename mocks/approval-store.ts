import type { Approval, ApprovalStatus, ApprovalType } from "@/types/domain";

const seed: Approval[] = [
  {
    id: "apv-01",
    tipe: "proyek",
    objekId: "prj-04",
    judul: "Pelatihan Keterampilan Pemuda",
    ringkasan:
      "Pengajuan proyek baru dengan anggaran Rp60.000.000 untuk 60 pemuda di Surabaya.",
    pemohon: "Sari Wulandari",
    status: "menunggu",
    waktuDiajukan: "2026-11-04",
  },
  {
    id: "apv-02",
    tipe: "perubahan_proyek",
    objekId: "prj-02",
    judul: "Renovasi Gedung Belajar",
    ringkasan:
      "Perubahan RAB akibat kenaikan harga material; total anggaran tetap Rp85.000.000.",
    pemohon: "Sari Wulandari",
    status: "menunggu",
    waktuDiajukan: "2026-11-06",
  },
  {
    id: "apv-03",
    tipe: "realisasi",
    objekId: "rlz-01",
    judul: "Realisasi Beasiswa Tahap 4",
    ringkasan: "Pencairan beasiswa tahap 4 sebesar Rp12.000.000.",
    pemohon: "Nur Aini",
    status: "menunggu",
    waktuDiajukan: "2026-11-08",
  },
  {
    id: "apv-04",
    tipe: "anggaran",
    objekId: "prj-01",
    judul: "Revisi Anggaran Seragam",
    ringkasan: "Pergeseran anggaran seragam ke pendampingan belajar.",
    pemohon: "Fajar Ramadhan",
    status: "disetujui",
    pemutus: "Hadi Pranoto",
    catatan: "Disetujui, tidak menambah total anggaran.",
    waktuDiajukan: "2026-10-18",
    waktuKeputusan: "2026-10-20",
  },
  {
    id: "apv-05",
    tipe: "laporan",
    objekId: "prj-05",
    judul: "Laporan Akhir Bantuan Darurat",
    ringkasan: "Laporan akhir distribusi 500 paket sembako.",
    pemohon: "Fajar Ramadhan",
    status: "disetujui",
    pemutus: "Lestari Dewi",
    catatan: "Laporan lengkap, proyek ditutup.",
    waktuDiajukan: "2026-09-02",
    waktuKeputusan: "2026-09-05",
  },
  {
    id: "apv-06",
    tipe: "proyek",
    objekId: "prj-03",
    judul: "Klinik Sehat Desa",
    ringkasan: "Pengajuan proyek layanan kesehatan untuk tiga desa.",
    pemohon: "Sari Wulandari",
    status: "disetujui",
    pemutus: "Hadi Pranoto",
    catatan: "Lanjutkan dengan penunjukan PIC.",
    waktuDiajukan: "2026-08-25",
    waktuKeputusan: "2026-08-30",
  },
];

let approvalData: Approval[] = [...seed];

export function listApproval(): Approval[] {
  return [...approvalData];
}

export function listApprovalMenunggu(): Approval[] {
  return approvalData.filter((item) => item.status === "menunggu");
}

export function createApproval(input: {
  tipe: ApprovalType;
  objekId: string;
  judul: string;
  ringkasan: string;
  pemohon: string;
}): Approval {
  const approval: Approval = {
    ...input,
    id: `apv-${crypto.randomUUID().slice(0, 8)}`,
    status: "menunggu",
    waktuDiajukan: new Date().toISOString().slice(0, 10),
  };
  approvalData = [approval, ...approvalData];
  return approval;
}

export function decideApproval(
  id: string,
  status: Exclude<ApprovalStatus, "menunggu">,
  pemutus: string,
  catatan?: string,
): Approval | undefined {
  const existing = approvalData.find((item) => item.id === id);
  if (!existing) return undefined;
  const updated: Approval = {
    ...existing,
    status,
    pemutus,
    catatan,
    waktuKeputusan: new Date().toISOString().slice(0, 10),
  };
  approvalData = approvalData.map((item) => (item.id === id ? updated : item));
  return updated;
}

export function countApprovalMenunggu(): number {
  return listApprovalMenunggu().length;
}
