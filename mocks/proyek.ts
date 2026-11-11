import type { Proyek } from "@/types/domain";

export const proyekSeed: Proyek[] = [
  {
    id: "prj-01",
    judul: "Beasiswa Anak Asuh Angkatan 12",
    tujuan: "Membiayai sekolah 40 anak asuh selama satu tahun",
    lokasi: "Jawa Barat",
    status: "berjalan",
    anggaran: 240_000_000,
    targetSelesai: "2026-12-31",
  },
  {
    id: "prj-02",
    judul: "Renovasi Gedung Belajar",
    tujuan: "Memperbaiki ruang kelas yang rusak",
    lokasi: "Yogyakarta",
    status: "dalam_verifikasi",
    anggaran: 85_000_000,
    targetSelesai: "2027-03-31",
  },
  {
    id: "prj-03",
    judul: "Klinik Sehat Desa",
    tujuan: "Layanan kesehatan gratis untuk 3 desa",
    lokasi: "Nusa Tenggara Timur",
    status: "disetujui",
    anggaran: 150_000_000,
    targetSelesai: "2027-06-30",
  },
  {
    id: "prj-04",
    judul: "Pelatihan Keterampilan Pemuda",
    tujuan: "Pelatihan kerja untuk 60 pemuda",
    lokasi: "Surabaya",
    status: "diajukan",
    anggaran: 60_000_000,
    targetSelesai: "2027-01-31",
  },
  {
    id: "prj-05",
    judul: "Bantuan Darurat Bencana",
    tujuan: "Distribusi sembako tahap pertama",
    lokasi: "Cianjur",
    status: "selesai",
    anggaran: 45_000_000,
    targetSelesai: "2026-08-31",
  },
];
