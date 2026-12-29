export type StatusPendaftarRelawan = "Menunggu" | "Diterima" | "Ditolak";

export interface PendaftarRelawanItem {
  readonly id: string;
  readonly nama: string;
  readonly email: string;
  readonly proyekDilamar: string;
  readonly keahlian: string;
  readonly kontak: string;
  readonly status: StatusPendaftarRelawan;
  /** Field detail opsional — aman untuk data mock lama maupun payload API Laravel nantinya. */
  readonly tanggalDaftar?: string;
  readonly domisili?: string;
  readonly ketersediaan?: string;
  readonly motivasi?: string;
  readonly pengalaman?: string;
  readonly catatanAdmin?: string;
}