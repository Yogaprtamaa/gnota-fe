"use client";

import type { MouseEvent } from "react";
import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type {
    PendaftarRelawanItem,
    StatusPendaftarRelawan,
} from "@/components/relawan/types";

interface PendaftarTableProps {
    data: readonly PendaftarRelawanItem[];
    selectedId?: string | null;
    onSelectDetail: (relawan: PendaftarRelawanItem) => void;
    onUpdateStatus: (
        id: string,
        nextStatus: Exclude<StatusPendaftarRelawan, "Menunggu">,
    ) => void;
}

function getStatusTone(
    status: StatusPendaftarRelawan,
): "success" | "warning" | "danger" {
    if (status === "Diterima") return "success";
    if (status === "Ditolak") return "danger";
    return "warning";
}

function shouldIgnoreRowClick(event: MouseEvent<HTMLTableRowElement>): boolean {
    // 1. Jangan buka detail jika user sedang memblok teks (mis. menyalin nomor HP/email).
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) {
        return true;
    }

    // 2. Jangan buka detail jika klik berasal dari tombol/tautan interaktif di dalam baris.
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

export function PendaftarTable({
    data,
    selectedId,
    onSelectDetail,
    onUpdateStatus,
}: PendaftarTableProps) {
    if (data.length === 0) {
        return (
            <div className="rounded-2xl border border-dashed border-primary-100 bg-sky-50/40 px-6 py-10 text-center">
                <p className="font-heading text-base font-semibold text-primary-900">
                    Belum ada pendaftar relawan
                </p>
                <p className="mt-1 text-xs text-neutral-600">
                    Pendaftar baru dari formulir publik akan otomatis muncul di daftar ini.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto rounded-2xl border border-neutral-100 bg-neutral-0">
            <table className="w-full min-w-[820px] border-collapse text-left">
                <thead>
                    <tr className="border-b border-neutral-100 bg-sky-50/60 text-xs font-semibold uppercase tracking-wide text-primary-900">
                        <th scope="col" className="px-4 py-3.5">
                            Pendaftar
                        </th>
                        <th scope="col" className="px-4 py-3.5">
                            Proyek Dilamar
                        </th>
                        <th scope="col" className="px-4 py-3.5">
                            Keahlian
                        </th>
                        <th scope="col" className="px-4 py-3.5">
                            Kontak
                        </th>
                        <th scope="col" className="px-4 py-3.5">
                            Status
                        </th>
                        <th scope="col" className="px-4 py-3.5 text-right">
                            Aksi
                        </th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-neutral-100 text-sm">
                    {data.map((row) => {
                        const isSelected = selectedId === row.id;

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
                                {/* Kolom Pendaftar — tombol semantik utama untuk keyboard & screen reader */}
                                <td className="px-4 py-3.5 align-middle">
                                    <div className="flex flex-col items-start">
                                        <button
                                            type="button"
                                            onClick={() => onSelectDetail(row)}
                                            aria-label={`Lihat detail relawan ${row.nama}`}
                                            className="inline-flex items-center gap-1.5 rounded-md text-left font-semibold text-primary-900 transition-colors group-hover:text-primary-700 group-hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2"
                                        >
                                            <span>{row.nama}</span>
                                            <span className="inline-flex items-center gap-0.5 rounded-full bg-primary-100/90 px-2 py-0.5 text-[11px] font-medium text-primary-700 opacity-100 transition-opacity duration-150 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                                                <span>Detail</span>
                                                <ChevronRight
                                                    aria-hidden="true"
                                                    className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
                                                />
                                            </span>
                                        </button>
                                        <span className="mt-0.5 text-xs text-neutral-600">
                                            {row.email}
                                        </span>
                                    </div>
                                </td>

                                <td className="px-4 py-3.5 align-middle text-neutral-800">
                                    {row.proyekDilamar}
                                </td>

                                <td className="px-4 py-3.5 align-middle text-neutral-800">
                                    {row.keahlian}
                                </td>

                                {/* Fix wrapping nomor telepon dengan whitespace-nowrap + tabular-nums */}
                                <td className="whitespace-nowrap px-4 py-3.5 align-middle text-neutral-800 tabular-nums">
                                    {row.kontak}
                                </td>

                                <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                                    <Badge tone={getStatusTone(row.status)}>{row.status}</Badge>
                                </td>

                                <td className="whitespace-nowrap px-4 py-3.5 text-right align-middle">
                                    {row.status === "Menunggu" ? (
                                        <div
                                            data-row-click-ignore="true"
                                            className="inline-flex items-center justify-end gap-2"
                                        >
                                            <button
                                                type="button"
                                                onClick={() => onUpdateStatus(row.id, "Diterima")}
                                                aria-label={`Terima pendaftaran ${row.nama}`}
                                                className="inline-flex min-h-9 items-center justify-center rounded-lg bg-primary-500 px-3.5 text-xs font-semibold text-neutral-0 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-1"
                                            >
                                                Terima
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onUpdateStatus(row.id, "Ditolak")}
                                                aria-label={`Tolak pendaftaran ${row.nama}`}
                                                className="inline-flex min-h-9 items-center justify-center rounded-lg bg-danger px-3.5 text-xs font-semibold text-neutral-0 transition-colors hover:bg-danger/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-1"
                                            >
                                                Tolak
                                            </button>
                                        </div>
                                    ) : (
                                        <span className="text-xs font-medium text-neutral-600">
                                            Diproses
                                        </span>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}