'use client';

import React, { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';

export type DonaturRate = 'A' | 'B' | 'C';

export interface RiwayatEventDonasi {
  id: string;
  namaEvent: string;
  tanggal: string;
  nominal: number;
}

export interface ProfilDonaturRating {
  id: string;
  nama: string;
  kategori: string;
  frekuensiDonasi: number;
  totalDonasi: number;
  rate: DonaturRate;
  riwayatEvent: RiwayatEventDonasi[];
}

const DATA_DONATUR_RATING: ProfilDonaturRating[] = [
  {
    id: 'DNR-01',
    nama: 'PT Nusantara Sejahtera',
    kategori: 'Perusahaan / Korporat',
    frekuensiDonasi: 5,
    totalDonasi: 45000000,
    rate: 'A',
    riwayatEvent: [
      { id: 'EV-1', namaEvent: 'Beasiswa Anak Asuh Semester Ganjil', tanggal: '10 Okt 2026', nominal: 20000000 },
      { id: 'EV-2', namaEvent: 'Bantuan Perlengkapan Sekolah', tanggal: '04 Nov 2026', nominal: 15000000 },
      { id: 'EV-3', namaEvent: 'Renovasi Ruang Belajar Komunitas', tanggal: '01 Des 2026', nominal: 10000000 },
    ],
  },
  {
    id: 'DNR-02',
    nama: 'Budi Santoso',
    kategori: 'Donatur Individu',
    frekuensiDonasi: 3,
    totalDonasi: 7500000,
    rate: 'B',
    riwayatEvent: [
      { id: 'EV-4', namaEvent: 'Beasiswa Anak Asuh Semester Ganjil', tanggal: '15 Okt 2026', nominal: 2500000 },
      { id: 'EV-5', namaEvent: 'Bantuan Perlengkapan Sekolah', tanggal: '12 Nov 2026', nominal: 5000000 },
    ],
  },
  {
    id: 'DNR-03',
    nama: 'Siti Rahmawati',
    kategori: 'Donatur Individu',
    frekuensiDonasi: 1,
    totalDonasi: 1000000,
    rate: 'C',
    riwayatEvent: [
      { id: 'EV-6', namaEvent: 'Bantuan Perlengkapan Sekolah', tanggal: '08 Des 2026', nominal: 1000000 },
    ],
  },
];

function formatRupiah(nominal: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(nominal);
}

export function DonaturRiwayatRating() {
  const [filterRate, setFilterRate] = useState<'ALL' | DonaturRate>('ALL');
  const [selectedId, setSelectedId] = useState<string>(DATA_DONATUR_RATING[0].id);

  const daftarTersaring = useMemo(() => {
    if (filterRate === 'ALL') return DATA_DONATUR_RATING;
    return DATA_DONATUR_RATING.filter((item) => item.rate === filterRate);
  }, [filterRate]);

  const donaturAktif = useMemo(() => {
    return (
      daftarTersaring.find((item) => item.id === selectedId) ??
      daftarTersaring[0] ??
      DATA_DONATUR_RATING[0]
    );
  }, [daftarTersaring, selectedId]);

  const badgeToneByRate = (rate: DonaturRate): 'success' | 'info' | 'neutral' => {
    if (rate === 'A') return 'success';
    if (rate === 'B') return 'info';
    return 'neutral';
  };

  return (
    <section className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-100 pb-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-primary-900">
            Histori Event &amp; Rating Donatur
          </h2>
          <p className="text-sm text-neutral-600">
            Riwayat event yang pernah didukung dan rating keaktifan donatur (Rate A / B / C).
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(['ALL', 'A', 'B', 'C'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setFilterRate(r)}
              className={`min-h-[36px] px-3 py-1 text-xs font-semibold rounded-lg border transition-colors ${
                filterRate === r
                  ? 'bg-primary-500 text-white border-primary-500'
                  : 'bg-white text-neutral-600 border-neutral-100 hover:border-primary-500 hover:text-primary-700'
              }`}
            >
              {r === 'ALL' ? 'Semua Rate' : `Rate ${r}`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 space-y-2.5">
          {daftarTersaring.map((item) => {
            const aktif = donaturAktif?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors ${
                  aktif
                    ? 'bg-sky-50 border-primary-500'
                    : 'bg-white border-neutral-100 hover:bg-neutral-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-primary-900">{item.nama}</p>
                    <p className="text-xs text-neutral-600">{item.kategori}</p>
                  </div>
                  <Badge tone={badgeToneByRate(item.rate)}>Rate {item.rate}</Badge>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-neutral-800 tabular-nums">
                  <span>Frekuensi: {item.frekuensiDonasi}x donasi</span>
                  <span className="font-semibold text-primary-700">
                    {formatRupiah(item.totalDonasi)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-6 bg-neutral-50 p-4 rounded-xl border border-neutral-100 space-y-3">
          {donaturAktif ? (
            <>
              <div className="flex items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                <div>
                  <p className="text-xs font-semibold uppercase text-neutral-600">
                    Riwayat Event / Program
                  </p>
                  <h3 className="text-base font-bold text-primary-900">{donaturAktif.nama}</h3>
                </div>
                <Badge tone={badgeToneByRate(donaturAktif.rate)}>
                  Rate {donaturAktif.rate}
                </Badge>
              </div>

              <div className="space-y-2.5">
                {donaturAktif.riwayatEvent.map((ev) => (
                  <div
                    key={ev.id}
                    className="bg-white p-3 rounded-lg border border-neutral-100 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-primary-900">{ev.namaEvent}</p>
                      <p className="text-xs text-neutral-600">{ev.tanggal}</p>
                    </div>
                    <span className="text-sm font-bold text-primary-700 tabular-nums whitespace-nowrap">
                      {formatRupiah(ev.nominal)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-neutral-600">Tidak ada data donatur untuk filter ini.</p>
          )}
        </div>
      </div>
    </section>
  );
}
