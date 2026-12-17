import type { AuditLog, Role } from "@/types/domain";

const seed: AuditLog[] = [
  {
    id: "aud-01",
    waktu: "2026-11-08 14:22",
    aktor: "Sari Wulandari",
    role: "administrator",
    aksi: "Mengajukan realisasi",
    entitas: "Realisasi",
    entitasId: "rlz-01",
    detail: "Realisasi beasiswa tahap 4 Rp12.000.000 menunggu persetujuan.",
  },
  {
    id: "aud-02",
    waktu: "2026-11-06 09:10",
    aktor: "Sari Wulandari",
    role: "administrator",
    aksi: "Mengajukan perubahan proyek",
    entitas: "Proyek",
    entitasId: "prj-02",
    detail: "Revisi RAB renovasi gedung belajar tanpa perubahan total anggaran.",
  },
  {
    id: "aud-03",
    waktu: "2026-11-05 16:40",
    aktor: "Hadi Pranoto",
    role: "pengurus",
    aksi: "Menyetujui anggaran",
    entitas: "Approval",
    entitasId: "apv-04",
    detail: "Revisi anggaran seragam pada Beasiswa Anak Asuh Angkatan 12.",
  },
  {
    id: "aud-04",
    waktu: "2026-11-04 11:05",
    aktor: "Sari Wulandari",
    role: "administrator",
    aksi: "Membuat proyek",
    entitas: "Proyek",
    entitasId: "prj-04",
    detail: "Pelatihan Keterampilan Pemuda diajukan untuk persetujuan.",
  },
  {
    id: "aud-05",
    waktu: "2026-10-20 13:30",
    aktor: "Hadi Pranoto",
    role: "pengurus",
    aksi: "Menyetujui laporan",
    entitas: "Proyek",
    entitasId: "prj-05",
    detail: "Laporan akhir bantuan darurat disetujui, proyek selesai.",
  },
];

let auditData: AuditLog[] = [...seed];

export function listAudit(): AuditLog[] {
  return [...auditData];
}

export function logAudit(input: {
  aktor: string;
  role: Role;
  aksi: string;
  entitas: string;
  entitasId: string;
  detail: string;
}): AuditLog {
  const now = new Date();
  const waktu = `${now.toISOString().slice(0, 10)} ${now
    .toTimeString()
    .slice(0, 5)}`;
  const entry: AuditLog = {
    ...input,
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    waktu,
  };
  auditData = [entry, ...auditData];
  return entry;
}
