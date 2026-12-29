"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  ExternalLink,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { PendaftarTable } from "@/components/relawan/pendaftar-table";
import { RelawanDetailDrawer } from "@/components/relawan/relawan-detail-drawer";
import type {
  PendaftarRelawanItem,
  StatusPendaftarRelawan,
} from "@/components/relawan/types";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  FilterDropdown,
  type FilterDropdownOption,
} from "@/components/ui/filter-dropdown";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

type StatusLowongan = "Dibuka" | "Ditutup";
type FilterStatusLowongan = "ALL" | StatusLowongan;
type FilterStatusPendaftar = "ALL" | StatusPendaftarRelawan;

interface LowonganRelawanItem {
  readonly id: string;
  readonly posisi: string;
  readonly program: string;
  readonly kuotaTerisi: number;
  readonly kuotaTotal: number;
  readonly status: StatusLowongan;
}

const PAGE_SIZE_LOWONGAN = 5;
const PAGE_SIZE_PENDAFTAR = 5;

function getDetailLowonganPath(id: string): string {
  return `/relawan/lowongan/${encodeURIComponent(id)}`;
}

function getFormPendaftaranPath(id: string): string {
  // Sesuaikan bila rute form publik di folder app/ menggunakan path lain.
  return `/relawan/daftar/${encodeURIComponent(id)}`;
}

const DATA_LOWONGAN_AWAL: LowonganRelawanItem[] = [
  {
    id: "REL-001",
    posisi: "Pendamping Literasi & Belajar",
    program: "Program Pendidikan Anak Asuh",
    kuotaTerisi: 3,
    kuotaTotal: 5,
    status: "Dibuka",
  },
  {
    id: "REL-002",
    posisi: "Koordinator Logistik & Distribusi",
    program: "Penyaluran Paket Perlengkapan Sekolah",
    kuotaTerisi: 2,
    kuotaTotal: 2,
    status: "Ditutup",
  },
];

const DATA_PENDAFTAR_AWAL: PendaftarRelawanItem[] = [
  {
    id: "REG-001",
    nama: "Rina Kartika",
    email: "rina.kartika@example.com",
    proyekDilamar: "Pendamping Literasi & Belajar",
    keahlian: "Mengajar & Bercerita",
    kontak: "0812-3456-7890",
    status: "Menunggu",
    tanggalDaftar: "22 Des 2026",
    domisili: "Jakarta Timur",
    ketersediaan: "Akhir pekan (Sabtu - Minggu)",
    motivasi:
      "Ingin membantu meningkatkan minat baca anak asuh melalui sesi belajar interaktif dan menyenangkan.",
    pengalaman:
      "Relawan pengajar taman baca komunitas selama 2 tahun di Jakarta.",
  },
  {
    id: "REG-002",
    nama: "Dimas Pratama",
    email: "dimas.pratama@example.com",
    proyekDilamar: "Pendamping Literasi & Belajar",
    keahlian: "Matematika Dasar & Mentoring",
    kontak: "0813-9876-5432",
    status: "Diterima",
    tanggalDaftar: "19 Des 2026",
    domisili: "Depok",
    ketersediaan: "Sabtu pagi & sore",
    motivasi:
      "Terbiasa mendampingi siswa SD dalam memahami pelajaran dasar secara bertahap.",
    pengalaman: "Mentor kelas bimbingan belajar gratis mahasiswa.",
    catatanAdmin: "Jadwal cocok dengan sesi kelas literasi bulan Januari.",
  },
  {
    id: "REG-003",
    nama: "Nadia Putri",
    email: "nadia.putri@example.com",
    proyekDilamar: "Koordinator Logistik & Distribusi",
    keahlian: "Manajemen Barang & Dokumentasi",
    kontak: "0857-2233-4455",
    status: "Menunggu",
    tanggalDaftar: "24 Des 2026",
    domisili: "Bekasi",
    ketersediaan: "Hari kerja (fleksibel) & Sabtu",
    motivasi:
      "Tertarik mendukung kerapian pencatatan stok serta distribusi perlengkapan sekolah.",
    pengalaman: "Koordinator logistik kegiatan bakti sosial kampus.",
  },
  {
    id: "REG-004",
    nama: "Fajar Nugroho",
    email: "fajar.nugroho@example.com",
    proyekDilamar: "Koordinator Logistik & Distribusi",
    keahlian: "Operasional Lapangan & Pengemudi",
    kontak: "0821-6677-8899",
    status: "Ditolak",
    tanggalDaftar: "15 Des 2026",
    domisili: "Jakarta Selatan",
    ketersediaan: "Hanya Minggu sore",
    motivasi: "Ingin berkontribusi membantu pengiriman paket ke sekolah mitra.",
    pengalaman: "Relawan distribusi acara sosial lingkungan.",
    catatanAdmin:
      "Kuota posisi telah terpenuhi dan jadwal pengiriman jatuh pada Sabtu pagi.",
  },
];

interface SearchInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  clearLabel: string;
}

function SearchInput({
  label,
  placeholder,
  value,
  onChange,
  clearLabel,
}: SearchInputProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-xs font-medium text-primary-900"
      >
        {label}
      </label>
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-600"
          strokeWidth={1.8}
        />
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          inputMode="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && value) {
              event.preventDefault();
              onChange("");
            }
          }}
          placeholder={placeholder}
          className="min-h-11 w-full rounded-xl border border-primary-100 bg-neutral-0 py-2 pl-10 pr-11 text-base text-neutral-800 placeholder:text-neutral-600 transition-colors hover:border-sky-200 focus-visible:border-primary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-1 sm:text-sm [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
        />
        {value ? (
          <button
            type="button"
            onClick={() => {
              onChange("");
              inputRef.current?.focus({ preventScroll: true });
            }}
            aria-label={clearLabel}
            className="absolute right-0.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-sky-50 hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.9} />
          </button>
        ) : null}
      </div>
    </div>
  );
}

interface PaginationBarProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  itemLabel: string;
}

function PaginationBar({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel,
}: PaginationBarProps) {
  if (totalItems === 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIdx = (safePage - 1) * pageSize + 1;
  const endIdx = Math.min(totalItems, safePage * pageSize);

  return (
    <nav
      aria-label={`Navigasi halaman ${itemLabel}`}
      className="flex flex-col justify-between gap-3 pt-2 sm:flex-row sm:items-center"
    >
      <p className="text-xs text-neutral-600 tabular-nums">
        Menampilkan{" "}
        <span className="font-semibold text-primary-900">
          {startIdx}-{endIdx}
        </span>{" "}
        dari{" "}
        <span className="font-semibold text-primary-900">{totalItems}</span>{" "}
        {itemLabel} (Hal. {safePage} / {totalPages})
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className="min-h-10 whitespace-nowrap rounded-full border border-neutral-100 bg-neutral-0 px-3.5 text-xs font-semibold text-primary-900 transition-colors hover:border-sky-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:pointer-events-none disabled:opacity-40"
        >
          Sebelumnya
        </button>

        {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
          (pageNum) => {
            const isCurrent = safePage === pageNum;
            return (
              <button
                key={pageNum}
                type="button"
                aria-label={`Halaman ${pageNum}`}
                aria-current={isCurrent ? "page" : undefined}
                onClick={() => onPageChange(pageNum)}
                className={cn(
                  "min-h-10 min-w-10 whitespace-nowrap rounded-full border px-2.5 text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                  isCurrent
                    ? "border-primary-500 bg-primary-500 text-neutral-0"
                    : "border-neutral-100 bg-neutral-0 text-neutral-800 hover:border-sky-200 hover:bg-neutral-50",
                )}
              >
                {pageNum}
              </button>
            );
          },
        )}

        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          className="min-h-10 whitespace-nowrap rounded-full border border-neutral-100 bg-neutral-0 px-3.5 text-xs font-semibold text-primary-900 transition-colors hover:border-sky-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:pointer-events-none disabled:opacity-40"
        >
          Berikutnya
        </button>
      </div>
    </nav>
  );
}

interface EmptyFilterStateProps {
  title: string;
  description: string;
  onReset: () => void;
}

function EmptyFilterState({
  title,
  description,
  onReset,
}: EmptyFilterStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-primary-100 bg-sky-50/40 px-6 py-10 text-center">
      <p className="font-heading text-base font-semibold text-primary-900">
        {title}
      </p>
      <p className="mt-1 max-w-md text-xs leading-relaxed text-neutral-600">
        {description}
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl border border-primary-500 bg-neutral-0 px-4 py-2 text-xs font-semibold text-primary-700 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
      >
        <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
        <span>Reset filter</span>
      </button>
    </div>
  );
}

export default function RelawanPage() {
  const { toast } = useToast();
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [lowonganList] = useState<LowonganRelawanItem[]>(DATA_LOWONGAN_AWAL);
  const [pendaftarList, setPendaftarList] =
    useState<PendaftarRelawanItem[]>(DATA_PENDAFTAR_AWAL);
  const [selectedRelawanId, setSelectedRelawanId] = useState<string | null>(
    null,
  );
  const [copiedLowonganId, setCopiedLowonganId] = useState<string | null>(null);

  // Filter & pagination tab Lowongan Relawan
  const [cariLowongan, setCariLowongan] = useState("");
  const [filterStatusLowongan, setFilterStatusLowongan] =
    useState<FilterStatusLowongan>("ALL");
  const [pageLowongan, setPageLowongan] = useState<number>(1);

  // Filter & pagination tab Daftar Pendaftar Relawan
  const [cariPendaftar, setCariPendaftar] = useState("");
  const [filterStatusPendaftar, setFilterStatusPendaftar] =
    useState<FilterStatusPendaftar>("ALL");
  const [pagePendaftar, setPagePendaftar] = useState<number>(1);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Derived state dari daftar penuh agar drawer selalu sinkron saat status berubah.
  const selectedRelawan = useMemo(
    () => pendaftarList.find((item) => item.id === selectedRelawanId) ?? null,
    [pendaftarList, selectedRelawanId],
  );

  const kpiStats = useMemo(() => {
    let lowonganDibuka = 0;
    let kuotaTerisi = 0;
    let kuotaTotal = 0;
    for (const item of lowonganList) {
      if (item.status === "Dibuka") lowonganDibuka += 1;
      kuotaTerisi += item.kuotaTerisi;
      kuotaTotal += item.kuotaTotal;
    }

    let menunggu = 0;
    let diterima = 0;
    for (const item of pendaftarList) {
      if (item.status === "Menunggu") menunggu += 1;
      if (item.status === "Diterima") diterima += 1;
    }

    return { lowonganDibuka, kuotaTerisi, kuotaTotal, menunggu, diterima };
  }, [lowonganList, pendaftarList]);

  const handleUpdateStatusPendaftar = (
    id: string,
    nextStatus: Exclude<StatusPendaftarRelawan, "Menunggu">,
  ) => {
    const target = pendaftarList.find((item) => item.id === id);
    if (!target || target.status === nextStatus) return;

    setPendaftarList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item,
      ),
    );
    toast(
      `Status pendaftaran ${target.nama} diperbarui menjadi ${nextStatus}.`,
      "success",
    );
  };

  const handleSalinLink = async (lowongan: LowonganRelawanItem) => {
    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      toast(
        "Salin otomatis tidak tersedia. Silakan buka tautan form untuk menyalin secara manual.",
      );
      return;
    }

    const url = `${window.location.origin}${getFormPendaftaranPath(lowongan.id)}`;

    try {
      await navigator.clipboard.writeText(url);
      setCopiedLowonganId(lowongan.id);
      toast(`Link pendaftaran ${lowongan.id} berhasil disalin.`, "success");

      if (copyTimerRef.current !== null) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        copyTimerRef.current = null;
        setCopiedLowonganId(null);
      }, 1800);
    } catch {
      toast("Gagal menyalin link pendaftaran. Silakan coba lagi.");
    }
  };

  // Hitungan & filter tab Lowongan
  const lowonganStatusCounts = useMemo(() => {
    const q = cariLowongan.trim().toLowerCase();
    const counts: Record<FilterStatusLowongan, number> = {
      ALL: 0,
      Dibuka: 0,
      Ditutup: 0,
    };

    for (const item of lowonganList) {
      const cocok =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.posisi.toLowerCase().includes(q) ||
        item.program.toLowerCase().includes(q);
      if (cocok) {
        counts.ALL += 1;
        counts[item.status] += 1;
      }
    }

    return counts;
  }, [lowonganList, cariLowongan]);

  const lowonganStatusOptions = useMemo<
    readonly FilterDropdownOption<FilterStatusLowongan>[]
  >(
    () => [
      {
        value: "ALL",
        label: "Semua Status",
        description: "Seluruh lowongan relawan",
        dotClassName: "bg-primary-500",
        count: lowonganStatusCounts.ALL,
      },
      {
        value: "Dibuka",
        label: "Dibuka",
        description: "Masih menerima pendaftar baru",
        dotClassName: "bg-success",
        count: lowonganStatusCounts.Dibuka,
      },
      {
        value: "Ditutup",
        label: "Ditutup",
        description: "Kuota terpenuhi atau periode selesai",
        dotClassName: "bg-neutral-500",
        count: lowonganStatusCounts.Ditutup,
      },
    ],
    [lowonganStatusCounts],
  );

  const lowonganTersaring = useMemo(() => {
    const q = cariLowongan.trim().toLowerCase();
    return lowonganList.filter((item) => {
      const cocokStatus =
        filterStatusLowongan === "ALL" || item.status === filterStatusLowongan;
      const cocokCari =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.posisi.toLowerCase().includes(q) ||
        item.program.toLowerCase().includes(q);
      return cocokStatus && cocokCari;
    });
  }, [lowonganList, cariLowongan, filterStatusLowongan]);

  const totalPagesLowongan = Math.max(
    1,
    Math.ceil(lowonganTersaring.length / PAGE_SIZE_LOWONGAN),
  );
  const safePageLowongan = Math.min(pageLowongan, totalPagesLowongan);
  const lowonganPaginated = useMemo(
    () =>
      lowonganTersaring.slice(
        (safePageLowongan - 1) * PAGE_SIZE_LOWONGAN,
        safePageLowongan * PAGE_SIZE_LOWONGAN,
      ),
    [lowonganTersaring, safePageLowongan],
  );

  const resetFilterLowongan = () => {
    setCariLowongan("");
    setFilterStatusLowongan("ALL");
    setPageLowongan(1);
  };

  // Hitungan & filter tab Pendaftar
  const pendaftarStatusCounts = useMemo(() => {
    const q = cariPendaftar.trim().toLowerCase();
    const counts: Record<FilterStatusPendaftar, number> = {
      ALL: 0,
      Menunggu: 0,
      Diterima: 0,
      Ditolak: 0,
    };

    for (const item of pendaftarList) {
      const cocok =
        !q ||
        item.nama.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.proyekDilamar.toLowerCase().includes(q) ||
        item.keahlian.toLowerCase().includes(q);
      if (cocok) {
        counts.ALL += 1;
        counts[item.status] += 1;
      }
    }

    return counts;
  }, [pendaftarList, cariPendaftar]);

  const pendaftarStatusOptions = useMemo<
    readonly FilterDropdownOption<FilterStatusPendaftar>[]
  >(
    () => [
      {
        value: "ALL",
        label: "Semua Status",
        description: "Seluruh pendaftar relawan",
        dotClassName: "bg-primary-500",
        count: pendaftarStatusCounts.ALL,
      },
      {
        value: "Menunggu",
        label: "Menunggu",
        description: "Perlu peninjauan pengurus",
        dotClassName: "bg-warning",
        count: pendaftarStatusCounts.Menunggu,
      },
      {
        value: "Diterima",
        label: "Diterima",
        description: "Lolos seleksi sebagai relawan",
        dotClassName: "bg-success",
        count: pendaftarStatusCounts.Diterima,
      },
      {
        value: "Ditolak",
        label: "Ditolak",
        description: "Belum sesuai kuota atau jadwal",
        dotClassName: "bg-danger",
        count: pendaftarStatusCounts.Ditolak,
      },
    ],
    [pendaftarStatusCounts],
  );

  const pendaftarTersaring = useMemo(() => {
    const q = cariPendaftar.trim().toLowerCase();
    return pendaftarList.filter((item) => {
      const cocokStatus =
        filterStatusPendaftar === "ALL" ||
        item.status === filterStatusPendaftar;
      const cocokCari =
        !q ||
        item.nama.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.proyekDilamar.toLowerCase().includes(q) ||
        item.keahlian.toLowerCase().includes(q);
      return cocokStatus && cocokCari;
    });
  }, [pendaftarList, cariPendaftar, filterStatusPendaftar]);

  const totalPagesPendaftar = Math.max(
    1,
    Math.ceil(pendaftarTersaring.length / PAGE_SIZE_PENDAFTAR),
  );
  const safePagePendaftar = Math.min(pagePendaftar, totalPagesPendaftar);
  const pendaftarPaginated = useMemo(
    () =>
      pendaftarTersaring.slice(
        (safePagePendaftar - 1) * PAGE_SIZE_PENDAFTAR,
        safePagePendaftar * PAGE_SIZE_PENDAFTAR,
      ),
    [pendaftarTersaring, safePagePendaftar],
  );

  const resetFilterPendaftar = () => {
    setCariPendaftar("");
    setFilterStatusPendaftar("ALL");
    setPagePendaftar(1);
  };

  const kontenLowongan = (
    <div className="space-y-5">
      <section
        role="search"
        aria-label="Filter dan pencarian lowongan relawan"
        className="rounded-2xl border border-primary-100 bg-sky-50/75 p-4"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(240px,1.5fr)_minmax(210px,1fr)]">
          <SearchInput
            label="Cari Lowongan"
            placeholder="Kode (REL-001), posisi, atau nama program..."
            value={cariLowongan}
            onChange={(value) => {
              setCariLowongan(value);
              setPageLowongan(1);
            }}
            clearLabel="Hapus kata kunci pencarian lowongan"
          />

          <FilterDropdown<FilterStatusLowongan>
            label="Status Lowongan"
            options={lowonganStatusOptions}
            value={filterStatusLowongan}
            defaultValue="ALL"
            align="right"
            onChange={(value) => {
              setFilterStatusLowongan(value);
              setPageLowongan(1);
            }}
            icon={<SlidersHorizontal className="h-4 w-4" strokeWidth={1.8} />}
          />
        </div>

        {cariLowongan.trim() || filterStatusLowongan !== "ALL" ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-primary-100/80 pt-3">
            <p aria-live="polite" className="text-xs text-neutral-600">
              Menampilkan{" "}
              <span className="font-semibold text-primary-900 tabular-nums">
                {lowonganTersaring.length}
              </span>{" "}
              dari{" "}
              <span className="font-medium text-neutral-800 tabular-nums">
                {lowonganList.length}
              </span>{" "}
              lowongan
            </p>
            <button
              type="button"
              onClick={resetFilterLowongan}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-primary-700 transition-colors hover:bg-primary-100/70 hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Reset filter</span>
            </button>
          </div>
        ) : null}
      </section>

      {lowonganTersaring.length === 0 ? (
        <EmptyFilterState
          title="Lowongan tidak ditemukan"
          description="Coba ubah kata kunci pencarian atau pilih status lowongan lain untuk melihat daftar yang tersedia."
          onReset={resetFilterLowongan}
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-neutral-100 bg-neutral-0">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-neutral-100 bg-sky-50/60 text-xs font-semibold uppercase tracking-wide text-primary-900">
                  <th scope="col" className="whitespace-nowrap px-4 py-3.5">
                    Kode
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Posisi Relawan
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Program / Kegiatan
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-4 py-3.5 text-right"
                  >
                    Kuota
                  </th>
                  <th scope="col" className="whitespace-nowrap px-4 py-3.5">
                    Status
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-4 py-3.5 text-right"
                  >
                    Tautan Pendaftaran
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-sm">
                {lowonganPaginated.map((row) => {
                  const isCopied = copiedLowonganId === row.id;

                  return (
                    <tr
                      key={row.id}
                      className="bg-neutral-0 transition-colors hover:bg-sky-50/60"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 align-middle font-mono text-xs font-medium text-neutral-600 tabular-nums">
                        {row.id}
                      </td>
                      <td className="px-4 py-3.5 align-middle font-semibold text-primary-900">
                        {row.posisi}
                      </td>
                      <td className="px-4 py-3.5 align-middle text-neutral-800">
                        {row.program}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right align-middle">
                        <Link
                          href={getDetailLowonganPath(row.id)}
                          className="inline-flex min-h-9 items-center whitespace-nowrap rounded-xl border border-sky-200 bg-sky-50/70 px-3 text-xs font-semibold text-primary-900 underline tabular-nums transition-colors hover:border-primary-500 hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                        >
                          {row.kuotaTerisi} / {row.kuotaTotal} Orang
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                        <Badge
                          tone={row.status === "Dibuka" ? "success" : "neutral"}
                        >
                          {row.status}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right align-middle">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Link
                            href={getFormPendaftaranPath(row.id)}
                            className="inline-flex min-h-10 items-center gap-1 whitespace-nowrap rounded-full px-3 text-xs font-semibold text-primary-700 underline transition-colors hover:bg-primary-50 hover:text-primary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                          >
                            <span>Lihat Form</span>
                            <ExternalLink
                              aria-hidden="true"
                              className="h-3.5 w-3.5"
                            />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleSalinLink(row)}
                            aria-label={`Salin link pendaftaran ${row.posisi}`}
                            className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-500 px-4 text-xs font-semibold text-neutral-0 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-1"
                          >
                            {isCopied ? (
                              <>
                                <Check aria-hidden="true" className="h-3.5 w-3.5" />
                                <span>Tersalin</span>
                              </>
                            ) : (
                              <>
                                <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                                <span>Salin Link</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <PaginationBar
            currentPage={safePageLowongan}
            totalItems={lowonganTersaring.length}
            pageSize={PAGE_SIZE_LOWONGAN}
            onPageChange={setPageLowongan}
            itemLabel="lowongan"
          />
        </>
      )}
    </div>
  );

  const kontenPendaftar = (
    <div className="space-y-5">
      <section
        role="search"
        aria-label="Filter dan pencarian pendaftar relawan"
        className="rounded-2xl border border-primary-100 bg-sky-50/75 p-4"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(240px,1.5fr)_minmax(210px,1fr)]">
          <SearchInput
            label="Cari Pendaftar"
            placeholder="Nama, email, proyek, atau keahlian..."
            value={cariPendaftar}
            onChange={(value) => {
              setCariPendaftar(value);
              setPagePendaftar(1);
            }}
            clearLabel="Hapus kata kunci pencarian pendaftar"
          />

          <FilterDropdown<FilterStatusPendaftar>
            label="Status Seleksi"
            options={pendaftarStatusOptions}
            value={filterStatusPendaftar}
            defaultValue="ALL"
            align="right"
            onChange={(value) => {
              setFilterStatusPendaftar(value);
              setPagePendaftar(1);
            }}
            icon={<SlidersHorizontal className="h-4 w-4" strokeWidth={1.8} />}
          />
        </div>

        {cariPendaftar.trim() || filterStatusPendaftar !== "ALL" ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-primary-100/80 pt-3">
            <p aria-live="polite" className="text-xs text-neutral-600">
              Menampilkan{" "}
              <span className="font-semibold text-primary-900 tabular-nums">
                {pendaftarTersaring.length}
              </span>{" "}
              dari{" "}
              <span className="font-medium text-neutral-800 tabular-nums">
                {pendaftarList.length}
              </span>{" "}
              pendaftar
            </p>
            <button
              type="button"
              onClick={resetFilterPendaftar}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-primary-700 transition-colors hover:bg-primary-100/70 hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Reset filter</span>
            </button>
          </div>
        ) : null}
      </section>

      {pendaftarTersaring.length === 0 ? (
        <EmptyFilterState
          title="Pendaftar tidak ditemukan"
          description="Coba ubah kata kunci pencarian atau pilih status seleksi lain untuk melihat daftar pendaftar."
          onReset={resetFilterPendaftar}
        />
      ) : (
        <>
          <PendaftarTable
            data={pendaftarPaginated}
            selectedId={selectedRelawanId}
            onSelectDetail={(relawan) => setSelectedRelawanId(relawan.id)}
            onUpdateStatus={handleUpdateStatusPendaftar}
          />

          <PaginationBar
            currentPage={safePagePendaftar}
            totalItems={pendaftarTersaring.length}
            pageSize={PAGE_SIZE_PENDAFTAR}
            onPageChange={setPagePendaftar}
            itemLabel="pendaftar"
          />
        </>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-heading text-2xl font-bold text-primary-900">
            Relawan &amp; Pendaftaran
          </h1>
          <Badge tone="info">Prototyping</Badge>
        </div>
        <p className="mt-1 text-sm text-neutral-600">
          Kelola lowongan relawan, bagikan tautan formulir pendaftaran, dan
          tinjau detail setiap pendaftar sebelum mengambil keputusan seleksi.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
          <p className="text-xs font-semibold uppercase text-neutral-600">
            Lowongan Dibuka
          </p>
          <p className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
            {kpiStats.lowonganDibuka} Lowongan
          </p>
        </div>
        <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
          <p className="text-xs font-semibold uppercase text-neutral-600">
            Kuota Terisi
          </p>
          <p className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
            {kpiStats.kuotaTerisi} / {kpiStats.kuotaTotal}
          </p>
        </div>
        <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
          <p className="text-xs font-semibold uppercase text-neutral-600">
            Menunggu Review
          </p>
          <p className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
            {kpiStats.menunggu} Pendaftar
          </p>
        </div>
        <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
          <p className="text-xs font-semibold uppercase text-neutral-600">
            Relawan Diterima
          </p>
          <p className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
            {kpiStats.diterima} Orang
          </p>
        </div>
      </div>

      <Alert tone="info" title="Tinjauan Detail Relawan (Prototyping)">
        Buka tab Daftar Pendaftar Relawan lalu klik baris mana saja (atau tombol
        Detail pada nama pendaftar) untuk membuka panel detail, menyalin kontak,
        dan memproses status Terima atau Tolak.
      </Alert>

      <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
        <Tabs
          defaultKey="pendaftar"
          items={[
            {
              key: "pendaftar",
              label: `Daftar Pendaftar Relawan (${pendaftarTersaring.length})`,
              content: kontenPendaftar,
            },
            {
              key: "lowongan",
              label: `Lowongan Relawan (${lowonganTersaring.length})`,
              content: kontenLowongan,
            },
          ]}
        />
      </div>

      <RelawanDetailDrawer
        relawan={selectedRelawan}
        onClose={() => setSelectedRelawanId(null)}
        onUpdateStatus={handleUpdateStatusPendaftar}
      />
    </div>
  );
}