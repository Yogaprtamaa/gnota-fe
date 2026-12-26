"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Archive,
  ArrowUpRight,
  Calculator,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Download,
  FileCheck2,
  FilePenLine,
  FolderKanban,
  Lock,
  MessageSquareQuote,
  Receipt,
  RotateCcw,
  Search,
  ShieldAlert,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useRole } from "@/components/layout/role-context";
import {
  ApprovalModal,
  type ApprovalDecision,
} from "@/components/ui/approval-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { currentActor } from "@/lib/actor";
import { downloadCsv } from "@/lib/csv";
import { formatTanggal } from "@/lib/format";
import { can } from "@/lib/permissions";
import { approvalStatusMeta, approvalTypeLabel } from "@/lib/status";
import { cn } from "@/lib/utils";
import { setStatusAlokasi } from "@/mocks/alokasi-store";
import { decideApproval, listApproval } from "@/mocks/approval-store";
import { logAudit } from "@/mocks/audit-store";
import { getProyek, updateProyekStatus } from "@/mocks/proyek-store";
import { setStatusRealisasi } from "@/mocks/realisasi-store";
import {
  createVolunteerPosting,
  listVolunteerRequest,
  setStatusRequest,
} from "@/mocks/relawan-store";
import type { Approval, ApprovalStatus, ApprovalType } from "@/types/domain";

const decisionStatus: Record<
  ApprovalDecision,
  Exclude<ApprovalStatus, "menunggu">
> = {
  APPROVED: "disetujui",
  REJECTED: "ditolak",
  REVISION: "revisi",
};

const decisionLabel: Record<ApprovalDecision, string> = {
  APPROVED: "disetujui",
  REJECTED: "ditolak",
  REVISION: "diminta revisi",
};

const typeVisual: Record<
  ApprovalType,
  { icon: typeof FolderKanban; tileClass: string }
> = {
  proyek: {
    icon: FolderKanban,
    tileClass: "bg-primary-50 text-primary-700",
  },
  perubahan_proyek: {
    icon: FilePenLine,
    tileClass: "bg-sky-100 text-primary-700",
  },
  anggaran: {
    icon: Calculator,
    tileClass: "bg-sky-100 text-primary-900",
  },
  alokasi: {
    icon: Wallet,
    tileClass: "bg-primary-100 text-primary-900",
  },
  realisasi: {
    icon: Receipt,
    tileClass: "bg-accent-400/20 text-primary-900",
  },
  laporan: {
    icon: FileCheck2,
    tileClass: "bg-success/10 text-success",
  },
  penutupan: {
    icon: Archive,
    tileClass: "bg-neutral-100 text-primary-900",
  },
  relawan: {
    icon: Users,
    tileClass: "bg-sky-100 text-primary-700",
  },
};

const statusAccentBorder: Record<ApprovalStatus, string> = {
  menunggu: "border-l-warning",
  disetujui: "border-l-success",
  ditolak: "border-l-danger",
  revisi: "border-l-warning",
};

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function resolveObjectLink(item: Approval): { href: string; label: string } {
  if (
    item.tipe === "proyek" ||
    item.tipe === "perubahan_proyek" ||
    item.tipe === "anggaran" ||
    item.tipe === "laporan" ||
    item.tipe === "penutupan"
  ) {
    return { href: `/proyek/${item.objekId}`, label: "Lihat proyek" };
  }
  if (item.tipe === "alokasi" || item.tipe === "realisasi") {
    return { href: "/keuangan", label: "Buka keuangan" };
  }
  return { href: "/relawan", label: "Buka relawan" };
}

export function ApprovalQueue() {
  const { role } = useRole();
  const { toast } = useToast();
  const [approvals, setApprovals] = useState<Approval[]>(() => listApproval());
  const [selected, setSelected] = useState<Approval | null>(null);
  const [activeTab, setActiveTab] = useState<"antrean" | "riwayat">("antrean");
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"semua" | ApprovalType>("semua");
  const allowed = can.approve(role);

  const summary = useMemo(() => {
    const waitingCount = approvals.filter(
      (item) => item.status === "menunggu",
    ).length;
    const approvedCount = approvals.filter(
      (item) => item.status === "disetujui",
    ).length;
    const returnedCount = approvals.filter(
      (item) => item.status === "revisi" || item.status === "ditolak",
    ).length;
    const decidedTotal = approvedCount + returnedCount;
    const approvalRate =
      decidedTotal > 0 ? Math.round((approvedCount / decidedTotal) * 100) : 0;

    return {
      waitingCount,
      approvedCount,
      returnedCount,
      total: approvals.length,
      approvalRate,
    };
  }, [approvals]);

  const tabItems = useMemo(
    () =>
      approvals.filter((item) =>
        activeTab === "antrean"
          ? item.status === "menunggu"
          : item.status !== "menunggu",
      ),
    [approvals, activeTab],
  );

  const availableTypes = useMemo(() => {
    const counts = new Map<ApprovalType, number>();
    for (const item of tabItems) {
      counts.set(item.tipe, (counts.get(item.tipe) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [tabItems]);

  const effectiveTypeFilter =
    typeFilter !== "semua" &&
    !availableTypes.some(([type]) => type === typeFilter)
      ? "semua"
      : typeFilter;

  const filteredItems = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return tabItems.filter((item) => {
      if (effectiveTypeFilter !== "semua" && item.tipe !== effectiveTypeFilter) {
        return false;
      }
      if (!needle) return true;
      return (
        item.judul.toLowerCase().includes(needle) ||
        item.pemohon.toLowerCase().includes(needle) ||
        item.ringkasan.toLowerCase().includes(needle) ||
        item.id.toLowerCase().includes(needle) ||
        approvalTypeLabel[item.tipe].toLowerCase().includes(needle)
      );
    });
  }, [tabItems, effectiveTypeFilter, query]);

  const handleDecision = async (
    decision: ApprovalDecision,
    catatan: string,
  ) => {
    if (!selected || !allowed) return;
    const actor = currentActor(role);
    const status = decisionStatus[decision];

    decideApproval(selected.id, status, actor.nama, catatan);

    if (selected.tipe === "proyek" || selected.tipe === "perubahan_proyek") {
      updateProyekStatus(
        selected.objekId,
        status === "disetujui"
          ? "disetujui"
          : status === "ditolak"
            ? "ditolak"
            : "perlu_revisi",
      );
    }

    if (selected.tipe === "alokasi") {
      setStatusAlokasi(
        selected.objekId,
        status === "disetujui" ? "disetujui" : "ditolak",
      );
    }

    if (selected.tipe === "realisasi") {
      setStatusRealisasi(
        selected.objekId,
        status === "disetujui"
          ? "disetujui"
          : status === "ditolak"
            ? "ditolak"
            : "perlu_perbaikan",
        actor.nama,
        catatan,
      );
    }

    if (selected.tipe === "laporan") {
      updateProyekStatus(
        selected.objekId,
        status === "disetujui" ? "selesai" : "berjalan",
      );
    }

    if (selected.tipe === "relawan") {
      setStatusRequest(
        selected.objekId,
        status === "disetujui" ? "disetujui" : "ditolak",
      );
      if (status === "disetujui") {
        const request = listVolunteerRequest().find(
          (item) => item.id === selected.objekId,
        );
        if (request) {
          const proyek = getProyek(request.proyekId);
          createVolunteerPosting({
            requestId: request.id,
            proyekId: request.proyekId,
            judul: request.posisi,
            deskripsi: `Dibutuhkan ${request.jumlah} relawan dengan keahlian ${request.keahlian} untuk ${proyek?.judul ?? "proyek yayasan"}.`,
            lokasi: proyek?.lokasi ?? "Lokasi proyek",
          });
        }
      }
    }

    if (selected.tipe === "penutupan") {
      updateProyekStatus(
        selected.objekId,
        status === "disetujui" ? "selesai" : "laporan_diajukan",
      );
    }

    logAudit({
      aktor: actor.nama,
      role,
      aksi: `Keputusan ${decisionLabel[decision]}`,
      entitas: "Approval",
      entitasId: selected.id,
      detail: `${approvalTypeLabel[selected.tipe]}: ${selected.judul}${
        catatan ? ` — ${catatan}` : ""
      }`,
    });

    setApprovals(listApproval());
    toast(
      `Pengajuan ${decisionLabel[decision]}.`,
      decision === "APPROVED" ? "success" : "info",
    );
  };

  const exportHistory = () => {
    downloadCsv(
      "riwayat-persetujuan",
      ["ID", "Tanggal", "Jenis", "Judul", "Pemohon", "Status", "Pemutus", "Catatan"],
      approvals.map((item) => [
        item.id.toUpperCase(),
        item.waktuDiajukan,
        approvalTypeLabel[item.tipe],
        item.judul,
        item.pemohon,
        approvalStatusMeta[item.status].label,
        item.pemutus ?? "",
        item.catatan ?? "",
      ]),
    );
  };

  const hasActiveFilter = query.trim() !== "" || effectiveTypeFilter !== "semua";

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 px-0.5">
        <div>
          <h1 className="text-[28px] font-semibold text-primary-900 sm:text-[32px]">
            Persetujuan
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-pretty text-neutral-600">
            Tinjau dan putuskan pengajuan proyek, revisi anggaran, realisasi
            dana, hingga laporan akhir. Setiap keputusan tercatat otomatis di
            audit log.
          </p>
        </div>
        <Button
          variant="secondary"
          size="md"
          onClick={exportHistory}
          className="border-neutral-100 bg-neutral-0 text-primary-900 hover:border-primary-500 hover:bg-primary-50"
        >
          <Download className="size-4" aria-hidden />
          Ekspor riwayat
        </Button>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="flex flex-col justify-between border-primary-700 bg-primary-700 p-5 text-neutral-0">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-sky-100 sm:text-sm">
              Menunggu keputusan
            </span>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-neutral-0/15 text-accent-400">
              <Clock3 className="size-4" aria-hidden />
            </span>
          </div>
          <div className="mt-4">
            <p className="font-heading text-3xl font-semibold leading-none tabular-nums sm:text-4xl">
              {summary.waitingCount}
            </p>
            <p className="mt-2.5 text-xs text-sky-100">
              {summary.waitingCount > 0
                ? "Perlu tinjauan Pengurus"
                : "Semua antrean sudah diputus"}
            </p>
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-neutral-600 sm:text-sm">
              Disetujui
            </span>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-success/10 text-success">
              <CheckCircle2 className="size-4" aria-hidden />
            </span>
          </div>
          <div className="mt-4">
            <p className="font-heading text-3xl font-semibold leading-none tabular-nums text-primary-900 sm:text-4xl">
              {summary.approvedCount}
            </p>
            <p className="mt-2.5 text-xs text-neutral-600 tabular-nums">
              {summary.approvalRate}% dari keputusan selesai
            </p>
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-neutral-600 sm:text-sm">
              Revisi &amp; ditolak
            </span>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-warning/10 text-warning">
              <RotateCcw className="size-4" aria-hidden />
            </span>
          </div>
          <div className="mt-4">
            <p className="font-heading text-3xl font-semibold leading-none tabular-nums text-primary-900 sm:text-4xl">
              {summary.returnedCount}
            </p>
            <p className="mt-2.5 text-xs text-neutral-600">
              Dikembalikan beserta catatan
            </p>
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-neutral-600 sm:text-sm">
              Total tercatat
            </span>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-700">
              <ClipboardCheck className="size-4" aria-hidden />
            </span>
          </div>
          <div className="mt-4">
            <p className="font-heading text-3xl font-semibold leading-none tabular-nums text-primary-900 sm:text-4xl">
              {summary.total}
            </p>
            <p className="mt-2.5 text-xs text-neutral-600">
              Jejak keputusan tidak dapat diubah
            </p>
          </div>
        </Card>
      </div>

      {/* Role Notice for non-Pengurus */}
      {!allowed ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-warning/30 bg-warning/5 px-4 py-3.5 text-sm text-neutral-800"
        >
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-warning/15 text-warning">
            <ShieldAlert className="size-4" aria-hidden />
          </span>
          <div>
            <p className="font-medium text-primary-900">Mode lihat saja</p>
            <p className="mt-0.5 text-xs text-neutral-800 sm:text-sm">
              Hanya role <strong>Pengurus</strong> yang dapat menyetujui,
              meminta revisi, atau menolak pengajuan. Anda tetap dapat memantau
              antrean dan riwayat.
            </p>
          </div>
        </div>
      ) : null}

      {/* Unified Toolbar: Segmented Tabs + Search + Type Filter Chips */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Segmented Tab Switcher */}
          <div
            role="tablist"
            aria-label="Filter antrean dan riwayat persetujuan"
            className="inline-flex w-full rounded-full bg-neutral-50 p-1 sm:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "antrean"}
              onClick={() => {
                setActiveTab("antrean");
                setTypeFilter("semua");
              }}
              className={cn(
                "flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:flex-none",
                activeTab === "antrean"
                  ? "bg-primary-700 text-neutral-0"
                  : "text-neutral-600 hover:text-primary-900",
              )}
            >
              <span>Antrean</span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                  activeTab === "antrean"
                    ? "bg-neutral-0/20 text-neutral-0"
                    : "bg-neutral-100 text-neutral-800",
                )}
              >
                {summary.waitingCount}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "riwayat"}
              onClick={() => {
                setActiveTab("riwayat");
                setTypeFilter("semua");
              }}
              className={cn(
                "flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:flex-none",
                activeTab === "riwayat"
                  ? "bg-primary-700 text-neutral-0"
                  : "text-neutral-600 hover:text-primary-900",
              )}
            >
              <span>Riwayat</span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                  activeTab === "riwayat"
                    ? "bg-neutral-0/20 text-neutral-0"
                    : "bg-neutral-100 text-neutral-800",
                )}
              >
                {summary.approvedCount + summary.returnedCount}
              </span>
            </button>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-neutral-600"
              aria-hidden
            />
            <Input
              aria-label="Cari pengajuan"
              placeholder="Cari judul, pemohon, atau ID..."
              className="rounded-full border-neutral-100 bg-neutral-50 pl-10 pr-9 focus-visible:bg-neutral-0"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-neutral-600 hover:bg-neutral-100 hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            ) : null}
          </div>
        </div>

        {/* Category Filter Chips */}
        {availableTypes.length > 1 ? (
          <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-3.5">
            <span className="text-xs font-medium text-neutral-600">
              Kategori:
            </span>
            <button
              type="button"
              onClick={() => setTypeFilter("semua")}
              className={cn(
                "min-h-[34px] rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                effectiveTypeFilter === "semua"
                  ? "border-primary-500 bg-primary-50 text-primary-900"
                  : "border-neutral-100 bg-neutral-0 text-neutral-600 hover:border-sky-200 hover:text-primary-900",
              )}
            >
              Semua ({tabItems.length})
            </button>
            {availableTypes.map(([type, count]) => {
              const active = effectiveTypeFilter === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setTypeFilter(type)}
                  className={cn(
                    "min-h-[34px] rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                    active
                      ? "border-primary-500 bg-primary-50 text-primary-900"
                      : "border-neutral-100 bg-neutral-0 text-neutral-600 hover:border-sky-200 hover:text-primary-900",
                  )}
                >
                  {approvalTypeLabel[type]}{" "}
                  <span className="tabular-nums opacity-75">({count})</span>
                </button>
              );
            })}
          </div>
        ) : null}
      </Card>

      {/* Approval Items List */}
      <div role="tabpanel" aria-label={activeTab === "antrean" ? "Daftar antrean persetujuan" : "Riwayat keputusan persetujuan"}>
        {filteredItems.length === 0 ? (
          <Card className="p-4">
            <EmptyState
              title={
                hasActiveFilter
                  ? "Tidak ada pengajuan yang cocok"
                  : activeTab === "antrean"
                    ? "Antrean persetujuan kosong"
                    : "Belum ada riwayat keputusan"
              }
              description={
                hasActiveFilter
                  ? "Coba ubah kata kunci pencarian atau pilih kategori lain."
                  : activeTab === "antrean"
                    ? "Semua pengajuan sudah ditinjau. Pengajuan baru akan muncul di sini."
                    : "Keputusan yang telah dibuat akan tercatat rapi di tab ini."
              }
              action={
                hasActiveFilter ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setQuery("");
                      setTypeFilter("semua");
                    }}
                  >
                    Reset filter
                  </Button>
                ) : undefined
              }
            />
          </Card>
        ) : (
          <ul className="space-y-3">
            {filteredItems.map((item) => {
              const status = approvalStatusMeta[item.status];
              const visual = typeVisual[item.tipe];
              const TypeIcon = visual.icon;
              const objLink = resolveObjectLink(item);
              const isWaiting = item.status === "menunggu";

              return (
                <li key={item.id}>
                  <Card
                    className={cn(
                      "border-l-4 p-5 transition-colors hover:border-sky-200",
                      statusAccentBorder[item.status],
                    )}
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      {/* Left + Middle: Icon & Details */}
                      <div className="flex min-w-0 flex-1 items-start gap-3.5">
                        <span
                          className={cn(
                            "hidden size-11 shrink-0 items-center justify-center rounded-2xl sm:flex",
                            visual.tileClass,
                          )}
                        >
                          <TypeIcon className="size-5" aria-hidden />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone="info" size="sm">
                              {approvalTypeLabel[item.tipe]}
                            </Badge>
                            <Badge tone={status.tone} size="sm">
                              {status.label}
                            </Badge>
                            <span className="font-mono text-xs text-neutral-600">
                              {item.id.toUpperCase()}
                            </span>
                          </div>

                          <div className="mt-2 flex flex-wrap items-baseline gap-2">
                            <h2 className="font-heading text-[17px] font-semibold leading-snug text-primary-900">
                              {item.judul}
                            </h2>
                          </div>

                          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-pretty text-neutral-800">
                            {item.ringkasan}
                          </p>

                          {/* Meta Footer */}
                          <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-600">
                            <span className="inline-flex items-center gap-2">
                              <span
                                className="flex size-6 items-center justify-center rounded-full bg-primary-100 text-[11px] font-semibold text-primary-900"
                                aria-hidden
                              >
                                {initials(item.pemohon)}
                              </span>
                              <span className="font-medium text-neutral-800">
                                {item.pemohon}
                              </span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 tabular-nums">
                              <Calendar className="size-3.5" aria-hidden />
                              Diajukan {formatTanggal(item.waktuDiajukan)}
                            </span>
                            {item.waktuKeputusan ? (
                              <span className="inline-flex items-center gap-1.5 tabular-nums">
                                <CheckCircle2 className="size-3.5 text-success" aria-hidden />
                                Diputus {formatTanggal(item.waktuKeputusan)}
                              </span>
                            ) : null}
                          </div>

                          {/* Decision Note Callout */}
                          {item.catatan ? (
                            <div className="mt-3.5 flex items-start gap-2.5 rounded-2xl border border-neutral-100 bg-neutral-50 px-3.5 py-2.5 text-xs text-neutral-800">
                              <MessageSquareQuote
                                className="mt-0.5 size-4 shrink-0 text-primary-700"
                                aria-hidden
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-primary-900">
                                  Catatan {item.pemutus ?? "Pengurus"}
                                </p>
                                <p className="mt-0.5 leading-relaxed text-neutral-800">
                                  {item.catatan}
                                </p>
                              </div>
                            </div>
                          ) : null}
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-3 lg:shrink-0 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
                        {isWaiting ? (
                          <Button
                            size="md"
                            onClick={() => setSelected(item)}
                            disabled={!allowed}
                            className="w-full sm:w-auto"
                          >
                            {!allowed ? (
                              <Lock className="size-4" aria-hidden />
                            ) : null}
                            Tinjau &amp; Putuskan
                          </Button>
                        ) : null}
                        <Link
                          href={objLink.href}
                          className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-full border border-neutral-100 bg-neutral-0 px-3.5 text-xs font-medium text-primary-700 transition-colors hover:border-sky-200 hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:w-auto"
                        >
                          {objLink.label}
                          <ArrowUpRight className="size-3.5" aria-hidden />
                        </Link>
                      </div>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {selected ? (
        <ApprovalModal
          key={selected.id}
          isOpen={Boolean(selected)}
          title={selected.judul}
          itemDescription={selected.ringkasan}
          meta={{
            typeLabel: approvalTypeLabel[selected.tipe],
            requester: selected.pemohon,
            submittedAt: formatTanggal(selected.waktuDiajukan),
            referenceCode: selected.id.toUpperCase(),
          }}
          onClose={() => setSelected(null)}
          onConfirm={handleDecision}
        />
      ) : null}
    </div>
  );
}
