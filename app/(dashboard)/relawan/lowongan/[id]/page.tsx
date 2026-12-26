'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import { Alert } from '@/components/ui/alert';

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

const DATA_LOWONGAN: LowonganItem[] = [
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

const DATA_PELAMAR: PelamarItem[] = [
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
    {
        id: 'PLM-003',
        lowonganId: 'REL-001',
        nama: 'Dimas Arya Saputra',
        posisi: 'Pendamping Literasi & Belajar',
        keahlian: 'Pendampingan tugas sekolah',
        ketersediaan: 'Minggu (10.00–16.00 WIB)',
        status: 'Diterima',
    },
    {
        id: 'PLM-004',
        lowonganId: 'REL-001',
        nama: 'Aulia Rahma',
        posisi: 'Pendamping Literasi & Belajar',
        keahlian: 'Dongeng edukatif & permainan anak',
        ketersediaan: 'Sabtu (13.00–17.00 WIB)',
        status: 'Diterima',
    },
    {
        id: 'PLM-005',
        lowonganId: 'REL-002',
        nama: 'Fajar Nugroho',
        posisi: 'Koordinator Logistik & Distribusi',
        keahlian: 'Manajemen stok & pengiriman barang',
        ketersediaan: 'Jumat & Sabtu (09.00–15.00 WIB)',
        status: 'Diterima',
    },
    {
        id: 'PLM-006',
        lowonganId: 'REL-002',
        nama: 'Tari Kusuma',
        posisi: 'Koordinator Logistik & Distribusi',
        keahlian: 'Rekapitulasi data & koordinasi lapangan',
        ketersediaan: 'Sabtu (08.00–13.00 WIB)',
        status: 'Diterima',
    },
];

export default function DetailLowonganRelawanPage() {
    const params = useParams<{ id: string }>();
    const idParam = decodeURIComponent(params?.id ?? 'REL-001');

    const lowongan = DATA_LOWONGAN.find((item) => item.id === idParam) ?? DATA_LOWONGAN[0];
    const [daftarOrang, setDaftarOrang] = useState<PelamarItem[]>(
        DATA_PELAMAR.filter((p) => p.lowonganId === lowongan.id)
    );

    const handleSeleksi = (id: string, statusBaru: 'Diterima' | 'Ditolak') => {
        setDaftarOrang((prev) =>
            prev.map((item) => (item.id === id ? { ...item, status: statusBaru } : item))
        );
    };

    const jumlahDiterima = daftarOrang.filter((item) => item.status === 'Diterima').length;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                        <h1 className="font-heading text-2xl font-bold text-primary-900">
                            {lowongan.posisi}
                        </h1>
                        <Badge tone="info">{lowongan.id}</Badge>
                        <Badge tone={lowongan.status === 'Dibuka' ? 'success' : 'neutral'}>
                            {lowongan.status}
                        </Badge>
                    </div>
                    <p className="mt-1 text-sm text-neutral-600">
                        {lowongan.program} • Jadwal: {lowongan.jadwal}
                    </p>
                </div>

                <Link
                    href="/relawan"
                    className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-full border border-neutral-100 bg-neutral-0 px-4 py-2 text-xs font-semibold text-primary-900 transition-colors hover:border-sky-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                    ← Kembali ke Manajemen Relawan
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
                    <p className="text-xs font-semibold uppercase text-neutral-600">Kuota Lowongan</p>
                    <p className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
                        {lowongan.kuotaTerisi} / {lowongan.kuotaTarget} Orang
                    </p>
                </div>
                <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
                    <p className="text-xs font-semibold uppercase text-neutral-600">Total Orang Terdata</p>
                    <p className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
                        {daftarOrang.length} Orang
                    </p>
                </div>
                <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
                    <p className="text-xs font-semibold uppercase text-neutral-600">Status Diterima</p>
                    <p className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
                        {jumlahDiterima} Orang
                    </p>
                </div>
            </div>

            <Alert tone="info" title="Halaman Detail Kuota Relawan">
                Menampilkan daftar orang dan status seleksi untuk lowongan {lowongan.id}.
            </Alert>

            <div className="space-y-4 rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
                <h2 className="font-heading text-base font-bold text-primary-900">
                    Daftar Orang pada Lowongan {lowongan.id}
                </h2>

                <DataTable
                    keyExtractor={(person) => person.id}
                    data={daftarOrang}
                    columns={[
                        { header: 'Nama', accessor: 'nama' },
                        { header: 'Keahlian', accessor: 'keahlian' },
                        { header: 'Ketersediaan Waktu', accessor: 'ketersediaan' },
                        {
                            header: 'Status',
                            accessor: (person) => (
                                <span className="inline-block whitespace-nowrap">
                                    <Badge
                                        tone={
                                            person.status === 'Diterima'
                                                ? 'success'
                                                : person.status === 'Ditolak'
                                                    ? 'danger'
                                                    : 'warning'
                                        }
                                    >
                                        {person.status}
                                    </Badge>
                                </span>
                            ),
                        },
                        {
                            header: 'Aksi Seleksi',
                            align: 'right',
                            accessor: (person) =>
                                person.status === 'Menunggu' ? (
                                    <div className="flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleSeleksi(person.id, 'Diterima')}
                                            className="min-h-[40px] rounded-full bg-primary-500 px-3.5 py-1 text-xs font-semibold text-neutral-0 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                                        >
                                            Terima
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleSeleksi(person.id, 'Ditolak')}
                                            className="min-h-[40px] rounded-full border border-danger bg-neutral-0 px-3.5 py-1 text-xs font-semibold text-danger transition-colors hover:bg-danger/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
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
        </div>
    );
}
