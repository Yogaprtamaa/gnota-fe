"use client";

import { useId, useMemo, useRef, useState } from "react";
import {
  ArrowUpDown,
  CalendarCheck,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Tag,
  X,
} from "lucide-react";
import {
  RATING_CONFIG,
  formatRupiah,
  getKehadiranTone,
  type DonaturItem,
  type RatingDonatur,
  type StatusKehadiran,
} from "@/components/donatur/donatur-config";
import { DonaturDetailDrawer } from "@/components/donatur/donatur-detail-drawer";
import { DonaturTable } from "@/components/donatur/donatur-table";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import {
  FilterDropdown,
  type FilterDropdownOption,
} from "@/components/ui/filter-dropdown";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

type FilterRatingValue = "ALL" | RatingDonatur;
type FilterKehadiranValue = "ALL" | StatusKehadiran;
type SortDonaturValue = "default" | "donasi_desc" | "event_desc" | "nama_asc";
type DonaturChipId = "cari" | "rating" | "kategori" | "sort";

interface ActiveFilterChip {
  readonly id: DonaturChipId;
  readonly label: string;
}

const PAGE_SIZE_DONATUR = 5;
const PAGE_SIZE_HISTORI = 5;

const SORT_OPTIONS: readonly FilterDropdownOption<SortDonaturValue>[] = [
  {
    value: "default",
    label: "Urutan Default",
    description: "Berdasarkan ID donatur",
  },
  {
    value: "donasi_desc",
    label: "Donasi Tertinggi",
    description: "Total kontribusi terbesar ke kecil",
  },
  {
    value: "event_desc",
    label: "Event Terbanyak",
    description: "Paling aktif hadir di kegiatan",
  },
  {
    value: "nama_asc",
    label: "Nama (A–Z)",
    description: "Urut abjad naik",
  },
] as const;

const DATA_DONATUR_AWAL: DonaturItem[] = [
  {
    id: "DNR-001",
    nama: "Budi Santoso",
    kategori: "Donatur Rutin",
    totalDonasi: 18_500_000,
    rating: "A",
    catatanRating: "Konsisten hadir di event & rutin berdonasi tiap bulan",
    riwayatEvent: [
      {
        id: "EVT-101",
        namaEvent: "Gala Peduli Pendidikan Anak Asuh",
        tanggal: "14 Nov 2026",
        peran: "Donatur Utama & Tamu Undangan",
        statusKehadiran: "Hadir",
        kontribusi: 7_500_000,
      },
      {
        id: "EVT-088",
        namaEvent: "Salurkan Paket Buku & Seragam",
        tanggal: "20 Sep 2026",
        peran: "Pendukung Program",
        statusKehadiran: "Hadir",
        kontribusi: 5_000_000,
      },
    ],
  },
  {
    id: "DNR-002",
    nama: "Siti Rahmawati",
    kategori: "Mitra Komunitas",
    totalDonasi: 6_200_000,
    rating: "B",
    catatanRating: "Aktif berdonasi pada program tertentu, sesekali ikut event",
    riwayatEvent: [
      {
        id: "EVT-101",
        namaEvent: "Gala Peduli Pendidikan Anak Asuh",
        tanggal: "14 Nov 2026",
        peran: "Peserta Event",
        statusKehadiran: "Hadir",
        kontribusi: 2_700_000,
      },
      {
        id: "EVT-074",
        namaEvent: "Kelas Inspirasi Akhir Pekan",
        tanggal: "08 Agu 2026",
        peran: "Donatur Kegiatan",
        statusKehadiran: "Terdaftar",
        kontribusi: 3_500_000,
      },
    ],
  },
  {
    id: "DNR-003",
    nama: "PT Nusantara Sejahtera",
    kategori: "Corporate / CSR",
    totalDonasi: 2_500_000,
    rating: "C",
    catatanRating: "Donasi awal / partisipasi event masih jarang",
    riwayatEvent: [
      {
        id: "EVT-088",
        namaEvent: "Salurkan Paket Buku & Seragam",
        tanggal: "20 Sep 2026",
        peran: "Donatur Barang & Dana",
        statusKehadiran: "Absen",
        kontribusi: 2_500_000,
      },
    ],
  },
  {
    id: "DNR-004",
    nama: "Andi Wijaya",
    kategori: "Donatur Rutin",
    totalDonasi: 12_000_000,
    rating: "A",
    catatanRating: "Rutin berdonasi bulanan dan mendukung kegiatan lapangan",
    riwayatEvent: [
      {
        id: "EVT-101",
        namaEvent: "Gala Peduli Pendidikan Anak Asuh",
        tanggal: "14 Nov 2026",
        peran: "Donatur Program",
        statusKehadiran: "Hadir",
        kontribusi: 6_000_000,
      },
    ],
  },
  {
    id: "DNR-005",
    nama: "CV Maju Bersama",
    kategori: "Corporate / CSR",
    totalDonasi: 8_000_000,
    rating: "B",
    catatanRating: "Berkontribusi pada event pendidikan semester ini",
    riwayatEvent: [
      {
        id: "EVT-074",
        namaEvent: "Kelas Inspirasi Akhir Pekan",
        tanggal: "08 Agu 2026",
        peran: "Mitra Sponsor",
        statusKehadiran: "Terdaftar",
        kontribusi: 8_000_000,
      },
    ],
  },
  {
    id: "DNR-006",
    nama: "Maya Kusuma",
    kategori: "Mitra Komunitas",
    totalDonasi: 1_800_000,
    rating: "C",
    catatanRating: "Baru bergabung pada kampanye terbaru",
    riwayatEvent: [
      {
        id: "EVT-088",
        namaEvent: "Salurkan Paket Buku & Seragam",
        tanggal: "20 Sep 2026",
        peran: "Donatur Individu",
        statusKehadiran: "Absen",
        kontribusi: 1_800_000,
      },
    ],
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
  itemLabel = "data",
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
          {startIdx}–{endIdx}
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
        <span>Reset semua filter</span>
      </button>
    </div>
  );
}

export default function DonaturEventRatingPage() {
  const { toast } = useToast();

  const searchDonaturId = useId();
  const searchHistoriId = useId();
  const searchDonaturRef = useRef<HTMLInputElement>(null);
  const searchHistoriRef = useRef<HTMLInputElement>(null);

  const [donaturList, setDonaturList] =
    useState<DonaturItem[]>(DATA_DONATUR_AWAL);
  const [selectedDonaturId, setSelectedDonaturId] = useState<string | null>(
    null,
  );

  // State filter & pagination tab Daftar Donatur
  const [cariDonatur, setCariDonatur] = useState("");
  const [filterRating, setFilterRating] = useState<FilterRatingValue>("ALL");
  const [filterKategori, setFilterKategori] = useState<string>("ALL");
  const [sortDonatur, setSortDonatur] = useState<SortDonaturValue>("default");
  const [pageDonatur, setPageDonatur] = useState<number>(1);

  // State filter & pagination tab Semua Histori Event
  const [cariHistori, setCariHistori] = useState("");
  const [filterKehadiran, setFilterKehadiran] =
    useState<FilterKehadiranValue>("ALL");
  const [pageHistori, setPageHistori] = useState<number>(1);

  // Derived state dari daftar penuh agar drawer selalu sinkron saat rating berubah.
  const selectedDonatur = useMemo(
    () => donaturList.find((item) => item.id === selectedDonaturId) ?? null,
    [donaturList, selectedDonaturId],
  );

  const handleUbahRating = (
    donatur: DonaturItem,
    ratingBaru: RatingDonatur,
  ) => {
    if (donatur.rating === ratingBaru) return;

    setDonaturList((prev) =>
      prev.map((d) =>
        d.id === donatur.id
          ? {
              ...d,
              rating: ratingBaru,
              catatanRating: RATING_CONFIG[ratingBaru].catatanDefault,
            }
          : d,
      ),
    );

    toast(
      `Rating ${donatur.nama} (${donatur.id}) diperbarui menjadi Rating ${ratingBaru}.`,
      "success",
    );
  };

  const kpiCounts = useMemo(() => {
    const counts: Record<RatingDonatur, number> = { A: 0, B: 0, C: 0 };
    for (const donatur of donaturList) {
      counts[donatur.rating] += 1;
    }
    return counts;
  }, [donaturList]);

  const daftarKategori = useMemo(
    () =>
      Array.from(new Set(donaturList.map((d) => d.kategori))).sort((a, b) =>
        a.localeCompare(b, "id"),
      ),
    [donaturList],
  );

  const ratingOptionCounts = useMemo(() => {
    const q = cariDonatur.trim().toLowerCase();
    const counts: Record<FilterRatingValue, number> = {
      ALL: 0,
      A: 0,
      B: 0,
      C: 0,
    };

    for (const donatur of donaturList) {
      const matchQuery =
        !q ||
        donatur.id.toLowerCase().includes(q) ||
        donatur.nama.toLowerCase().includes(q) ||
        donatur.kategori.toLowerCase().includes(q);
      const matchCategory =
        filterKategori === "ALL" || donatur.kategori === filterKategori;

      if (matchQuery && matchCategory) {
        counts.ALL += 1;
        counts[donatur.rating] += 1;
      }
    }

    return counts;
  }, [donaturList, cariDonatur, filterKategori]);

  const ratingDropdownOptions = useMemo<
    readonly FilterDropdownOption<FilterRatingValue>[]
  >(
    () => [
      {
        value: "ALL",
        label: "Semua Rating",
        description: "Tampilkan seluruh donatur aktif",
        dotClassName: "bg-primary-500",
        count: ratingOptionCounts.ALL,
      },
      ...(["A", "B", "C"] as const).map((tier) => ({
        value: tier,
        label: RATING_CONFIG[tier].label,
        description: RATING_CONFIG[tier].shortDesc,
        dotClassName: RATING_CONFIG[tier].dotClassName,
        count: ratingOptionCounts[tier],
      })),
    ],
    [ratingOptionCounts],
  );

  const kategoriDropdownOptions = useMemo<
    readonly FilterDropdownOption<string>[]
  >(
    () => [
      { value: "ALL", label: "Semua Kategori" },
      ...daftarKategori.map((kategori) => ({
        value: kategori,
        label: kategori,
      })),
    ],
    [daftarKategori],
  );

  const donaturTersaring = useMemo(() => {
    const q = cariDonatur.trim().toLowerCase();

    const filtered = donaturList.filter((d) => {
      const cocokRating = filterRating === "ALL" || d.rating === filterRating;
      const cocokKategori =
        filterKategori === "ALL" || d.kategori === filterKategori;
      const cocokCari =
        !q ||
        d.id.toLowerCase().includes(q) ||
        d.nama.toLowerCase().includes(q) ||
        d.kategori.toLowerCase().includes(q);
      return cocokRating && cocokKategori && cocokCari;
    });

    if (sortDonatur === "donasi_desc") {
      return [...filtered].sort((a, b) => b.totalDonasi - a.totalDonasi);
    }
    if (sortDonatur === "event_desc") {
      return [...filtered].sort(
        (a, b) => b.riwayatEvent.length - a.riwayatEvent.length,
      );
    }
    if (sortDonatur === "nama_asc") {
      return [...filtered].sort((a, b) => a.nama.localeCompare(b.nama, "id"));
    }
    return filtered;
  }, [donaturList, cariDonatur, filterRating, filterKategori, sortDonatur]);

  const totalPagesDonatur = Math.max(
    1,
    Math.ceil(donaturTersaring.length / PAGE_SIZE_DONATUR),
  );
  const safePageDonatur = Math.min(pageDonatur, totalPagesDonatur);
  const donaturPaginated = useMemo(
    () =>
      donaturTersaring.slice(
        (safePageDonatur - 1) * PAGE_SIZE_DONATUR,
        safePageDonatur * PAGE_SIZE_DONATUR,
      ),
    [donaturTersaring, safePageDonatur],
  );

  const resetFilterDonatur = () => {
    setCariDonatur("");
    setFilterRating("ALL");
    setFilterKategori("ALL");
    setSortDonatur("default");
    setPageDonatur(1);
  };

  // Data murni tanpa closure/ref agar aman dari rule react-hooks/refs saat render.
  const activeDonaturChips: ActiveFilterChip[] = [];
  if (cariDonatur.trim()) {
    activeDonaturChips.push({
      id: "cari",
      label: `Cari: "${cariDonatur.trim()}"`,
    });
  }
  if (filterRating !== "ALL") {
    activeDonaturChips.push({
      id: "rating",
      label: RATING_CONFIG[filterRating].label,
    });
  }
  if (filterKategori !== "ALL") {
    activeDonaturChips.push({
      id: "kategori",
      label: `Kategori: ${filterKategori}`,
    });
  }
  if (sortDonatur !== "default") {
    const labelSort =
      SORT_OPTIONS.find((item) => item.value === sortDonatur)?.label ??
      sortDonatur;
    activeDonaturChips.push({
      id: "sort",
      label: `Urut: ${labelSort}`,
    });
  }

  const handleRemoveDonaturChip = (chipId: DonaturChipId) => {
    switch (chipId) {
      case "cari":
        setCariDonatur("");
        setPageDonatur(1);
        searchDonaturRef.current?.focus({ preventScroll: true });
        break;
      case "rating":
        setFilterRating("ALL");
        setPageDonatur(1);
        break;
      case "kategori":
        setFilterKategori("ALL");
        setPageDonatur(1);
        break;
      case "sort":
        setSortDonatur("default");
        setPageDonatur(1);
        break;
    }
  };

  // Data tab Semua Histori Event
  const semuaHistoriEvent = useMemo(
    () =>
      donaturList.flatMap((d) =>
        d.riwayatEvent.map((ev) => ({
          id: `${d.id}-${ev.id}`,
          donaturId: d.id,
          kodeEvent: ev.id,
          namaEvent: ev.namaEvent,
          tanggal: ev.tanggal,
          namaDonatur: d.nama,
          ratingDonatur: d.rating,
          peran: ev.peran,
          statusKehadiran: ev.statusKehadiran,
          kontribusi: ev.kontribusi,
        })),
      ),
    [donaturList],
  );

  const kehadiranCounts = useMemo(() => {
    const q = cariHistori.trim().toLowerCase();
    const counts: Record<FilterKehadiranValue, number> = {
      ALL: 0,
      Hadir: 0,
      Terdaftar: 0,
      Absen: 0,
    };

    for (const item of semuaHistoriEvent) {
      const cocok =
        !q ||
        item.kodeEvent.toLowerCase().includes(q) ||
        item.namaEvent.toLowerCase().includes(q) ||
        item.namaDonatur.toLowerCase().includes(q);
      if (cocok) {
        counts.ALL += 1;
        counts[item.statusKehadiran] += 1;
      }
    }

    return counts;
  }, [semuaHistoriEvent, cariHistori]);

  const kehadiranDropdownOptions = useMemo<
    readonly FilterDropdownOption<FilterKehadiranValue>[]
  >(
    () => [
      {
        value: "ALL",
        label: "Semua Status",
        description: "Seluruh riwayat partisipasi event",
        dotClassName: "bg-primary-500",
        count: kehadiranCounts.ALL,
      },
      {
        value: "Hadir",
        label: "Hadir",
        description: "Donatur tercatat menghadiri event",
        dotClassName: "bg-success",
        count: kehadiranCounts.Hadir,
      },
      {
        value: "Terdaftar",
        label: "Terdaftar",
        description: "Sudah registrasi, belum verifikasi hadir",
        dotClassName: "bg-warning",
        count: kehadiranCounts.Terdaftar,
      },
      {
        value: "Absen",
        label: "Absen",
        description: "Tidak hadir pada jadwal kegiatan",
        dotClassName: "bg-neutral-500",
        count: kehadiranCounts.Absen,
      },
    ],
    [kehadiranCounts],
  );

  const historiTersaring = useMemo(() => {
    const q = cariHistori.trim().toLowerCase();
    return semuaHistoriEvent.filter((item) => {
      const cocokStatus =
        filterKehadiran === "ALL" || item.statusKehadiran === filterKehadiran;
      const cocokCari =
        !q ||
        item.kodeEvent.toLowerCase().includes(q) ||
        item.namaEvent.toLowerCase().includes(q) ||
        item.namaDonatur.toLowerCase().includes(q);
      return cocokStatus && cocokCari;
    });
  }, [semuaHistoriEvent, cariHistori, filterKehadiran]);

  const totalPagesHistori = Math.max(
    1,
    Math.ceil(historiTersaring.length / PAGE_SIZE_HISTORI),
  );
  const safePageHistori = Math.min(pageHistori, totalPagesHistori);
  const historiPaginated = useMemo(
    () =>
      historiTersaring.slice(
        (safePageHistori - 1) * PAGE_SIZE_HISTORI,
        safePageHistori * PAGE_SIZE_HISTORI,
      ),
    [historiTersaring, safePageHistori],
  );

  const resetFilterHistori = () => {
    setCariHistori("");
    setFilterKehadiran("ALL");
    setPageHistori(1);
  };

  const kontenDaftarDonatur = (
    <div className="space-y-5">
      <section
        role="search"
        aria-label="Filter dan pencarian daftar donatur"
        className="rounded-2xl border border-primary-100 bg-sky-50/75 p-4"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(230px,1.5fr)_minmax(185px,1fr)_minmax(185px,1fr)_minmax(185px,1fr)]">
          <div className="sm:col-span-2 lg:col-span-1">
            <label
              htmlFor={searchDonaturId}
              className="mb-1.5 block text-xs font-medium text-primary-900"
            >
              Cari Donatur
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-600"
                strokeWidth={1.8}
              />
              <input
                ref={searchDonaturRef}
                id={searchDonaturId}
                type="search"
                inputMode="search"
                value={cariDonatur}
                onChange={(event) => {
                  setCariDonatur(event.target.value);
                  setPageDonatur(1);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape" && cariDonatur) {
                    event.preventDefault();
                    setCariDonatur("");
                    setPageDonatur(1);
                  }
                }}
                placeholder="Nama, ID (DNR-001), atau kategori..."
                className="min-h-11 w-full rounded-xl border border-primary-100 bg-neutral-0 py-2 pl-10 pr-11 text-base text-neutral-800 placeholder:text-neutral-600 transition-colors hover:border-sky-200 focus-visible:border-primary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-1 sm:text-sm [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
              />
              {cariDonatur ? (
                <button
                  type="button"
                  onClick={() => {
                    setCariDonatur("");
                    setPageDonatur(1);
                    searchDonaturRef.current?.focus({ preventScroll: true });
                  }}
                  aria-label="Hapus kata kunci pencarian donatur"
                  className="absolute right-0.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-sky-50 hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.9} />
                </button>
              ) : null}
            </div>
          </div>

          <FilterDropdown<FilterRatingValue>
            label="Filter Rating"
            options={ratingDropdownOptions}
            value={filterRating}
            defaultValue="ALL"
            onChange={(value) => {
              setFilterRating(value);
              setPageDonatur(1);
            }}
            icon={<SlidersHorizontal className="h-4 w-4" strokeWidth={1.8} />}
          />

          <FilterDropdown<string>
            label="Kategori"
            options={kategoriDropdownOptions}
            value={filterKategori}
            defaultValue="ALL"
            onChange={(value) => {
              setFilterKategori(value);
              setPageDonatur(1);
            }}
            icon={<Tag className="h-4 w-4" strokeWidth={1.8} />}
          />

          <FilterDropdown<SortDonaturValue>
            label="Urutkan"
            options={SORT_OPTIONS}
            value={sortDonatur}
            defaultValue="default"
            align="right"
            onChange={(value) => {
              setSortDonatur(value);
              setPageDonatur(1);
            }}
            icon={<ArrowUpDown className="h-4 w-4" strokeWidth={1.8} />}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-primary-100/80 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <p aria-live="polite" className="text-xs text-neutral-600">
              Menampilkan{" "}
              <span className="font-semibold text-primary-900 tabular-nums">
                {donaturTersaring.length}
              </span>{" "}
              dari{" "}
              <span className="font-medium text-neutral-800 tabular-nums">
                {donaturList.length}
              </span>{" "}
              donatur
            </p>

            {activeDonaturChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => handleRemoveDonaturChip(chip.id)}
                aria-label={`Hapus filter ${chip.label}`}
                className="inline-flex min-h-7 items-center gap-1.5 rounded-full border border-primary-100 bg-neutral-0 px-2.5 py-1 text-xs font-medium text-primary-900 transition-colors hover:border-danger/40 hover:bg-danger/5 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <span className="max-w-[190px] truncate">{chip.label}</span>
                <X aria-hidden="true" className="h-3 w-3 shrink-0" />
              </button>
            ))}
          </div>

          {activeDonaturChips.length > 0 ? (
            <button
              type="button"
              onClick={resetFilterDonatur}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-primary-700 transition-colors hover:bg-primary-100/70 hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Reset filter</span>
            </button>
          ) : null}
        </div>
      </section>

      {donaturTersaring.length === 0 ? (
        <EmptyFilterState
          title="Tidak ada donatur yang cocok"
          description="Coba ubah kata kunci pencarian, pilih rating lain, atau reset filter untuk melihat seluruh daftar donatur."
          onReset={resetFilterDonatur}
        />
      ) : (
        <>
          <DonaturTable
            data={donaturPaginated}
            selectedId={selectedDonaturId}
            onSelectDetail={(donatur) => setSelectedDonaturId(donatur.id)}
            onUpdateRating={handleUbahRating}
          />

          <PaginationBar
            currentPage={safePageDonatur}
            totalItems={donaturTersaring.length}
            pageSize={PAGE_SIZE_DONATUR}
            onPageChange={setPageDonatur}
            itemLabel="donatur"
          />
        </>
      )}
    </div>
  );

  const kontenSemuaHistori = (
    <div className="space-y-4">
      <section
        role="search"
        aria-label="Filter dan pencarian riwayat event"
        className="rounded-2xl border border-primary-100 bg-sky-50/75 p-4"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(240px,1.5fr)_minmax(210px,1fr)]">
          <div>
            <label
              htmlFor={searchHistoriId}
              className="mb-1.5 block text-xs font-medium text-primary-900"
            >
              Cari Event atau Donatur
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-600"
                strokeWidth={1.8}
              />
              <input
                ref={searchHistoriRef}
                id={searchHistoriId}
                type="search"
                inputMode="search"
                value={cariHistori}
                onChange={(event) => {
                  setCariHistori(event.target.value);
                  setPageHistori(1);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape" && cariHistori) {
                    event.preventDefault();
                    setCariHistori("");
                    setPageHistori(1);
                  }
                }}
                placeholder="Nama event, kode (EVT-101), atau donatur..."
                className="min-h-11 w-full rounded-xl border border-primary-100 bg-neutral-0 py-2 pl-10 pr-11 text-base text-neutral-800 placeholder:text-neutral-600 transition-colors hover:border-sky-200 focus-visible:border-primary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-1 sm:text-sm [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
              />
              {cariHistori ? (
                <button
                  type="button"
                  onClick={() => {
                    setCariHistori("");
                    setPageHistori(1);
                    searchHistoriRef.current?.focus({ preventScroll: true });
                  }}
                  aria-label="Hapus kata kunci pencarian histori event"
                  className="absolute right-0.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-sky-50 hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.9} />
                </button>
              ) : null}
            </div>
          </div>

          <FilterDropdown<FilterKehadiranValue>
            label="Status Kehadiran"
            options={kehadiranDropdownOptions}
            value={filterKehadiran}
            defaultValue="ALL"
            align="right"
            onChange={(value) => {
              setFilterKehadiran(value);
              setPageHistori(1);
            }}
            icon={<CalendarCheck className="h-4 w-4" strokeWidth={1.8} />}
          />
        </div>

        {cariHistori.trim() || filterKehadiran !== "ALL" ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-primary-100/80 pt-3">
            <p aria-live="polite" className="text-xs text-neutral-600">
              Menampilkan{" "}
              <span className="font-semibold text-primary-900 tabular-nums">
                {historiTersaring.length}
              </span>{" "}
              dari{" "}
              <span className="font-medium text-neutral-800 tabular-nums">
                {semuaHistoriEvent.length}
              </span>{" "}
              riwayat event
            </p>
            <button
              type="button"
              onClick={resetFilterHistori}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-primary-700 transition-colors hover:bg-primary-100/70 hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Reset filter</span>
            </button>
          </div>
        ) : null}
      </section>

      {historiTersaring.length === 0 ? (
        <EmptyFilterState
          title="Riwayat event tidak ditemukan"
          description="Tidak ada catatan event yang cocok dengan pencarian atau status kehadiran yang dipilih."
          onReset={resetFilterHistori}
        />
      ) : (
        <>
          <DataTable
            keyExtractor={(row) => row.id}
            data={historiPaginated}
            columns={[
              {
                header: "Kode Event",
                accessor: (row) => (
                  <span className="whitespace-nowrap font-mono text-xs font-medium text-neutral-600 tabular-nums">
                    {row.kodeEvent}
                  </span>
                ),
              },
              { header: "Nama Event", accessor: "namaEvent" },
              {
                header: "Tanggal",
                accessor: (row) => (
                  <span className="whitespace-nowrap text-neutral-800 tabular-nums">
                    {row.tanggal}
                  </span>
                ),
              },
              {
                header: "Donatur",
                accessor: (row) => (
                  <button
                    type="button"
                    onClick={() => setSelectedDonaturId(row.donaturId)}
                    aria-label={`Lihat detail donatur ${row.namaDonatur}`}
                    className="whitespace-nowrap rounded font-medium text-primary-900 underline-offset-2 transition-colors hover:text-primary-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    {row.namaDonatur}
                  </button>
                ),
              },
              {
                header: "Rating",
                accessor: (row) => (
                  <span className="inline-block whitespace-nowrap">
                    <Badge tone={RATING_CONFIG[row.ratingDonatur].tone}>
                      {RATING_CONFIG[row.ratingDonatur].label}
                    </Badge>
                  </span>
                ),
              },
              {
                header: "Kehadiran",
                accessor: (row) => (
                  <span className="inline-block whitespace-nowrap">
                    <Badge tone={getKehadiranTone(row.statusKehadiran)}>
                      {row.statusKehadiran}
                    </Badge>
                  </span>
                ),
              },
              {
                header: "Kontribusi",
                align: "right",
                accessor: (row) => (
                  <span className="whitespace-nowrap font-semibold text-primary-900 tabular-nums">
                    {formatRupiah(row.kontribusi)}
                  </span>
                ),
              },
            ]}
          />

          <PaginationBar
            currentPage={safePageHistori}
            totalItems={historiTersaring.length}
            pageSize={PAGE_SIZE_HISTORI}
            onPageChange={setPageHistori}
            itemLabel="riwayat event"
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
            Donatur, Histori Event &amp; Rating
          </h1>
          <Badge tone="info">Prototyping</Badge>
        </div>
        <p className="mt-1 text-sm text-neutral-600">
          Pantau klasifikasi rating donatur A/B/C, klik baris donatur untuk
          melihat detail lengkap, dan kelola riwayat keterlibatan di setiap
          event.
        </p>
      </div>

      <div
        role="group"
        aria-label="Ringkasan jumlah donatur per rating"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        {(["A", "B", "C"] as const).map((tier) => {
          const isSelected = filterRating === tier;
          const config = RATING_CONFIG[tier];

          return (
            <button
              key={tier}
              type="button"
              aria-pressed={isSelected}
              onClick={() => {
                setFilterRating((prev) => (prev === tier ? "ALL" : tier));
                setPageDonatur(1);
              }}
              className={cn(
                "group rounded-[24px] border p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2",
                isSelected
                  ? "border-primary-500 bg-primary-50/70"
                  : "border-neutral-100 bg-neutral-0 hover:border-sky-200 hover:bg-sky-50/40",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-semibold uppercase text-neutral-600">
                  <span
                    aria-hidden="true"
                    className={cn("h-2.5 w-2.5 rounded-full", config.dotClassName)}
                  />
                  Donatur {config.label}
                </span>
                <span
                  className={cn(
                    "text-xs font-medium transition-colors",
                    isSelected
                      ? "text-primary-700"
                      : "text-neutral-500 group-hover:text-primary-700",
                  )}
                >
                  {isSelected ? "Aktif" : "Filter"}
                </span>
              </div>

              <p className="mt-1.5 text-2xl font-bold text-primary-900 tabular-nums">
                {kpiCounts[tier]} Donatur
              </p>
              <p className="mt-1 text-xs text-neutral-600">{config.shortDesc}</p>
            </button>
          );
        })}
      </div>

      <Alert tone="info" title="Kriteria Rating A / B / C (Prototyping)">
        Rating A untuk donatur loyal &amp; aktif di event, Rating B untuk
        partisipasi menengah, dan Rating C untuk donatur baru/jarang hadir. Klik
        baris donatur mana saja untuk membuka panel detail, atau klik tombol
        A/B/C untuk mengubah tier langsung.
      </Alert>

      <div className="rounded-[24px] border border-neutral-100 bg-neutral-0 p-5">
        <Tabs
          defaultKey="donatur"
          items={[
            {
              key: "donatur",
              label: `Daftar Donatur & Rating (${donaturTersaring.length})`,
              content: kontenDaftarDonatur,
            },
            {
              key: "histori",
              label: `Semua Histori Event (${historiTersaring.length})`,
              content: kontenSemuaHistori,
            },
          ]}
        />
      </div>

      <DonaturDetailDrawer
        donatur={selectedDonatur}
        onClose={() => setSelectedDonaturId(null)}
        onUpdateRating={handleUbahRating}
      />
    </div>
  );
}