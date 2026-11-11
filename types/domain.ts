export type Role =
  | "administrator"
  | "pengurus"
  | "pelaksana"
  | "keuangan"
  | "auditor";

export type DonorType = "perorangan" | "lembaga";

export type FundClass = "terikat" | "tidak_terikat" | "dana_abadi";

export type ProjectStatus =
  | "draft"
  | "diajukan"
  | "dalam_verifikasi"
  | "disetujui"
  | "ditolak"
  | "perlu_revisi"
  | "ditugaskan"
  | "berjalan"
  | "laporan_diajukan"
  | "selesai"
  | "dibatalkan"
  | "ditunda";

export type DonationStatus =
  | "tercatat"
  | "terverifikasi"
  | "teralokasi_sebagian"
  | "teralokasi_penuh"
  | "habis_terpakai"
  | "dana_umum"
  | "dikembalikan";

export type RealizationStatus =
  | "diusulkan"
  | "diverifikasi"
  | "disetujui"
  | "dibukukan"
  | "terkunci"
  | "perlu_perbaikan"
  | "ditolak";

export type PaymentMethod = "transfer" | "tunai" | "lainnya";

export type BadgeTone = "success" | "warning" | "danger" | "info" | "neutral";

export interface Donatur {
  id: string;
  nama: string;
  tipe: DonorType;
  kontak: string;
  anonim: boolean;
  alamat?: string;
  catatan?: string;
  createdAt: string;
}

export interface Donasi {
  id: string;
  donaturId: string;
  nominal: number;
  tanggal: string;
  metode: PaymentMethod;
  klasifikasi: FundClass;
  status: DonationStatus;
  proyekIds: string[];
  catatan?: string;
}

export interface Proyek {
  id: string;
  judul: string;
  tujuan: string;
  lokasi: string;
  status: ProjectStatus;
  anggaran: number;
  targetSelesai: string;
}

export interface RingkasanDashboard {
  totalDonasi: number;
  totalProyek: number;
  proyekBerjalan: number;
  menungguPersetujuan: number;
  proyekSelesai: number;
}
