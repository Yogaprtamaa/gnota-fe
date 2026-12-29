"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
    Briefcase,
    Calendar,
    Check,
    CheckCircle2,
    Clock,
    Copy,
    FileText,
    Mail,
    MapPin,
    Phone,
    Sparkles,
    User,
    X,
    XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type {
    PendaftarRelawanItem,
    StatusPendaftarRelawan,
} from "@/components/relawan/types";

interface RelawanDetailDrawerProps {
    relawan: PendaftarRelawanItem | null;
    onClose: () => void;
    onUpdateStatus?: (
        id: string,
        nextStatus: Exclude<StatusPendaftarRelawan, "Menunggu">,
    ) => void;
}

type CopyableField = "email" | "kontak";

function getStatusTone(
    status: StatusPendaftarRelawan,
): "success" | "warning" | "danger" {
    if (status === "Diterima") return "success";
    if (status === "Ditolak") return "danger";
    return "warning";
}

function getInitials(nama: string): string {
    const parts = nama.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "RL";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function RelawanDetailDrawer({
    relawan,
    onClose,
    onUpdateStatus,
}: RelawanDetailDrawerProps) {
    const { toast } = useToast();
    const titleId = useId();
    const descriptionId = useId();

    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const previousFocusRef = useRef<HTMLElement | null>(null);
    const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const [copiedField, setCopiedField] = useState<CopyableField | null>(null);

    const isOpen = relawan !== null;

    // Simpan elemen fokus sebelumnya, kunci scroll body, dan tangani tombol Escape.
    useEffect(() => {
        if (!isOpen) return;

        previousFocusRef.current =
            document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        // Arahkan fokus awal ke tombol tutup agar pengguna keyboard langsung berada di dalam dialog.
        const focusFrame = requestAnimationFrame(() => {
            closeButtonRef.current?.focus({ preventScroll: true });
        });

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.preventDefault();
                onClose();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            cancelAnimationFrame(focusFrame);
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = previousOverflow;
            previousFocusRef.current?.focus({ preventScroll: true });
        };
    }, [isOpen, onClose]);

    // Bersihkan timer clipboard saat unmount.
    useEffect(() => {
        return () => {
            if (copyTimerRef.current !== null) {
                clearTimeout(copyTimerRef.current);
            }
        };
    }, []);

    if (!relawan) return null;
    const handleCopy = async (
        field: CopyableField,
        value: string,
        label: string,
    ) => {
        // Ganti "danger" jika definisi ToastTone di components/ui/toast.tsx memakai nama lain.
        const errorTone = "danger";

        if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
            toast(
                `Salin otomatis tidak tersedia. Silakan salin ${label.toLowerCase()} secara manual.`,
                errorTone,
            );
            return;
        }

        try {
            await navigator.clipboard.writeText(value);
            setCopiedField(field);
            toast(`${label} berhasil disalin.`, "success");

            if (copyTimerRef.current !== null) {
                clearTimeout(copyTimerRef.current);
            }
            copyTimerRef.current = setTimeout(() => {
                copyTimerRef.current = null;
                setCopiedField(null);
            }, 1800);
        } catch {
            toast(`Gagal menyalin ${label.toLowerCase()}.`, errorTone);
        }
    };

    const canDecide = relawan.status === "Menunggu" && Boolean(onUpdateStatus);

    return (
        <div
            className="fixed inset-0 z-50 flex justify-end"
            role="presentation"
        >
            {/* Backdrop gelap lembut */}
            <div
                aria-hidden="true"
                onClick={onClose}
                className="fixed inset-0 bg-primary-900/35 backdrop-blur-[2px] transition-opacity"
            />

            {/* Panel Slide-Over */}
            <aside
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={descriptionId}
                className="relative z-10 flex h-dvh w-full max-w-lg flex-col border-l border-primary-100 bg-neutral-0 shadow-2xl"
            >
                {/* Header Drawer */}
                <header className="flex items-start justify-between gap-4 border-b border-neutral-100 bg-sky-50/70 px-5 py-5 sm:px-6">
                    <div className="flex min-w-0 items-start gap-3.5">
                        <div
                            aria-hidden="true"
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-700 font-heading text-sm font-bold text-neutral-0 shadow-sm"
                        >
                            {getInitials(relawan.nama)}
                        </div>

                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h2
                                    id={titleId}
                                    className="truncate font-heading text-xl font-semibold text-primary-900"
                                >
                                    {relawan.nama}
                                </h2>
                                <Badge tone={getStatusTone(relawan.status)}>
                                    {relawan.status}
                                </Badge>
                            </div>
                            <p
                                id={descriptionId}
                                className="mt-0.5 truncate text-xs text-neutral-600"
                            >
                                ID Pendaftar:{" "}
                                <span className="font-mono font-medium text-neutral-800">
                                    {relawan.id}
                                </span>
                                {relawan.tanggalDaftar ? ` · Daftar ${relawan.tanggalDaftar}` : ""}
                            </p>
                        </div>
                    </div>

                    <button
                        ref={closeButtonRef}
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup panel detail relawan"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary-100 bg-neutral-0 text-neutral-600 transition-colors hover:border-sky-200 hover:bg-sky-50 hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                    >
                        <X aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                    </button>
                </header>

                {/* Konten Detail Scrollable */}
                <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
                    {/* Proyek Dilamar */}
                    <section className="rounded-2xl border border-primary-100 bg-primary-50/55 p-4">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary-700">
                            <Briefcase aria-hidden="true" className="h-3.5 w-3.5" />
                            <span>Proyek yang Dilamar</span>
                        </div>
                        <p className="mt-1.5 text-sm font-semibold text-primary-900">
                            {relawan.proyekDilamar}
                        </p>
                    </section>

                    {/* Informasi Kontak dengan tombol salin cepat */}
                    <section aria-label="Informasi kontak relawan" className="space-y-2.5">
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                            Informasi Kontak
                        </h3>

                        <div className="divide-y divide-neutral-100 rounded-2xl border border-neutral-100 bg-neutral-0">
                            <div className="flex items-center justify-between gap-3 px-4 py-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    <Mail
                                        aria-hidden="true"
                                        className="h-4 w-4 shrink-0 text-primary-500"
                                    />
                                    <div className="min-w-0">
                                        <p className="text-xs text-neutral-600">Email</p>
                                        <p className="truncate text-sm font-medium text-neutral-800">
                                            {relawan.email}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleCopy("email", relawan.email, "Email")}
                                    aria-label={`Salin email ${relawan.nama}`}
                                    className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-neutral-100 bg-neutral-50 px-2.5 text-xs font-medium text-primary-900 transition-colors hover:border-sky-200 hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                                >
                                    {copiedField === "email" ? (
                                        <>
                                            <Check aria-hidden="true" className="h-3.5 w-3.5 text-success" />
                                            <span>Tersalin</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                                            <span>Salin</span>
                                        </>
                                    )}
                                </button>
                            </div>

                            <div className="flex items-center justify-between gap-3 px-4 py-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    <Phone
                                        aria-hidden="true"
                                        className="h-4 w-4 shrink-0 text-primary-500"
                                    />
                                    <div className="min-w-0">
                                        <p className="text-xs text-neutral-600">Nomor WhatsApp / HP</p>
                                        <p className="whitespace-nowrap text-sm font-medium text-neutral-800 tabular-nums">
                                            {relawan.kontak}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleCopy("kontak", relawan.kontak, "Nomor kontak")
                                    }
                                    aria-label={`Salin nomor kontak ${relawan.nama}`}
                                    className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-neutral-100 bg-neutral-50 px-2.5 text-xs font-medium text-primary-900 transition-colors hover:border-sky-200 hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                                >
                                    {copiedField === "kontak" ? (
                                        <>
                                            <Check aria-hidden="true" className="h-3.5 w-3.5 text-success" />
                                            <span>Tersalin</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                                            <span>Salin</span>
                                        </>
                                    )}
                                </button>
                            </div>

                            {relawan.domisili ? (
                                <div className="flex items-center gap-3 px-4 py-3">
                                    <MapPin
                                        aria-hidden="true"
                                        className="h-4 w-4 shrink-0 text-primary-500"
                                    />
                                    <div className="min-w-0">
                                        <p className="text-xs text-neutral-600">Domisili</p>
                                        <p className="text-sm font-medium text-neutral-800">
                                            {relawan.domisili}
                                        </p>
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </section>

                    {/* Keahlian & Ketersediaan */}
                    <section aria-label="Profil dan ketersediaan relawan" className="space-y-3">
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                            Profil &amp; Kesiapan
                        </h3>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="rounded-2xl border border-neutral-100 bg-neutral-50/70 p-3.5">
                                <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-600">
                                    <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-primary-500" />
                                    <span>Keahlian Utama</span>
                                </div>
                                <p className="mt-1.5 text-sm font-medium text-primary-900">
                                    {relawan.keahlian}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-neutral-100 bg-neutral-50/70 p-3.5">
                                <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-600">
                                    <Calendar aria-hidden="true" className="h-3.5 w-3.5 text-primary-500" />
                                    <span>Ketersediaan</span>
                                </div>
                                <p className="mt-1.5 text-sm font-medium text-primary-900">
                                    {relawan.ketersediaan ?? "Sesuai jadwal pelaksanaan proyek"}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Motivasi & Pengalaman */}
                    <section aria-label="Motivasi dan pengalaman" className="space-y-3">
                        <div className="rounded-2xl border border-neutral-100 bg-neutral-0 p-4">
                            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-600">
                                <FileText aria-hidden="true" className="h-3.5 w-3.5 text-primary-500" />
                                <span>Motivasi Bergabung</span>
                            </div>
                            <p className="mt-2 text-sm leading-relaxed text-neutral-800">
                                {relawan.motivasi ??
                                    "Belum ada catatan motivasi tambahan yang diisi pada formulir pendaftaran."}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-neutral-100 bg-neutral-0 p-4">
                            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-600">
                                <User aria-hidden="true" className="h-3.5 w-3.5 text-primary-500" />
                                <span>Pengalaman Relawan</span>
                            </div>
                            <p className="mt-2 text-sm leading-relaxed text-neutral-800">
                                {relawan.pengalaman ??
                                    "Belum ada riwayat pengalaman relawan tambahan yang tercatat."}
                            </p>
                        </div>

                        {relawan.catatanAdmin ? (
                            <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
                                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary-700">
                                    <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                                    <span>Catatan Verifikasi Internal</span>
                                </div>
                                <p className="mt-1.5 text-sm leading-relaxed text-primary-900">
                                    {relawan.catatanAdmin}
                                </p>
                            </div>
                        ) : null}
                    </section>
                </div>

                {/* Footer Aksi */}
                <footer className="border-t border-neutral-100 bg-neutral-0 px-5 py-4 sm:px-6">
                    {canDecide && onUpdateStatus ? (
                        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
                            <button
                                type="button"
                                onClick={() => onUpdateStatus(relawan.id, "Ditolak")}
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-danger/30 bg-danger px-4 py-2.5 text-sm font-semibold text-neutral-0 transition-colors hover:bg-danger/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2"
                            >
                                <XCircle aria-hidden="true" className="h-4 w-4" />
                                <span>Tolak Pendaftar</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => onUpdateStatus(relawan.id, "Diterima")}
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 text-sm font-semibold text-neutral-0 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2"
                            >
                                <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                                <span>Terima Relawan</span>
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-xs text-neutral-600">
                                Status pendaftaran sudah final:{" "}
                                <span
                                    className={cn(
                                        "font-semibold",
                                        relawan.status === "Diterima"
                                            ? "text-success"
                                            : relawan.status === "Ditolak"
                                                ? "text-danger"
                                                : "text-warning",
                                    )}
                                >
                                    {relawan.status}
                                </span>
                            </p>
                            <button
                                type="button"
                                onClick={onClose}
                                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-primary-100 bg-neutral-0 px-4 text-xs font-semibold text-primary-900 transition-colors hover:border-sky-200 hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                            >
                                Tutup
                            </button>
                        </div>
                    )}
                </footer>
            </aside>
        </div>
    );
}