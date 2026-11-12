"use client";

import { Download, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { useRole } from "@/components/layout/role-context";
import { currentActor } from "@/lib/actor";
import { downloadCsv } from "@/lib/csv";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { donasiSisa } from "@/lib/keuangan";
import { can } from "@/lib/permissions";
import { donationStatusMeta, fundClassMeta } from "@/lib/status";
import { logAudit } from "@/mocks/audit-store";
import { listDonasi, updateDonasiStatus } from "@/mocks/donasi-store";
import { listDonatur } from "@/mocks/donatur-store";
import type { Donasi, DonationStatus, FundClass } from "@/types/domain";

const PAGE_SIZE = 8;

export function DonasiList() {
  const { role } = useRole();
  const { toast } = useToast();
  const actor = currentActor(role);
  const canWrite = can.writeDonasi(role);
  const canVerify = can.verifyDonasi(role);
  const [items, setItems] = useState<Donasi[]>(() => listDonasi());
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<DonationStatus | "semua">("semua");
  const [klasifikasi, setKlasifikasi] = useState<FundClass | "semua">("semua");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<Donasi | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const donaturMap = new Map(
    listDonatur().map((donatur) => [donatur.id, donatur]),
  );
  const donaturName = (row: Donasi) => {
    const donatur = donaturMap.get(row.donaturId);
    if (!donatur) return "Tidak diketahui";
    return donatur.anonim ? "Hamba Allah" : donatur.nama;
  };

  const needle = query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (status !== "semua" && item.status !== status) return false;
    if (klasifikasi !== "semua" && item.klasifikasi !== klasifikasi) {
      return false;
    }
    if (!needle) return true;
    return (
      donaturName(item).toLowerCase().includes(needle) ||
      (item.catatan ?? "").toLowerCase().includes(needle)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const totalNominal = filtered.reduce((sum, item) => sum + item.nominal, 0);
  const pending = items.filter((item) => item.status === "tercatat").length;

  const columns: DataTableColumn<Donasi>[] = [
    { header: "Tanggal", accessor: (row) => formatTanggal(row.tanggal) },
    {
      header: "Donatur",
      accessor: (row) => (
        <div>
          <p className="font-medium text-primary-900">{donaturName(row)}</p>
          {row.catatan ? (
            <p className="max-w-xs truncate text-xs text-neutral-600">
              {row.catatan}
            </p>
          ) : null}
          {row.buktiNama ? (
            <p className="max-w-xs truncate text-xs text-neutral-600">
              Bukti: {row.buktiNama}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      header: "Klasifikasi",
      accessor: (row) => {
        const meta = fundClassMeta[row.klasifikasi];
        return <Badge tone={meta.tone}>{meta.label}</Badge>;
      },
    },
    {
      header: "Status",
      accessor: (row) => {
        const meta = donationStatusMeta[row.status];
        return <Badge tone={meta.tone}>{meta.label}</Badge>;
      },
    },
    {
      header: "Nominal",
      accessor: (row) => formatRupiah(row.nominal),
      align: "right",
    },
    {
      header: "Sisa dana",
      accessor: (row) => formatRupiah(donasiSisa(row.id)),
      align: "right",
    },
    {
      header: "Aksi",
      align: "right",
      accessor: (row) =>
        row.status === "tercatat" && canVerify ? (
          <button
            type="button"
            onClick={() => {
              setTarget(row);
              setReason("");
              setError("");
            }}
            className="text-sm font-medium text-primary-500 hover:text-primary-700"
          >
            Verifikasi
          </button>
        ) : (
          <span className="text-sm text-neutral-600">—</span>
        ),
    },
  ];

  const closeModal = () => {
    setTarget(null);
    setReason("");
    setError("");
  };

  const decide = (next: DonationStatus, requireReason: boolean) => {
    if (!target) return;
    if (requireReason && !reason.trim()) {
      setError("Alasan wajib diisi saat mengembalikan donasi.");
      return;
    }
    setSubmitting(true);
    updateDonasiStatus(target.id, next);
    logAudit({
      aktor: actor.nama,
      role,
      aksi:
        next === "terverifikasi"
          ? "Memverifikasi donasi"
          : "Mengembalikan donasi",
      entitas: "Donasi",
      entitasId: target.id,
      detail: `${donaturName(target)} · ${formatRupiah(target.nominal)}${
        reason ? ` — ${reason}` : ""
      }`,
    });
    setItems(listDonasi());
    setSubmitting(false);
    closeModal();
    toast(
      next === "terverifikasi"
        ? "Donasi ditandai terverifikasi (demo)."
        : "Donasi dikembalikan ke donatur (demo).",
      next === "terverifikasi" ? "success" : "warning",
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Donasi</h1>
          <p className="mt-1 text-sm text-neutral-800">
            {filtered.length} transaksi · {formatRupiah(totalNominal)}
            {pending > 0 ? ` · ${pending} menunggu verifikasi` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() =>
              downloadCsv(
                "daftar-donasi",
                [
                  "ID",
                  "Tanggal",
                  "Donatur",
                  "Nominal",
                  "Klasifikasi",
                  "Status",
                  "Bukti",
                  "Catatan",
                ],
                filtered.map((row) => [
                  row.id.toUpperCase(),
                  row.tanggal,
                  donaturName(row),
                  row.nominal,
                  fundClassMeta[row.klasifikasi].label,
                  donationStatusMeta[row.status].label,
                  row.buktiNama ?? "",
                  row.catatan ?? "",
                ]),
              )
            }
          >
            <Download className="size-4" aria-hidden />
            Ekspor
          </Button>
          {canWrite ? (
            <Link
              href="/donasi/baru"
              className={buttonVariants({ variant: "primary" })}
            >
              <Plus className="size-4" aria-hidden />
              Catat donasi
            </Link>
          ) : null}
        </div>
      </div>

      <Card>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-[1fr_11rem_11rem]">
            <Input
              type="search"
              placeholder="Cari donatur atau catatan..."
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              aria-label="Cari donasi"
            />
            <Select
              aria-label="Filter status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as DonationStatus | "semua");
                setPage(1);
              }}
            >
              <option value="semua">Semua status</option>
              {(Object.keys(donationStatusMeta) as DonationStatus[]).map(
                (key) => (
                  <option key={key} value={key}>
                    {donationStatusMeta[key].label}
                  </option>
                ),
              )}
            </Select>
            <Select
              aria-label="Filter klasifikasi"
              value={klasifikasi}
              onChange={(event) => {
                setKlasifikasi(event.target.value as FundClass | "semua");
                setPage(1);
              }}
            >
              <option value="semua">Semua klasifikasi</option>
              {(Object.keys(fundClassMeta) as FundClass[]).map((key) => (
                <option key={key} value={key}>
                  {fundClassMeta[key].label}
                </option>
              ))}
            </Select>
          </div>

          <DataTable
            columns={columns}
            data={rows}
            keyExtractor={(row) => row.id}
            emptyMessage="Tidak ada donasi yang cocok."
          />

          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </CardContent>
      </Card>

      <Modal
        open={Boolean(target)}
        onClose={closeModal}
        title="Verifikasi donasi"
        description={
          target
            ? `${donaturName(target)} · ${formatRupiah(target.nominal)} · ${formatTanggal(target.tanggal)}`
            : undefined
        }
      >
        <div className="space-y-4">
          <Textarea
            label="Catatan verifikasi"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={3}
            placeholder="Contoh: bukti transfer sesuai mutasi bank."
            error={error}
            helperText="Wajib diisi jika donasi dikembalikan."
          />
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={closeModal} disabled={submitting}>
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={() => decide("dikembalikan", true)}
              disabled={submitting}
            >
              Kembalikan
            </Button>
            <Button
              onClick={() => decide("terverifikasi", false)}
              loading={submitting}
            >
              Verifikasi
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
