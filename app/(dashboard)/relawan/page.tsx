// app/(dashboard)/relawan/page.tsx
'use client';

import React, { useState } from 'react';
import { Tabs } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import { Alert } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';

interface LowonganItem {
  id: string;
  posisi: string;
  program: string;
  kuota: string;
  jadwal: string;
  status: 'Dibuka' | 'Ditutup';
}

interface PelamarItem {
  id: string;
  nama: string;
  posisi: string;
  keahlian: string;
  ketersediaan: string;
  status: 'Menunggu' | 'Diterima' | 'Ditolak';
}

const DATA_LOWONGAN_AWAL: LowonganItem[] = [
  {
    id: 'REL-001',
    posisi: 'Pendamping Literasi & Belajar',
    program: 'Program Pendidikan Anak Asuh',
    kuota: '3 / 5 Orang',
    jadwal: 'Des 2026 – Feb 2027',
    status: 'Dibuka',
  },
  {
    id: 'REL-002',
    posisi: 'Koordinator Logistik & Distribusi',
    program: 'Penyaluran Paket Perlengkapan Sekolah',
    kuota: '2 / 2 Orang',
    jadwal: 'Jan 2027',
    status: 'Ditutup',
  },
];

const DATA_PELAMAR_AWAL: PelamarItem[] = [
  {
    id: 'PLM-001',
    nama: 'Nadia Putri Maharani',
    posisi: 'Pendamping Literasi & Belajar',
    keahlian: 'Mengajar dasar, komunikasi anak',
    ketersediaan: 'Sabtu & Minggu (08.00–15.00 WIB)',
    status: 'Menunggu',
  },
  {
    id: 'PLM-002',
    nama: 'Rizky Pratama',
    posisi: 'Pendamping Literasi & Belajar',
    keahlian: 'Dokumentasi kegiatan & pendataan',
    ketersediaan: 'Sabtu (09.00–14.00 WIB)',
    status: 'Diterima',
  },
];

export default function RelawanPrototypingPage() {
  const [lowongan, setLowongan] = useState<LowonganItem[]>(DATA_LOWONGAN_AWAL);
  const [pelamar, setPelamar] = useState<PelamarItem[]>(DATA_PELAMAR_AWAL);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form input cepat untuk menambah kebutuhan/lowongan baru
  const [posisiInput, setPosisiInput] = useState('');
  const [programInput, setProgramInput] = useState('');
  const [kuotaInput, setKuotaInput] = useState('');

  const handleBuatLowongan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!posisiInput.trim() || !programInput.trim()) return;

    const baru: LowonganItem = {
      id: `REL-00${lowongan.length + 1}`,
      posisi: posisiInput,
      program: programInput,
      kuota: `0 / ${kuotaInput || '3'} Orang`,
      jadwal: 'Periode Berjalan',
      status: 'Dibuka',
    };

    setLowongan([baru, ...lowongan]);
    setPosisiInput('');
    setProgramInput('');
    setKuotaInput('');
  };

  const handleSalinLink = (id: string) => {
    const url = `${typeof window !== 'undefined' ? window.location.origin : ''}/relawan/daftar/${id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSeleksiPelamar = (id: string, statusBaru: 'Diterima' | 'Ditolak') => {
    setPelamar((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: statusBaru } : item))
    );
  };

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
          className="min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2 transition-colors"
        >
          + Buka Lowongan
        </button>
      </form>

      <DataTable
        keyExtractor={(row) => row.id}
        data={lowongan}
        columns={[
          { header: 'Kode', accessor: 'id' },
          { header: 'Posisi Relawan', accessor: 'posisi' },
          { header: 'Program / Kegiatan', accessor: 'program' },
          { header: 'Kuota', accessor: 'kuota', align: 'right' },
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
                  className="min-h-[44px] px-3 py-1.5 text-xs font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
                >
                  {copiedId === row.id ? 'Tersalin!' : 'Salin Link'}
                </button>
              </div>
            ),
          },
        ]}
      />
    </div>
  );

  const kontenPelamar = (
    <div className="space-y-4">
      <DataTable
        keyExtractor={(row) => row.id}
        data={pelamar}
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
                    className="min-h-[44px] px-3 py-1.5 text-xs font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  >
                    Terima
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSeleksiPelamar(row.id, 'Ditolak')}
                    className="min-h-[44px] px-3 py-1.5 text-xs font-semibold text-danger border border-danger rounded-lg bg-white hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-sky-400"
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
            Alur ringkas pengelolaan kebutuhan relawan program, publikasi form pendaftaran eksternal, dan seleksi pendaftar[cite: 4, 9].
          </p>
        </div>
      </div>

      {/* Ringkasan Statistik Cepat */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-neutral-100 shadow-sm">
          <p className="text-xs font-semibold uppercase text-neutral-600">Lowongan Dibuka</p>
          <p className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
            {lowongan.filter((l) => l.status === 'Dibuka').length} Program
          </p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-neutral-100 shadow-sm">
          <p className="text-xs font-semibold uppercase text-neutral-600">Total Pendaftar</p>
          <p className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
            {pelamar.length} Orang
          </p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-neutral-100 shadow-sm">
          <p className="text-xs font-semibold uppercase text-neutral-600">Menunggu Seleksi</p>
          <p className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
            {pelamar.filter((p) => p.status === 'Menunggu').length} Pendaftar
          </p>
        </div>
      </div>

      <Alert tone="info" title="Mode Prototyping (Konsep Fleksibel)">
        Alur dibuat sederhana dan umum agar mudah disesuaikan dengan kebutuhan operasional berbagai yayasan: buat kebutuhan lowongan, bagikan tautan formulir publik tanpa login, lalu seleksi kandidat yang masuk[cite: 4, 9].
      </Alert>

      <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-sm">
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