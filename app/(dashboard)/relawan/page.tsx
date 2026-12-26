'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Tabs } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import { Alert } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

interface LowonganItem {
  id: string;
  posisi: string;
  program: string;
  kuotaTerisi: number;
  kuotaTarget: number;
  jadwal: string;
  status: 'Dibuka' | 'Ditutup';
}

interface PelamarItem {
  id: string;
  lowonganId: string;
  nama: string;
  posisi: string;
  keahlian: string;
  ketersediaan: string;
  status: 'Menunggu' | 'Diterima' | 'Ditolak';
}

const PAGE_SIZE_LOWONGAN = 5;
const PAGE_SIZE_PELAMAR = 5;

const DATA_LOWONGAN_AWAL: LowonganItem[] = [
  {
    id: 'REL-001',
    posisi: 'Pendamping Literasi & Belajar',
    program: 'Program Pendidikan Anak Asuh',
    kuotaTerisi: 3,
    kuotaTarget: 5,
    jadwal: 'Des 2026 – Feb 2027',
    status: 'Dibuka',
  },
  {
    id: 'REL-002',
    posisi: 'Koordinator Logistik & Distribusi',
    program: 'Penyaluran Paket Perlengkapan Sekolah',
    kuotaTerisi: 2,
    kuotaTarget: 2,
    jadwal: 'Jan 2027',
    status: 'Ditutup',
  },
];

const DATA_PELAMAR_AWAL: PelamarItem[] = [
  {
    id: 'PLM-001',
    lowonganId: 'REL-001',
    nama: 'Nadia Putri Maharani',
    posisi: 'Pendamping Literasi & Belajar',
    keahlian: 'Mengajar dasar, komunikasi anak',
    ketersediaan: 'Sabtu & Minggu (08.00–15.00 WIB)',
    status: 'Menunggu',
  },
  {
    id: 'PLM-002',
    lowonganId: 'REL-001',
    nama: 'Rizky Pratama',
    posisi: 'Pendamping Literasi & Belajar',
    keahlian: 'Dokumentasi kegiatan & pendataan',
    ketersediaan: 'Sabtu (09.00–14.00 WIB)',
    status: 'Diterima',
  },
];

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
            className={`min-h-[40px] min-w-[40px] whitespace-nowrap rounded-full border px-2.5 text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              safePage === pageNum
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

export default function RelawanPrototypingPage() {
  const { toast } = useToast();
  const [lowongan, setLowongan] = useState<LowonganItem[]>(DATA_LOWONGAN_AWAL);
  const [pelamar, setPelamar] = useState<PelamarItem[]>(DATA_PELAMAR_AWAL);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pageLowongan, setPageLowongan] = useState<number>(1);
  const [pagePelamar, setPagePelamar] = useState<number>(1);

  const [posisiInput, setPosisiInput] = useState('');
  const [programInput, setProgramInput] = useState('');
  const [kuotaInput, setKuotaInput] = useState('');

  const handleBuatLowongan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!posisiInput.trim() || !programInput.trim()) return;

    const targetAngka = Math.max(1, Number(kuotaInput) || 3);
    const kodeBaru = `REL-${String(lowongan.length + 1).padStart(3, '0')}`;
    const baru: LowonganItem = {
      id: kodeBaru,
      posisi: posisiInput.trim(),
      program: programInput.trim(),
      kuotaTerisi: 0,
      kuotaTarget: targetAngka,
      jadwal: 'Periode Berjalan',
      status: 'Dibuka',
    };

    setLowongan([baru, ...lowongan]);
    setPageLowongan(1);
    setPosisiInput('');
    setProgramInput('');
    setKuotaInput('');
    toast(`Lowongan ${baru.posisi} (${kodeBaru}) dibuka.`, 'success');
  };

  const handleSalinLink = (id: string) => {
    const url = `${typeof window !== 'undefined' ? window.location.origin : ''}/relawan/daftar/${id}`;
    navigator.clipboard?.writeText(url);
    setCopiedId(id);
    toast(`Tautan formulir ${id} disalin ke clipboard.`, 'info');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSeleksiPelamar = (id: string, statusBaru: 'Diterima' | 'Ditolak') => {
    setPelamar((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: statusBaru } : item))
    );
    toast(
      `Status pendaftar diperbarui menjadi ${statusBaru}.`,
      statusBaru === 'Diterima' ? 'success' : 'warning',
    );
  };

  const totalPagesLowongan = Math.max(1, Math.ceil(lowongan.length / PAGE_SIZE_LOWONGAN));
  const safePageLowongan = Math.min(pageLowongan, totalPagesLowongan);
  const lowonganPaginated = lowongan.slice(
    (safePageLowongan - 1) * PAGE_SIZE_LOWONGAN,
    safePageLowongan * PAGE_SIZE_LOWONGAN
  );

  const totalPagesPelamar = Math.max(1, Math.ceil(pelamar.length / PAGE_SIZE_PELAMAR));
  const safePagePelamar = Math.min(pagePelamar, totalPagesPelamar);
  const pelamarPaginated = pelamar.slice(
    (safePagePelamar - 1) * PAGE_SIZE_PELAMAR,
    safePagePelamar * PAGE_SIZE_PELAMAR
  );

  const kontenLowongan = (
    <div className="space-y-6">
      <form
        onSubmit={handleBuatLowongan}
        className="p-4 rounded-xl bg-sky-50 border border-sky-200 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
      >
        <Input
          label="Posisi Relawan"
          placeholder="Contoh: Fasilitator Acara"
          value={posisiInput}
          onChange={(e) => setPosisiInput(e.target.value)}
        />
        <Input
          label="Program / Kegiatan"
          placeholder="Nama program yayasan"
          value={programInput}
          onChange={(e) => setProgramInput(e.target.value)}
        />
        <Input
          label="Kebutuhan Kuota"
          type="number"
          placeholder="5"
          value={kuotaInput}
          onChange={(e) => setKuotaInput(e.target.value)}
        />
        <button
          type="submit"
          className="min-h-[44px] rounded-full bg-primary-500 px-4 py-2 text-sm font-semibold text-neutral-0 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2"
        >
          + Buka Lowongan
        </button>
      </form>

      <DataTable
        keyExtractor={(row) => row.id}
        data={lowonganPaginated}
        columns={[
          { header: 'Kode', accessor: 'id' },
          { header: 'Posisi Relawan', accessor: 'posisi' },
          { header: 'Program / Kegiatan', accessor: 'program' },
          {
            header: 'Kuota',
            align: 'right',
            accessor: (row) => (
              <Link
                href={`/relawan/lowongan/${encodeURIComponent(row.id)}`}
                className="min-h-[36px] inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-lg border border-sky-200 bg-sky-50 text-primary-700 underline hover:bg-sky-100 tabular-nums whitespace-nowrap transition-colors"
              >
                {row.kuotaTerisi} / {row.kuotaTarget} Orang
              </Link>
            ),
          },
          {
            header: 'Status',
            accessor: (row) => (
              <Badge tone={row.status === 'Dibuka' ? 'success' : 'neutral'}>
                {row.status}
              </Badge>
            ),
          },
          {
            header: 'Tautan Pendaftaran',
            align: 'right',
            accessor: (row) => (
              <div className="flex items-center justify-end gap-2">
                <a
                  href={`/relawan/daftar/${row.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] inline-flex items-center px-3 py-1.5 text-xs font-medium text-primary-700 underline hover:text-primary-500"
                >
                  Lihat Form
                </a>
                <button
                  type="button"
                  onClick={() => handleSalinLink(row.id)}
                  className="min-h-[40px] rounded-full bg-primary-500 px-3.5 py-1.5 text-xs font-semibold text-neutral-0 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  {copiedId === row.id ? 'Tersalin!' : 'Salin Link'}
                </button>
              </div>
            ),
          },
        ]}
      />

      <PaginationBar
        currentPage={safePageLowongan}
        totalItems={lowongan.length}
        pageSize={PAGE_SIZE_LOWONGAN}
        onPageChange={setPageLowongan}
        itemLabel="lowongan"
      />
    </div>
  );

  const kontenPelamar = (
    <div className="space-y-4">
      <DataTable
        keyExtractor={(row) => row.id}
        data={pelamarPaginated}
        columns={[
          { header: 'Nama Pendaftar', accessor: 'nama' },
          { header: 'Posisi Dilamar', accessor: 'posisi' },
          { header: 'Keahlian', accessor: 'keahlian' },
          { header: 'Ketersediaan Waktu', accessor: 'ketersediaan' },
          {
            header: 'Status',
            accessor: (row) => (
              <Badge
                tone={
                  row.status === 'Diterima'
                    ? 'success'
                    : row.status === 'Ditolak'
                      ? 'danger'
                      : 'warning'
                }
              >
                {row.status}
              </Badge>
            ),
          },
          {
            header: 'Aksi Seleksi',
            align: 'right',
            accessor: (row) =>
              row.status === 'Menunggu' ? (
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleSeleksiPelamar(row.id, 'Diterima')}
                    className="min-h-[40px] rounded-full bg-primary-500 px-3.5 py-1.5 text-xs font-semibold text-neutral-0 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    Terima
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSeleksiPelamar(row.id, 'Ditolak')}
                    className="min-h-[40px] rounded-full border border-danger bg-neutral-0 px-3.5 py-1.5 text-xs font-semibold text-danger transition-colors hover:bg-danger/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    Tolak
                  </button>
                </div>
              ) : (
                <span className="text-xs text-neutral-600">Keputusan tercatat</span>
              ),
          },
        ]}
      />

      <PaginationBar
        currentPage={safePagePelamar}
        totalItems={pelamar.length}
        pageSize={PAGE_SIZE_PELAMAR}
        onPageChange={setPagePelamar}
        itemLabel="pendaftar"
      />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-heading text-2xl font-bold text-primary-900">
              Manajemen Relawan
            </h1>
            <Badge tone="info">Prototyping</Badge>
          </div>
          <p className="mt-1 text-sm text-neutral-600">
            Alur ringkas pengelolaan kebutuhan relawan program, publikasi form pendaftaran eksternal, dan seleksi pendaftar.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
          <p className="text-xs font-semibold uppercase text-neutral-600">Lowongan Dibuka</p>
          <p className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
            {lowongan.filter((l) => l.status === 'Dibuka').length} Program
          </p>
        </div>
        <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
          <p className="text-xs font-semibold uppercase text-neutral-600">Total Pendaftar</p>
          <p className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
            {pelamar.length} Orang
          </p>
        </div>
        <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
          <p className="text-xs font-semibold uppercase text-neutral-600">Menunggu Seleksi</p>
          <p className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
            {pelamar.filter((p) => p.status === 'Menunggu').length} Pendaftar
          </p>
        </div>
      </div>

      <Alert tone="info" title="Mode Prototyping (Fokus Tampilan)">
        Prototipe UI untuk membuat lowongan, menyalin tautan pendaftaran, dan menyeleksi pendaftar relawan.
      </Alert>

      <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
        <Tabs
          defaultKey="lowongan"
          items={[
            { key: 'lowongan', label: 'Lowongan & Kebutuhan', content: kontenLowongan },
            { key: 'pelamar', label: 'Daftar Pendaftar', content: kontenPelamar },
          ]}
        />
      </div>
    </div>
  );
}
