export type Role = "administrator" | "pengurus" | "pelaksana";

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
  buktiNama?: string;
}

export interface Proyek {
  id: string;
  judul: string;
  tujuan: string;
  lokasi: string;
  status: ProjectStatus;
  anggaran: number;
  targetSelesai: string;
  deskripsi?: string;
  targetMulai?: string;
  picId?: string;
  pembuat?: string;
  progress?: number;
  createdAt?: string;
  proposalRingkasan?: string;
  proposalFile?: string;
}

export interface User {
  id: string;
  nama: string;
  email: string;
  role: Role;
  aktif: boolean;
  dibuat: string;
  loginTerakhir?: string;
}

export interface PenerimaManfaat {
  id: string;
  proyekId: string;
  nama: string;
  kategori: string;
  lokasi: string;
  kontak?: string;
  catatan?: string;
}

export interface AnggaranItem {
  id: string;
  proyekId: string;
  kategori: string;
  uraian: string;
  volume: number;
  satuan: string;
  hargaSatuan: number;
  total: number;
}

export type ApprovalType =
  | "proyek"
  | "perubahan_proyek"
  | "anggaran"
  | "alokasi"
  | "realisasi"
  | "laporan"
  | "penutupan"
  | "relawan";

export type ApprovalStatus = "menunggu" | "disetujui" | "ditolak" | "revisi";

export interface Approval {
  id: string;
  tipe: ApprovalType;
  objekId: string;
  judul: string;
  ringkasan: string;
  pemohon: string;
  status: ApprovalStatus;
  catatan?: string;
  pemutus?: string;
  waktuDiajukan: string;
  waktuKeputusan?: string;
}

export interface Alokasi {
  id: string;
  donasiId: string;
  proyekId: string;
  nominal: number;
  persenDariDonasi?: number;
  catatan?: string;
  tanggal: string;
  status: "diusulkan" | "disetujui" | "ditolak";
  dibuatOleh: string;
}

export interface AlokasiItem {
  id: string;
  alokasiId: string;
  anggaranItemId: string;
  nominal: number;
}

export interface Realisasi {
  id: string;
  proyekId: string;
  anggaranItemId?: string;
  alokasiItemId?: string;
  tanggal: string;
  nominal: number;
  kategori: string;
  penerima: string;
  uraian: string;
  buktiNama: string;
  status: RealizationStatus;
  pencatat: string;
  verifikator?: string;
  catatanVerifikasi?: string;
}

export interface BukuDanaEntry {
  id: string;
  tanggal: string;
  tipe: "penerimaan" | "alokasi" | "realisasi" | "koreksi";
  klasifikasi: FundClass;
  proyekId?: string;
  donasiId?: string;
  nominal: number;
  keterangan: string;
  buktiNo: string;
  periodeId: string;
}

export interface PeriodeFiskal {
  id: string;
  label: string;
  mulai: string;
  selesai: string;
  status: "terbuka" | "tertutup";
}

export interface BarisBank {
  id: string;
  tanggal: string;
  nominal: number;
  keterangan: string;
  status: "belum" | "cocok" | "selisih";
  donasiId?: string;
}

export interface ProgresUpdate {
  id: string;
  proyekId: string;
  persen: number;
  status: ProjectStatus;
  catatan: string;
  kendala?: string;
  tanggal: string;
  pembuat: string;
}

export interface DokumenProyek {
  id: string;
  proyekId: string;
  jenis: "proposal" | "rab" | "bukti" | "laporan" | "dokumentasi" | "lainnya";
  nama: string;
  ukuran: string;
  diunggahOleh: string;
  tanggal: string;
  status: "menunggu" | "diterima" | "ditolak";
}

export interface AuditLog {
  id: string;
  waktu: string;
  aktor: string;
  role: Role;
  aksi: string;
  entitas: string;
  entitasId: string;
  detail: string;
}

export interface Notifikasi {
  id: string;
  judul: string;
  deskripsi: string;
  waktu: string;
  dibaca: boolean;
  href: string;
  tone: BadgeTone;
}

export interface VolunteerRequest {
  id: string;
  proyekId: string;
  posisi: string;
  jumlah: number;
  keahlian: string;
  mulai: string;
  selesai: string;
  status: "diusulkan" | "disetujui" | "ditolak";
}

export interface VolunteerPosting {
  id: string;
  requestId: string;
  proyekId: string;
  judul: string;
  deskripsi: string;
  lokasi: string;
  status: "dibuka" | "ditutup";
}

export interface VolunteerApplicant {
  id: string;
  postingId: string;
  nama: string;
  kontak: string;
  keahlian: string;
  ketersediaan: string;
  status: "baru" | "diterima" | "ditolak";
}

export interface RingkasanDashboard {
  totalDonasi: number;
  totalProyek: number;
  proyekBerjalan: number;
  menungguPersetujuan: number;
  proyekSelesai: number;
}
