'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Tabs } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import { Alert } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

type RatingDonatur = 'A' | 'B' | 'C';

interface EventDonaturItem {
  id: string;
  namaEvent: string;
  tanggal: string;
  peran: string;
  statusKehadiran: 'Hadir' | 'Terdaftar' | 'Absen';
  kontribusi: string;
}

interface DonaturItem {
  id: string;
  nama: string;
  kategori: string;
  totalDonasi: string;
  rating: RatingDonatur;
  catatanRating: string;
  riwayatEvent: EventDonaturItem[];
}

const PAGE_SIZE_DONATUR = 5;
const PAGE_SIZE_HISTORI = 5;

const DATA_DONATUR_AWAL: DonaturItem[] = [
  {
    id: 'DNR-001',
    nama: 'Budi Santoso',
    kategori: 'Donatur Rutin',
    totalDonasi: 'Rp 18.500.000',
    rating: 'A',
    catatanRating: 'Konsisten hadir di event & rutin berdonasi tiap bulan',
    riwayatEvent: [
      {
        id: 'EVT-101',
        namaEvent: 'Gala Peduli Pendidikan Anak Asuh',
        tanggal: '14 Nov 2026',
        peran: 'Donatur Utama & Tamu Undangan',
        statusKehadiran: 'Hadir',
        kontribusi: 'Rp 7.500.000',
      },
      {
        id: 'EVT-088',
        namaEvent: 'Salurkan Paket Buku & Seragam',
        tanggal: '20 Sep 2026',
        peran: 'Pendukung Program',
        statusKehadiran: 'Hadir',
        kontribusi: 'Rp 5.000.000',
      },
    ],
  },
  {
    id: 'DNR-002',
    nama: 'Siti Rahmawati',
    kategori: 'Mitra Komunitas',
    totalDonasi: 'Rp 6.200.000',
    rating: 'B',
    catatanRating: 'Aktif berdonasi pada program tertentu, sesekali ikut event',
    riwayatEvent: [
      {
        id: 'EVT-101',
        namaEvent: 'Gala Peduli Pendidikan Anak Asuh',
        tanggal: '14 Nov 2026',
        peran: 'Peserta Event',
        statusKehadiran: 'Hadir',
        kontribusi: 'Rp 2.700.000',
      },
      {
        id: 'EVT-074',
        namaEvent: 'Kelas Inspirasi Akhir Pekan',
        tanggal: '08 Agu 2026',
        peran: 'Donatur Kegiatan',
        statusKehadiran: 'Terdaftar',
        kontribusi: 'Rp 3.500.000',
      },
    ],
  },
  {
    id: 'DNR-003',
    nama: 'PT Nusantara Sejahtera',
    kategori: 'Corporate / CSR',
    totalDonasi: 'Rp 2.500.000',
    rating: 'C',
    catatanRating: 'Donasi awal / partisipasi event masih jarang',
    riwayatEvent: [
      {
        id: 'EVT-088',
        namaEvent: 'Salurkan Paket Buku & Seragam',
        tanggal: '20 Sep 2026',
        peran: 'Donatur Barang & Dana',
        statusKehadiran: 'Absen',
        kontribusi: 'Rp 2.500.000',
      },
    ],
  },
  {
    id: 'DNR-004',
    nama: 'Andi Wijaya',
    kategori: 'Donatur Rutin',
    totalDonasi: 'Rp 12.000.000',
    rating: 'A',
    catatanRating: 'Rutin berdonasi bulanan dan mendukung kegiatan lapangan',
    riwayatEvent: [
      {
        id: 'EVT-101',
        namaEvent: 'Gala Peduli Pendidikan Anak Asuh',
        tanggal: '14 Nov 2026',
        peran: 'Donatur Program',
        statusKehadiran: 'Hadir',
        kontribusi: 'Rp 6.000.000',
      },
    ],
  },
  {
    id: 'DNR-005',
    nama: 'CV Maju Bersama',
    kategori: 'Corporate / CSR',
    totalDonasi: 'Rp 8.000.000',
    rating: 'B',
    catatanRating: 'Berkontribusi pada event pendidikan semester ini',
    riwayatEvent: [
      {
        id: 'EVT-074',
        namaEvent: 'Kelas Inspirasi Akhir Pekan',
        tanggal: '08 Agu 2026',
        peran: 'Mitra Sponsor',
        statusKehadiran: 'Terdaftar',
        kontribusi: 'Rp 8.000.000',
      },
    ],
  },
  {
    id: 'DNR-006',
    nama: 'Maya Kusuma',
    kategori: 'Mitra Komunitas',
    totalDonasi: 'Rp 1.800.000',
    rating: 'C',
    catatanRating: 'Baru bergabung pada kampanye terbaru',
    riwayatEvent: [
      {
        id: 'EVT-088',
        namaEvent: 'Salurkan Paket Buku & Seragam',
        tanggal: '20 Sep 2026',
        peran: 'Donatur Individu',
        statusKehadiran: 'Absen',
        kontribusi: 'Rp 1.800.000',
      },
    ],
  },
];

function getRatingTone(rating: RatingDonatur): 'success' | 'warning' | 'neutral' {
  if (rating === 'A') return 'success';
  if (rating === 'B') return 'warning';
  return 'neutral';
}

interface PaginationBarProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
}

function PaginationBar({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = 'data',
}: PaginationBarProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIdx = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIdx = Math.min(totalItems, safePage * pageSize);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
      <p className="text-xs text-neutral-600 tabular-nums">
        Menampilkan <span className="font-semibold text-primary-900">{startIdx}–{endIdx}</span> dari{' '}
        <span className="font-semibold text-primary-900">{totalItems}</span> {itemLabel} (Hal. {safePage} / {totalPages})
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className="min-h-[40px] whitespace-nowrap rounded-full border border-neutral-100 bg-neutral-0 px-3.5 text-xs font-semibold text-primary-900 transition-colors hover:border-sky-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:pointer-events-none disabled:opacity-40"
        >
          Sebelumnya
        </button>

        {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
          <button
            key={pageNum}
            type="button"
            onClick={() => onPageChange(pageNum)}
            className={`min-h-[40px] min-w-[40px] whitespace-nowrap rounded-full border px-2.5 text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${safePage === pageNum
                ? 'border-primary-500 bg-primary-500 text-neutral-0'
                : 'border-neutral-100 bg-neutral-0 text-neutral-800 hover:border-sky-200 hover:bg-neutral-50'
              }`}
          >
            {pageNum}
          </button>
        ))}

        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          className="min-h-[40px] whitespace-nowrap rounded-full border border-neutral-100 bg-neutral-0 px-3.5 text-xs font-semibold text-primary-900 transition-colors hover:border-sky-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:pointer-events-none disabled:opacity-40"
        >
          Berikutnya
        </button>
      </div>
    </div>
  );
}

export default function DonaturEventRatingPage() {
  const { toast } = useToast();
  const [donaturList, setDonaturList] = useState<DonaturItem[]>(DATA_DONATUR_AWAL);
  const [filterRating, setFilterRating] = useState<'ALL' | RatingDonatur>('ALL');
  const [cariNama, setCariNama] = useState('');
  const [pageDonatur, setPageDonatur] = useState<number>(1);
  const [pageHistori, setPageHistori] = useState<number>(1);

  const handleUbahRating = (id: string, ratingBaru: RatingDonatur) => {
    const deskripsi: Record<RatingDonatur, string> = {
      A: 'Prioritas tinggi: loyal, aktif berdonasi & hadir di event',
      B: 'Potensial menengah: kontribusi cukup baik, perlu follow-up event',
      C: 'Perlu pendekatan awal: histori event/donasi masih terbatas',
    };

    setDonaturList((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, rating: ratingBaru, catatanRating: deskripsi[ratingBaru] } : d
      )
    );
    toast(`Rating donatur ${id} diperbarui menjadi Rating ${ratingBaru}.`, 'success');
  };

  const donaturTersaring = donaturList.filter((d) => {
    const cocokRating = filterRating === 'ALL' || d.rating === filterRating;
    const cocokNama =
      !cariNama.trim() ||
      d.nama.toLowerCase().includes(cariNama.trim().toLowerCase()) ||
      d.kategori.toLowerCase().includes(cariNama.trim().toLowerCase());
    return cocokRating && cocokNama;
  });

  const totalPagesDonatur = Math.max(1, Math.ceil(donaturTersaring.length / PAGE_SIZE_DONATUR));
  const safePageDonatur = Math.min(pageDonatur, totalPagesDonatur);
  const donaturPaginated = donaturTersaring.slice(
    (safePageDonatur - 1) * PAGE_SIZE_DONATUR,
    safePageDonatur * PAGE_SIZE_DONATUR
  );

  const semuaHistoriEvent = donaturList.flatMap((d) =>
    d.riwayatEvent.map((ev) => ({
      id: `${d.id}-${ev.id}`,
      kodeEvent: ev.id,
      namaEvent: ev.namaEvent,
      tanggal: ev.tanggal,
      namaDonatur: d.nama,
      ratingDonatur: d.rating,
      peran: ev.peran,
      statusKehadiran: ev.statusKehadiran,
      kontribusi: ev.kontribusi,
    }))
  );

  const totalPagesHistori = Math.max(1, Math.ceil(semuaHistoriEvent.length / PAGE_SIZE_HISTORI));
  const safePageHistori = Math.min(pageHistori, totalPagesHistori);
  const historiPaginated = semuaHistoriEvent.slice(
    (safePageHistori - 1) * PAGE_SIZE_HISTORI,
    safePageHistori * PAGE_SIZE_HISTORI
  );

  const kontenDaftarDonatur = (
    <div className="space-y-5">
      <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="w-full md:max-w-sm">
          <Input
            label="Cari Donatur / Kategori"
            placeholder="Ketik nama donatur atau CSR..."
            value={cariNama}
            onChange={(e) => {
              setCariNama(e.target.value);
              setPageDonatur(1);
            }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['ALL', 'A', 'B', 'C'] as const).map((tier) => {
            const aktif = filterRating === tier;
            return (
              <button
                key={tier}
                type="button"
                onClick={() => {
                  setFilterRating(tier);
                  setPageDonatur(1);
                }}
                className={`min-h-[40px] whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${aktif
                    ? 'border-primary-500 bg-primary-500 text-neutral-0'
                    : 'border-neutral-100 bg-neutral-0 text-primary-900 hover:border-sky-200 hover:bg-neutral-50'
                  }`}
              >
                {tier === 'ALL' ? 'Semua Rating' : `Rating ${tier}`}
              </button>
            );
          })}
        </div>
      </div>

      <DataTable
        keyExtractor={(row) => row.id}
        data={donaturPaginated}
        columns={[
          { header: 'ID', accessor: 'id' },
          { header: 'Nama Donatur', accessor: 'nama' },
          { header: 'Kategori', accessor: 'kategori' },
          { header: 'Total Donasi', accessor: 'totalDonasi', align: 'right' },
          {
            header: 'Jumlah Event',
            align: 'right',
            accessor: (row) => `${row.riwayatEvent.length} Event`,
          },
          {
            header: 'Rating',
            accessor: (row) => (
              <span className="inline-block whitespace-nowrap">
                <Badge tone={getRatingTone(row.rating)}>Rating {row.rating}</Badge>
              </span>
            ),
          },
          {
            header: 'Ubah Rating',
            align: 'right',
            accessor: (row) => (
              <div className="flex items-center justify-end gap-1.5">
                {(['A', 'B', 'C'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleUbahRating(row.id, r)}
                    className={`min-h-[40px] min-w-[40px] whitespace-nowrap rounded-full border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${row.rating === r
                        ? 'border-primary-500 bg-primary-500 text-neutral-0'
                        : 'border-neutral-100 bg-neutral-0 text-neutral-800 hover:border-sky-200 hover:bg-neutral-50'
                      }`}
                  >
                    {r}
                  </button>
                ))}
                <Link
                  href={`/donatur/${encodeURIComponent(row.id)}`}
                  className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-full px-3 text-xs font-semibold text-primary-700 underline hover:bg-primary-50 hover:text-primary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  Histori
                </Link>
              </div>
            ),
          },
        ]}
      />

      <PaginationBar
        currentPage={safePageDonatur}
        totalItems={donaturTersaring.length}
        pageSize={PAGE_SIZE_DONATUR}
        onPageChange={setPageDonatur}
        itemLabel="donatur"
      />
    </div>
  );

  const kontenSemuaHistori = (
    <div className="space-y-4">
      <DataTable
        keyExtractor={(row) => row.id}
        data={historiPaginated}
        columns={[
          { header: 'Kode Event', accessor: 'kodeEvent' },
          { header: 'Nama Event', accessor: 'namaEvent' },
          { header: 'Tanggal', accessor: 'tanggal' },
          { header: 'Donatur', accessor: 'namaDonatur' },
          {
            header: 'Rating',
            accessor: (row) => (
              <span className="inline-block whitespace-nowrap">
                <Badge tone={getRatingTone(row.ratingDonatur)}>Rating {row.ratingDonatur}</Badge>
              </span>
            ),
          },
          {
            header: 'Kehadiran',
            accessor: (row) => (
              <span className="inline-block whitespace-nowrap">
                <Badge
                  tone={
                    row.statusKehadiran === 'Hadir'
                      ? 'success'
                      : row.statusKehadiran === 'Terdaftar'
                        ? 'warning'
                        : 'neutral'
                  }
                >
                  {row.statusKehadiran}
                </Badge>
              </span>
            ),
          },
          { header: 'Kontribusi', accessor: 'kontribusi', align: 'right' },
        ]}
      />

      <PaginationBar
        currentPage={safePageHistori}
        totalItems={semuaHistoriEvent.length}
        pageSize={PAGE_SIZE_HISTORI}
        onPageChange={setPageHistori}
        itemLabel="riwayat event"
      />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="font-heading text-2xl font-bold text-primary-900">
            Donatur, Histori Event & Rating
          </h1>
          <Badge tone="info">Prototyping</Badge>
        </div>
        <p className="mt-1 text-sm text-neutral-600">
          Pantau klasifikasi rating donatur A/B/C, ubah tier secara langsung, dan cek riwayat keterlibatan di setiap event.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
          <p className="text-xs font-semibold uppercase text-neutral-600">Donatur Rating A</p>
          <p className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
            {donaturList.filter((d) => d.rating === 'A').length} Donatur
          </p>
        </div>
        <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
          <p className="text-xs font-semibold uppercase text-neutral-600">Donatur Rating B</p>
          <p className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
            {donaturList.filter((d) => d.rating === 'B').length} Donatur
          </p>
        </div>
        <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
          <p className="text-xs font-semibold uppercase text-neutral-600">Donatur Rating C</p>
          <p className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
            {donaturList.filter((d) => d.rating === 'C').length} Donatur
          </p>
        </div>
      </div>

      <Alert tone="info" title="Kriteria Rating A / B / C (Prototyping)">
        Rating A untuk donatur loyal & aktif di event, Rating B untuk partisipasi menengah, dan Rating C untuk donatur baru/jarang hadir. Klik tombol A, B, atau C pada baris donatur untuk mencoba perubahan status.
      </Alert>

      <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
        <Tabs
          defaultKey="donatur"
          items={[
            { key: 'donatur', label: 'Daftar Donatur & Rating', content: kontenDaftarDonatur },
            { key: 'histori', label: 'Semua Histori Event', content: kontenSemuaHistori },
          ]}
        />
      </div>
    </div>
  );
}
