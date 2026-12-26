"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PictureRailGallery, {
  type PictureRailItem,
} from "@/components/ui/picture-rail-gallery";
import { formatRupiahCompact } from "@/lib/format";

const GNOTA_GALLERY_ITEMS: PictureRailItem[] = [
  {
    id: "ruang-kelas-pagi",
    title: "Ruang Kelas Pagi Anak Asuh",
    artist: "Bandung, Jawa Barat",
    year: "2026",
    image: "/images/tentang-anak-asuh.jpg",
    aspect: 4 / 3,
    frame: "oak",
    mat: true,
    drop: 0.04,
    tag: "40 Anak Asuh",
    details: [
      "Beasiswa 1 Tahun",
      "Seragam & Buku Paket",
      "Target RAB Rp240 jt",
      "Terverifikasi Pengurus",
    ],
  },
  {
    id: "senyum-beasiswa",
    title: "Senyum Penerima Beasiswa",
    artist: "Bandung Barat",
    year: "2026",
    image: "/images/impact-students.jpg",
    aspect: 0.8,
    frame: "black",
    mat: true,
    drop: 0.14,
    tag: "SD – SMA",
    details: [
      "Pendampingan Belajar",
      "100% Tanpa Potongan",
      "Kwitansi & Foto Resmi",
      "Audit RAB Internal",
    ],
  },
  {
    id: "renovasi-gedung",
    title: "Renovasi Ruang Belajar",
    artist: "Yogyakarta",
    year: "2026",
    image: "/images/impact-community.jpg",
    aspect: 1.25,
    frame: "white",
    mat: true,
    drop: -0.02,
    tag: "RAB Rp85 jt",
    details: [
      "Atap & Pencahayaan",
      "Meja Kursi Kelas",
      "Tahap Verifikasi",
      "Dokumentasi Lapangan",
    ],
  },
  {
    id: "klinik-sehat-desa",
    title: "Klinik Sehat Desa",
    artist: "Nusa Tenggara Timur",
    year: "2026",
    image: "/images/program-community.jpg",
    aspect: 0.9,
    frame: "oak",
    drop: 0.12,
    tag: "3 Desa",
    details: [
      "Cek Gizi & Ibu-Anak",
      "Obat & Alat Medis",
      "RAB Rp150 jt",
      "Relawan Kesehatan",
    ],
  },
  {
    id: "vokasi-pemuda",
    title: "Vokasi Pemuda Mandiri",
    artist: "Surabaya",
    year: "2026",
    image: "/images/program-skills.jpg",
    aspect: 1.2,
    frame: "black",
    mat: true,
    drop: 0.03,
    tag: "60 Pemuda",
    details: [
      "Keterampilan Kerja",
      "Peralatan Praktik",
      "Sertifikasi Vokasi",
      "RAB Rp60 jt",
    ],
  },
  {
    id: "tanggap-darurat",
    title: "Distribusi Tanggap Darurat",
    artist: "Cianjur",
    year: "2026",
    image: "/images/hero-hands.jpg",
    aspect: 0.85,
    frame: "white",
    mat: true,
    drop: 0.09,
    tag: "Tuntas 100%",
    details: [
      "500 Keluarga Terbantu",
      "RAB Rp45 jt",
      "Laporan Disetujui",
      "Arsip Audit Selesai",
    ],
  },
];

export interface TentangEditorialProps {
  orgName: string;
  totalTersalurkan: number;
  programCount: number;
}

export function TentangEditorial({
  orgName,
  totalTersalurkan,
  programCount,
}: TentangEditorialProps) {
  return (
    <div
      id="tentang"
      className="flex min-h-[100svh] w-full flex-col justify-center bg-transparent py-8 sm:py-12"
    >
      <PictureRailGallery
        items={GNOTA_GALLERY_ITEMS}
        eyebrow={`Tentang Kami · ${orgName} · ${formatRupiahCompact(totalTersalurkan)} Terealisasi · ${programCount} Program`}
        heading="Digerakkan Kepedulian, Dipandu Amanah."
        caption="Geser bingkai di rel, arahkan kursor untuk menyalakan lampu galeri, atau klik foto untuk mengangkat & melihat catatan di baliknya."
        autoplay
        breeze
        interval={3200}
        labels={{
          front: "Sisi Depan",
          back: "Catatan Belakang",
          close: "Tutup",
          open: "Klik untuk mengangkat & membalik",
          backHeading: "Arsip Dokumentasi GN-OTA",
        }}
        action={
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/salurkan"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-primary-900 px-6 text-sm font-semibold text-neutral-0 shadow-xs transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              Salurkan Donasi
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/relawan/daftar/REL-001"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-sky-50 px-6 text-sm font-semibold text-primary-900 transition-colors hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              Kenali Tim &amp; Relawan
            </Link>
          </div>
        }
      />
    </div>
  );
}
