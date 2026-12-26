'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import { Alert } from '@/components/ui/alert';

type RatingDonatur = 'A' | 'B' | 'C';

interface EventDonaturItem {
  id: string;
  namaEvent: string;
  tanggal: string;
  peran: string;
  metodePembayaran: string;
  statusPembayaran: 'Terverifikasi' | 'Menunggu' | 'Dibatalkan';
  statusKehadiran: 'Hadir' | 'Terdaftar' | 'Absen';
  kontribusi: string;
  keterangan: string;
}

interface DonaturItem {
  id: string;
  nama: string;
  kategori: string;
  kontak: string;
  totalDonasi: string;
  rating: RatingDonatur;
  catatanRating: string;
  riwayatEvent: EventDonaturItem[];
}

const PAGE_SIZE_HISTORI = 5;

const DATA_DONATUR: DonaturItem[] = [
  {
    id: 'DNR-001',
    nama: 'Budi Santoso',
    kategori: 'Donatur Rutin',
    kontak: 'budi.santoso@mail.com • 0812-3456-7801',
    totalDonasi: 'Rp 18.500.000',
    rating: 'A',
    catatanRating: 'Konsisten hadir di event & rutin berdonasi tiap bulan',
    riwayatEvent: [
      {
        id: 'EVT-101',
        namaEvent: 'Gala Peduli Pendidikan Anak Asuh',
        tanggal: '14 Nov 2026',
        peran: 'Donatur Utama & Tamu Undangan',
        metodePembayaran: 'Transfer Bank BCA',
        statusPembayaran: 'Terverifikasi',
        statusKehadiran: 'Hadir',
        kontribusi: 'Rp 7.500.000',
        keterangan: 'Hadir sejak sesi pembukaan dan menandatangani komitmen beasiswa semester genap.',
      },
      {
        id: 'EVT-088',
        namaEvent: 'Salurkan Paket Buku & Seragam',
        tanggal: '20 Sep 2026',
        peran: 'Pendukung Program',
        metodePembayaran: 'Transfer Bank BCA',
        statusPembayaran: 'Terverifikasi',
        statusKehadiran: 'Hadir',
        kontribusi: 'Rp 5.000.000',
        keterangan: 'Membantu penyerahan simbolis paket perlengkapan sekolah kepada siswa.',
      },
      {
        id: 'EVT-065',
        namaEvent: 'Bakti Sosial Kesehatan Anak',
        tanggal: '19 Jul 2026',
        peran: 'Donatur Program',
        metodePembayaran: 'QRIS / E-Wallet',
        statusPembayaran: 'Terverifikasi',
        statusKehadiran: 'Hadir',
        kontribusi: 'Rp 6.000.000',
        keterangan: 'Dana dialokasikan untuk pemeriksaan gigi dan vitamin anak asuh.',
      },
    ],
  },
  {
    id: 'DNR-002',
    nama: 'Siti Rahmawati',
    kategori: 'Mitra Komunitas',
    kontak: 'siti.rahma@mail.com • 0813-9876-5402',
    totalDonasi: 'Rp 6.200.000',
    rating: 'B',
    catatanRating: 'Aktif berdonasi pada program tertentu, sesekali ikut event',
    riwayatEvent: [
      {
        id: 'EVT-101',
        namaEvent: 'Gala Peduli Pendidikan Anak Asuh',
        tanggal: '14 Nov 2026',
        peran: 'Peserta Event',
        metodePembayaran: 'Transfer Bank Mandiri',
        statusPembayaran: 'Terverifikasi',
        statusKehadiran: 'Hadir',
        kontribusi: 'Rp 2.700.000',
        keterangan: 'Mengikuti rangkaian acara hingga selesai dan memberi masukan untuk program berikutnya.',
      },
      {
        id: 'EVT-074',
        namaEvent: 'Kelas Inspirasi Akhir Pekan',
        tanggal: '08 Agu 2026',
        peran: 'Donatur Kegiatan',
        metodePembayaran: 'Transfer Bank Mandiri',
        statusPembayaran: 'Terverifikasi',
        statusKehadiran: 'Terdaftar',
        kontribusi: 'Rp 3.500.000',
        keterangan: 'Terdaftar sebagai peserta namun berhalangan hadir karena tugas luar kota.',
      },
    ],
  },
  {
    id: 'DNR-003',
    nama: 'PT Nusantara Sejahtera',
    kategori: 'Corporate / CSR',
    kontak: 'csr@nusantarasejahtera.co.id • 021-5550-1920',
    totalDonasi: 'Rp 2.500.000',
    rating: 'C',
    catatanRating: 'Donasi awal / partisipasi event masih jarang',
    riwayatEvent: [
      {
        id: 'EVT-088',
        namaEvent: 'Salurkan Paket Buku & Seragam',
        tanggal: '20 Sep 2026',
        peran: 'Donatur Barang & Dana',
        metodePembayaran: 'Transfer Corporate BNI',
        statusPembayaran: 'Menunggu',
        statusKehadiran: 'Absen',
        kontribusi: 'Rp 2.500.000',
        keterangan: 'Perlu konfirmasi bukti transfer akhir dan jadwal kunjungan tim CSR.',
      },
    ],
  },
  {
    id: 'DNR-004',
    nama: 'Andi Wijaya',
    kategori: 'Donatur Rutin',
    kontak: 'andi.wijaya@mail.com • 0811-2233-4404',
    totalDonasi: 'Rp 12.000.000',
    rating: 'A',
    catatanRating: 'Rutin berdonasi bulanan dan mendukung kegiatan lapangan',
    riwayatEvent: [
      {
        id: 'EVT-101',
        namaEvent: 'Gala Peduli Pendidikan Anak Asuh',
        tanggal: '14 Nov 2026',
        peran: 'Donatur Program',
        metodePembayaran: 'Transfer Bank BCA',
        statusPembayaran: 'Terverifikasi',
        statusKehadiran: 'Hadir',
        kontribusi: 'Rp 6.000.000',
        keterangan: 'Hadir dan mendukung penggalangan dana kegiatan pendidikan.',
      },
      {
        id: 'EVT-074',
        namaEvent: 'Kelas Inspirasi Akhir Pekan',
        tanggal: '08 Agu 2026',
        peran: 'Donatur Rutin',
        metodePembayaran: 'Transfer Bank BCA',
        statusPembayaran: 'Terverifikasi',
        statusKehadiran: 'Hadir',
        kontribusi: 'Rp 6.000.000',
        keterangan: 'Mendukung penyediaan modul belajar dan konsumsi kegiatan.',
      },
    ],
  },
  {
    id: 'DNR-005',
    nama: 'CV Maju Bersama',
    kategori: 'Corporate / CSR',
    kontak: 'halo@majubersama.id • 0819-7766-5505',
    totalDonasi: 'Rp 8.000.000',
    rating: 'B',
    catatanRating: 'Berkontribusi pada event pendidikan semester ini',
    riwayatEvent: [
      {
        id: 'EVT-074',
        namaEvent: 'Kelas Inspirasi Akhir Pekan',
        tanggal: '08 Agu 2026',
        peran: 'Mitra Sponsor',
        metodePembayaran: 'Transfer Bank Mandiri',
        statusPembayaran: 'Terverifikasi',
        statusKehadiran: 'Terdaftar',
        kontribusi: 'Rp 8.000.000',
        keterangan: 'Sponsor perlengkapan kegiatan; konfirmasi kehadiran perwakilan masih tercatat terdaftar.',
      },
    ],
  },
  {
    id: 'DNR-006',
    nama: 'Maya Kusuma',
    kategori: 'Mitra Komunitas',
    kontak: 'maya.kusuma@mail.com • 0857-1122-3306',
    totalDonasi: 'Rp 1.800.000',
    rating: 'C',
    catatanRating: 'Baru bergabung pada kampanye terbaru',
    riwayatEvent: [
      {
        id: 'EVT-088',
        namaEvent: 'Salurkan Paket Buku & Seragam',
        tanggal: '20 Sep 2026',
        peran: 'Donatur Individu',
        metodePembayaran: 'QRIS / E-Wallet',
        statusPembayaran: 'Terverifikasi',
        statusKehadiran: 'Absen',
        kontribusi: 'Rp 1.800.000',
        keterangan: 'Donasi pertama tercatat; belum sempat mengikuti kegiatan tatap muka.',
      },
    ],
  },
];

function getRatingTone(rating: RatingDonatur): 'success' | 'warning' | 'neutral' {
  if (rating === 'A') return 'success';
  if (rating === 'B') return 'warning';
  return 'neutral';
}

export default function DetailDonaturPage() {
  const params = useParams<{ id: string }>();
  const idParam = decodeURIComponent(params?.id ?? 'DNR-001');

  const awal = DATA_DONATUR.find((d) => d.id === idParam) ?? DATA_DONATUR[0];
  const [donatur, setDonatur] = useState<DonaturItem>(awal);
  const [pageHistori, setPageHistori] = useState<number>(1);

  const handleUbahRating = (ratingBaru: RatingDonatur) => {
    const deskripsi: Record<RatingDonatur, string> = {
      A: 'Prioritas tinggi: loyal, aktif berdonasi & hadir di event',
      B: 'Potensial menengah: kontribusi cukup baik, perlu follow-up event',
      C: 'Perlu pendekatan awal: histori event/donasi masih terbatas',
    };

    setDonatur((prev) => ({
      ...prev,
      rating: ratingBaru,
      catatanRating: deskripsi[ratingBaru],
    }));
  };

  const totalPages = Math.max(1, Math.ceil(donatur.riwayatEvent.length / PAGE_SIZE_HISTORI));
  const safePage = Math.min(pageHistori, totalPages);
  const historiPaginated = donatur.riwayatEvent.slice(
    (safePage - 1) * PAGE_SIZE_HISTORI,
    safePage * PAGE_SIZE_HISTORI
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="font-heading text-2xl font-bold text-primary-900">
              {donatur.nama}
            </h1>
            <Badge tone="info">{donatur.id}</Badge>
            <span className="inline-block whitespace-nowrap">
              <Badge tone={getRatingTone(donatur.rating)}>Rating {donatur.rating}</Badge>
            </span>
          </div>
          <p className="mt-1 text-sm text-neutral-600">
            {donatur.kategori} • {donatur.kontak} • Total Donasi: {donatur.totalDonasi}
          </p>
        </div>

        <Link
          href="/donatur"
          className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-full border border-neutral-100 bg-neutral-0 px-4 py-2 text-xs font-semibold text-primary-900 transition-colors hover:border-sky-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          ← Kembali ke Daftar Donatur
        </Link>
      </div>

      <Alert tone="info" title="Catatan Rating & Keterlibatan">
        {donatur.catatanRating}
      </Alert>

      <div className="space-y-4 rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-base font-bold text-primary-900">
              Detail Histori Event & Kontribusi ({donatur.riwayatEvent.length} Catatan)
            </h2>
            <p className="text-xs text-neutral-600 mt-0.5">
              Rincian peran, metode pembayaran, status verifikasi dana, kehadiran event, dan catatan tambahan.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {(['A', 'B', 'C'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleUbahRating(r)}
                className={`min-h-[40px] min-w-[40px] whitespace-nowrap rounded-full border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${donatur.rating === r
                    ? 'border-primary-500 bg-primary-500 text-neutral-0'
                    : 'border-neutral-100 bg-neutral-0 text-neutral-800 hover:border-sky-200 hover:bg-neutral-50'
                  }`}
              >
                Rating {r}
              </button>
            ))}
          </div>
        </div>

        <DataTable
          keyExtractor={(ev) => ev.id}
          data={historiPaginated}
          columns={[
            { header: 'Kode', accessor: 'id' },
            { header: 'Nama Event & Tanggal', accessor: (ev) => `${ev.namaEvent} (${ev.tanggal})` },
            { header: 'Peran', accessor: 'peran' },
            { header: 'Metode', accessor: 'metodePembayaran' },
            {
              header: 'Pembayaran',
              accessor: (ev) => (
                <span className="inline-block whitespace-nowrap">
                  <Badge
                    tone={
                      ev.statusPembayaran === 'Terverifikasi'
                        ? 'success'
                        : ev.statusPembayaran === 'Menunggu'
                          ? 'warning'
                          : 'danger'
                    }
                  >
                    {ev.statusPembayaran}
                  </Badge>
                </span>
              ),
            },
            {
              header: 'Kehadiran',
              accessor: (ev) => (
                <span className="inline-block whitespace-nowrap">
                  <Badge
                    tone={
                      ev.statusKehadiran === 'Hadir'
                        ? 'success'
                        : ev.statusKehadiran === 'Terdaftar'
                          ? 'warning'
                          : 'neutral'
                    }
                  >
                    {ev.statusKehadiran}
                  </Badge>
                </span>
              ),
            },
            { header: 'Kontribusi', accessor: 'kontribusi', align: 'right' },
            { header: 'Keterangan', accessor: 'keterangan' },
          ]}
        />

        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-neutral-600 tabular-nums">
            Halaman {safePage} dari {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPageHistori((p) => Math.max(1, p - 1))}
              className="min-h-[40px] rounded-full border border-neutral-100 bg-neutral-0 px-3.5 text-xs font-semibold text-primary-900 transition-colors hover:border-sky-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:pointer-events-none disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPageHistori((p) => Math.min(totalPages, p + 1))}
              className="min-h-[40px] rounded-full border border-neutral-100 bg-neutral-0 px-3.5 text-xs font-semibold text-primary-900 transition-colors hover:border-sky-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:pointer-events-none disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
