"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  RATING_CONFIG,
  formatRupiah,
  getDonaturDetailPath,
  type DonaturItem,
  type RatingDonatur,
} from "@/components/donatur/donatur-config";

interface DonaturTableProps {
  data: readonly DonaturItem[];
  selectedId?: string | null;
  onSelectDetail: (donatur: DonaturItem) => void;
  onUpdateRating: (donatur: DonaturItem, ratingBaru: RatingDonatur) => void;
}

function shouldIgnoreRowClick(event: MouseEvent<HTMLTableRowElement>): boolean {
  // 1. Jangan buka drawer saat user sedang memblok teks (mis. menyalin nominal/nama).
  const selection = window.getSelection();
  if (selection && selection.toString().trim().length > 0) {
    return true;
  }

  // 2. Jangan buka drawer bila klik berasal dari tombol rating, tautan Histori, atau kontrol anak lain.
  const target = event.target;
  if (target instanceof HTMLElement) {
    return Boolean(
      target.closest(
        'button, a, input, select, textarea, [data-row-click-ignore="true"]',
      ),
    );
  }

  return false;
}

export function DonaturTable({
  data,
  selectedId,
  onSelectDetail,
  onUpdateRating,
}: DonaturTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-neutral-100 bg-neutral-0">
      <table className="w-full min-w-[820px] border-collapse text-left">
        <thead>
          <tr className="border-b border-neutral-100 bg-sky-50/60 text-[11px] font-semibold uppercase tracking-wide text-primary-900">
            <th scope="col" className="whitespace-nowrap px-3 py-3.5">
              ID
            </th>
            <th scope="col" className="px-3 py-3.5">
              Nama Donatur
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-3.5">
              Kategori
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-3 py-3.5 text-right"
            >
              Total Donasi
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-3 py-3.5 text-right"
            >
              Event
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-3.5">
              Rating
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-3 py-3.5 text-right"
            >
              Ubah Rating
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-neutral-100 text-sm">
          {data.map((row) => {
            const isSelected = selectedId === row.id;
            const ratingMeta = RATING_CONFIG[row.rating];

            return (
              <tr
                key={row.id}
                onClick={(event) => {
                  if (shouldIgnoreRowClick(event)) return;
                  onSelectDetail(row);
                }}
                className={cn(
                  "group cursor-pointer transition-colors",
                  isSelected
                    ? "bg-primary-50/80"
                    : "bg-neutral-0 hover:bg-sky-50/75",
                )}
              >
                <td className="whitespace-nowrap px-3 py-3 align-middle font-mono text-xs font-medium text-neutral-600 tabular-nums">
                  {row.id}
                </td>

                {/* Trigger semantik utama untuk keyboard & screen reader */}
                <td className="px-3 py-3 align-middle">
                  <div className="max-w-[225px]">
                    <button
                      type="button"
                      onClick={() => onSelectDetail(row)}
                      aria-label={`Lihat detail donatur ${row.nama}`}
                      className="inline-flex max-w-full items-center gap-1.5 rounded-md text-left font-semibold leading-snug text-primary-900 transition-colors group-hover:text-primary-700 group-hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2"
                    >
                      <span className="truncate">{row.nama}</span>
                      <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-primary-100/90 px-2 py-0.5 text-[11px] font-medium text-primary-700 opacity-100 transition-opacity duration-150 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                        <span>Detail</span>
                        <ChevronRight
                          aria-hidden="true"
                          className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
                        />
                      </span>
                    </button>
                    <p
                      title={row.catatanRating}
                      className="mt-0.5 truncate text-xs text-neutral-600"
                    >
                      {row.catatanRating}
                    </p>
                  </div>
                </td>

                <td className="whitespace-nowrap px-3 py-3 align-middle text-neutral-800">
                  {row.kategori}
                </td>

                <td className="whitespace-nowrap px-3 py-3 text-right align-middle font-semibold text-primary-900 tabular-nums">
                  {formatRupiah(row.totalDonasi)}
                </td>

                <td className="whitespace-nowrap px-3 py-3 text-right align-middle text-neutral-800 tabular-nums">
                  {row.riwayatEvent.length} Event
                </td>

                <td className="whitespace-nowrap px-3 py-3 align-middle">
                  <Badge tone={ratingMeta.tone}>{ratingMeta.label}</Badge>
                </td>

                <td className="whitespace-nowrap px-3 py-3 text-right align-middle">
                  <div
                    data-row-click-ignore="true"
                    className="inline-flex items-center justify-end gap-1"
                  >
                    {(["A", "B", "C"] as const).map((tier) => {
                      const isActive = row.rating === tier;
                      return (
                        <button
                          key={tier}
                          type="button"
                          aria-label={`Ubah rating ${row.nama} menjadi Rating ${tier}`}
                          aria-pressed={isActive}
                          title={`${RATING_CONFIG[tier].label}: ${RATING_CONFIG[tier].shortDesc}`}
                          onClick={() => onUpdateRating(row, tier)}
                          className={cn(
                            "h-9 w-9 whitespace-nowrap rounded-full border text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                            isActive
                              ? "border-primary-500 bg-primary-500 text-neutral-0"
                              : "border-neutral-100 bg-neutral-0 text-neutral-800 hover:border-sky-200 hover:bg-neutral-50",
                          )}
                        >
                          {tier}
                        </button>
                      );
                    })}
                    <Link
                      href={getDonaturDetailPath(row.id)}
                      className="ml-1 inline-flex h-9 items-center whitespace-nowrap rounded-full px-2.5 text-xs font-semibold text-primary-700 underline transition-colors hover:bg-primary-50 hover:text-primary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                    >
                      Histori
                    </Link>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}