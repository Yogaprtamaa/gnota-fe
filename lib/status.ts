import type {
  ApprovalStatus,
  ApprovalType,
  BadgeTone,
  DonationStatus,
  FundClass,
  ProjectStatus,
  RealizationStatus,
  Role,
} from "@/types/domain";

export interface StatusMeta {
  label: string;
  tone: BadgeTone;
}

export const roleLabel: Record<Role, string> = {
  administrator: "Administrator",
  pengurus: "Pengurus",
  pelaksana: "Tim Pelaksana",
  keuangan: "Keuangan",
  auditor: "Auditor",
};

export const projectStatusMeta: Record<ProjectStatus, StatusMeta> = {
  draft: { label: "Draft", tone: "neutral" },
  diajukan: { label: "Diajukan", tone: "info" },
  dalam_verifikasi: { label: "Dalam Verifikasi", tone: "warning" },
  disetujui: { label: "Disetujui", tone: "success" },
  ditolak: { label: "Ditolak", tone: "danger" },
  perlu_revisi: { label: "Perlu Revisi", tone: "warning" },
  ditugaskan: { label: "Ditugaskan", tone: "info" },
  berjalan: { label: "Berjalan", tone: "info" },
  laporan_diajukan: { label: "Laporan Diajukan", tone: "warning" },
  selesai: { label: "Selesai", tone: "success" },
  dibatalkan: { label: "Dibatalkan", tone: "danger" },
  ditunda: { label: "Ditunda", tone: "warning" },
};

export const donationStatusMeta: Record<DonationStatus, StatusMeta> = {
  tercatat: { label: "Tercatat", tone: "info" },
  terverifikasi: { label: "Terverifikasi", tone: "success" },
  teralokasi_sebagian: { label: "Teralokasi Sebagian", tone: "info" },
  teralokasi_penuh: { label: "Teralokasi Penuh", tone: "success" },
  habis_terpakai: { label: "Habis Terpakai", tone: "neutral" },
  dana_umum: { label: "Dana Umum", tone: "info" },
  dikembalikan: { label: "Dikembalikan", tone: "danger" },
};

export const realizationStatusMeta: Record<RealizationStatus, StatusMeta> = {
  diusulkan: { label: "Diusulkan", tone: "info" },
  diverifikasi: { label: "Diverifikasi", tone: "info" },
  disetujui: { label: "Disetujui", tone: "success" },
  dibukukan: { label: "Dibukukan", tone: "success" },
  terkunci: { label: "Terkunci", tone: "neutral" },
  perlu_perbaikan: { label: "Perlu Perbaikan", tone: "warning" },
  ditolak: { label: "Ditolak", tone: "danger" },
};

export const fundClassMeta: Record<FundClass, StatusMeta> = {
  terikat: { label: "Terikat", tone: "info" },
  tidak_terikat: { label: "Tidak Terikat", tone: "neutral" },
  dana_abadi: { label: "Dana Abadi", tone: "warning" },
};

export const approvalStatusMeta: Record<ApprovalStatus, StatusMeta> = {
  menunggu: { label: "Menunggu", tone: "warning" },
  disetujui: { label: "Disetujui", tone: "success" },
  ditolak: { label: "Ditolak", tone: "danger" },
  revisi: { label: "Perlu Revisi", tone: "warning" },
};

export const approvalTypeLabel: Record<ApprovalType, string> = {
  proyek: "Proyek baru",
  perubahan_proyek: "Perubahan proyek",
  anggaran: "Anggaran",
  alokasi: "Alokasi dana",
  realisasi: "Realisasi",
  laporan: "Laporan",
  penutupan: "Penutupan proyek",
  relawan: "Kebutuhan relawan",
};

export const roleDescription: Record<Role, string> = {
  administrator: "Kelola pengguna, proyek, dan data dasar. Tidak menulis data dana.",
  pengurus: "Menyetujui pengajuan, menugaskan PIC, dan menutup proyek.",
  pelaksana: "Memperbarui progres dan mengunggah laporan proyek yang ditugaskan.",
  keuangan: "Mencatat penerimaan, memverifikasi realisasi, dan menutup periode.",
  auditor: "Akses baca dan ekspor audit tanpa hak mengubah data.",
};
