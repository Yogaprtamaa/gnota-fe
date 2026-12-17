'use client';

import React, { Suspense, useMemo, useState, useSyncExternalStore } from 'react';
import { useParams } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface LowonganPublik {
  id: string;
  posisi: string;
  program: string;
  kuota: string;
  jadwal: string;
  status: 'Dibuka' | 'Ditutup';
}

interface PelamarPublik {
  id: string;
  kodeLowongan: string;
  nama: string;
  posisi: string;
  keahlian: string;
  ketersediaan: string;
  status: 'Menunggu' | 'Diterima' | 'Ditolak';
}

const STORAGE_LOWONGAN_KEY = 'gnota_relawan_lowongan_proto';
const STORAGE_PELAMAR_KEY = 'gnota_relawan_pelamar_proto';

const LOWONGAN_DEFAULT: LowonganPublik[] = [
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

function subscribeStorage(callback: () => void) {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

function getStoredLowonganRaw() {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(STORAGE_LOWONGAN_KEY);
  } catch {
    return null;
  }
}

function IsiFormPendaftaran() {
  const params = useParams<{ id: string }>();
  const idLowongan = params?.id ?? '';

  const rawStored = useSyncExternalStore(
    subscribeStorage,
    getStoredLowonganRaw,
    () => '__SERVER__',
  );

  const lowonganDitemukan = useMemo<LowonganPublik | null | undefined>(() => {
    if (rawStored === '__SERVER__') return undefined;
    try {
      const tersimpan: LowonganPublik[] = rawStored ? JSON.parse(rawStored) : [];
      const gabungan = [...tersimpan, ...LOWONGAN_DEFAULT];
      const unik = gabungan.filter(
        (item, idx, arr) => arr.findIndex((x) => x.id === item.id) === idx
      );
      return unik.find((item) => item.id.toLowerCase() === idLowongan.toLowerCase()) ?? null;
    } catch {
      return (
        LOWONGAN_DEFAULT.find((item) => item.id.toLowerCase() === idLowongan.toLowerCase()) ??
        null
      );
    }
  }, [rawStored, idLowongan]);

  const [nama, setNama] = useState('');
  const [keahlian, setKeahlian] = useState('');
  const [ketersediaan, setKetersediaan] = useState('');
  const [terkirim, setTerkirim] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lowonganDitemukan || !nama.trim() || !keahlian.trim() || !ketersediaan.trim()) return;

    try {
      const rawPelamar = localStorage.getItem(STORAGE_PELAMAR_KEY);
      const daftarLama: PelamarPublik[] = rawPelamar ? JSON.parse(rawPelamar) : [];

      const pelamarBaru: PelamarPublik = {
        id: `PLM-${Date.now().toString().slice(-4)}`,
        kodeLowongan: lowonganDitemukan.id,
        nama: nama.trim(),
        posisi: lowonganDitemukan.posisi,
        keahlian: keahlian.trim(),
        ketersediaan: ketersediaan.trim(),
        status: 'Menunggu',
      };

      localStorage.setItem(
        STORAGE_PELAMAR_KEY,
        JSON.stringify([pelamarBaru, ...daftarLama])
      );
      setTerkirim(true);
      setNama('');
      setKeahlian('');
      setKetersediaan('');
    } catch {
      // Abaikan error penyimpanan lokal
    }
  };

  if (lowonganDitemukan === undefined) {
    return (
      <main className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <p className="text-sm text-neutral-600">Memuat data lowongan...</p>
      </main>
    );
  }

  if (!lowonganDitemukan) {
    return (
      <main className="min-h-screen bg-neutral-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm text-center space-y-3">
          <h1 className="text-lg font-bold text-primary-900">Lowongan tidak ditemukan</h1>
          <p className="text-sm text-neutral-600">
            Tautan mungkin sudah tidak berlaku atau dibuat di sesi browser lain.
          </p>
          <a
            href="/relawan"
            className="inline-block text-sm font-semibold text-primary-700 underline"
          >
            Kembali ke sistem internal
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-neutral-50 py-10 px-4">
      <div className="max-w-xl mx-auto bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-5">
        <div className="border-b border-neutral-100 pb-4 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-primary-700">{lowonganDitemukan.id}</span>
            <Badge tone={lowonganDitemukan.status === 'Dibuka' ? 'success' : 'neutral'}>
              {lowonganDitemukan.status}
            </Badge>
          </div>
          <h1 className="font-heading text-xl font-bold text-primary-900">
            {lowonganDitemukan.posisi}
          </h1>
          <p className="text-sm text-neutral-600">
            {lowonganDitemukan.program} • {lowonganDitemukan.jadwal}
          </p>
        </div>

        {terkirim ? (
          <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-2">
            <p className="text-sm font-bold text-primary-900">Pendaftaran berhasil dikirim</p>
            <p className="text-sm text-neutral-800">
              Data kamu sudah masuk ke daftar pendaftar pada halaman manajemen relawan.
            </p>
            <button
              type="button"
              onClick={() => setTerkirim(false)}
              className="mt-2 px-4 py-2 text-xs font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-700"
            >
              Kirim Pendaftaran Lain
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nama Lengkap"
              placeholder="Masukkan nama lengkap"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
            />
            <Input
              label="Keahlian / Pengalaman"
              placeholder="Contoh: Mengajar, dokumentasi, logistik"
              value={keahlian}
              onChange={(e) => setKeahlian(e.target.value)}
            />
            <Input
              label="Ketersediaan Waktu"
              placeholder="Contoh: Sabtu & Minggu pagi"
              value={ketersediaan}
              onChange={(e) => setKetersediaan(e.target.value)}
            />
            <button
              type="submit"
              disabled={lowonganDitemukan.status !== 'Dibuka'}
              className="w-full min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-700 disabled:opacity-50"
            >
              {lowonganDitemukan.status === 'Dibuka'
                ? 'Kirim Pendaftaran Relawan'
                : 'Lowongan Sudah Ditutup'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export default function FormPendaftaranRelawanPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
          <p className="text-sm text-neutral-600">Memuat halaman...</p>
        </main>
      }
    >
      <IsiFormPendaftaran />
    </Suspense>
  );
}
