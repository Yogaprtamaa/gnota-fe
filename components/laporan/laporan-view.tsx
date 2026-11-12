"use client";

import { useState } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { useRole } from "@/components/layout/role-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { LaporanDanaDonatur } from "@/components/laporan/laporan-dana-donatur";
import { downloadCsv } from "@/lib/csv";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { can } from "@/lib/permissions";
import { projectStatusMeta } from "@/lib/status";
import { listApproval } from "@/mocks/approval-store";
import { listDokumen, setStatusDokumen } from "@/mocks/dokumen-store";
import { listProgres } from "@/mocks/progres-store";
import { listProyek } from "@/mocks/proyek-store";
import { totalRealisasi } from "@/mocks/realisasi-store";
import { getNamaUser } from "@/mocks/users-store";
import type { ProjectStatus } from "@/types/domain";

export function LaporanView() {
  const { role } = useRole();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"semua" | ProjectStatus>("semua");
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey((key) => key + 1);

  void refreshKey;
  const proyek = listProyek();
  const dokumen = listDokumen();
  const approvals = listApproval();

  const filtered = proyek.filter(
    (item) =>
      (status === "semua" || item.status === status) &&
      (item.judul.toLowerCase().includes(query.toLowerCase()) ||
        item.lokasi.toLowerCase().includes(query.toLowerCase())),
  );
  const laporanPending = dokumen.filter(
    (item) => item.jenis === "laporan" && item.status === "menunggu",
  );
  const laporanApproval = approvals.filter(
    (item) => item.tipe === "laporan" && item.status === "menunggu",
  );

  const exportSummary = () => {
    downloadCsv(
      "ringkasan-laporan-proyek",
      [
        "Proyek",
        "Status",
        "PIC",
        "Anggaran",
        "Terserap",
        "Progres",
        "Dokumen laporan",
      ],
      filtered.map((item) => [
        item.judul,
        projectStatusMeta[item.status].label,
        getNamaUser(item.picId),
        item.anggaran,
        totalRealisasi(item.id),
        `${item.progress ?? 0}%`,
        dokumen.filter(
          (doc) => doc.proyekId === item.id && doc.jenis === "laporan",
        ).length,
      ]),
    );
  };

  return (
    <Tabs
      items={[
        {
          key: "proyek",
          label: "Laporan proyek",
          content: (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Card className="p-5">
                  <p className="text-xs uppercase tracking-wide text-neutral-600">
                    Proyek
                  </p>
                  <p className="mt-2 font-heading text-2xl font-semibold text-primary-900">
                    {proyek.length}
                  </p>
                </Card>
                <Card className="p-5">
                  <p className="text-xs uppercase tracking-wide text-neutral-600">
                    Berjalan
                  </p>
                  <p className="mt-2 font-heading text-2xl font-semibold text-primary-900">
                    {proyek.filter((item) => item.status === "berjalan").length}
                  </p>
                </Card>
                <Card className="p-5">
                  <p className="text-xs uppercase tracking-wide text-neutral-600">
                    Laporan menunggu
                  </p>
                  <p className="mt-2 font-heading text-2xl font-semibold text-primary-900">
                    {laporanPending.length + laporanApproval.length}
                  </p>
                </Card>
                <Card className="p-5">
                  <p className="text-xs uppercase tracking-wide text-neutral-600">
                    Total anggaran
                  </p>
                  <p className="mt-2 font-heading text-xl font-semibold tabular-nums text-primary-900">
                    {formatRupiah(
                      proyek.reduce((sum, item) => sum + item.anggaran, 0),
                    )}
                  </p>
                </Card>
              </div>

              {laporanApproval.length > 0 ? (
                <Card className="border-warning/40 bg-warning/5 p-4">
                  <p className="text-sm font-medium text-primary-900">
                    {laporanApproval.length} laporan akhir menunggu keputusan
                    Pengurus.
                  </p>
                  <Link
                    href="/persetujuan"
                    className="mt-1 inline-block text-sm font-medium text-primary-500"
                  >
                    Buka antrean persetujuan →
                  </Link>
                </Card>
              ) : null}

              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
                  <Input
                    aria-label="Cari proyek"
                    placeholder="Cari proyek atau lokasi..."
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="w-full sm:max-w-xs"
                  />
                  <div className="w-full sm:w-52">
                    <Select
                      aria-label="Filter status"
                      value={status}
                      onChange={(event) =>
                        setStatus(event.target.value as "semua" | ProjectStatus)
                      }
                    >
                      <option value="semua">Semua status</option>
                      {(Object.keys(projectStatusMeta) as ProjectStatus[]).map(
                        (item) => (
                          <option key={item} value={item}>
                            {projectStatusMeta[item].label}
                          </option>
                        ),
                      )}
                    </Select>
                  </div>
                </div>
                <Button variant="secondary" onClick={exportSummary}>
                  <Download className="size-4" aria-hidden />
                  Ekspor ringkasan
                </Button>
              </div>

              {filtered.length === 0 ? (
                <Card>
                  <EmptyState title="Tidak ada proyek" />
                </Card>
              ) : (
                <ul className="space-y-2">
                  {filtered.map((item) => {
                    const meta = projectStatusMeta[item.status];
                    const progres = listProgres(item.id)[0];
                    const reports = dokumen.filter(
                      (doc) =>
                        doc.proyekId === item.id && doc.jenis === "laporan",
                    );
                    return (
                      <li key={item.id}>
                        <Card className="p-5">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <Link
                                  href={`/proyek/${item.id}`}
                                  className="font-heading text-base font-semibold text-primary-900 hover:text-primary-700"
                                >
                                  {item.judul}
                                </Link>
                                <Badge tone={meta.tone}>{meta.label}</Badge>
                              </div>
                              <p className="mt-1 text-xs text-neutral-600">
                                PIC {getNamaUser(item.picId)} ·{" "}
                                {formatRupiah(item.anggaran)} · terserap{" "}
                                {formatRupiah(totalRealisasi(item.id))}
                              </p>
                              {progres ? (
                                <p className="mt-2 text-sm text-neutral-800">
                                  Progres {progres.persen}% · {progres.catatan}
                                  <span className="text-xs text-neutral-600">
                                    {" "}
                                    ({formatTanggal(progres.tanggal)})
                                  </span>
                                </p>
                              ) : (
                                <p className="mt-2 text-sm text-neutral-600">
                                  Belum ada pembaruan progres.
                                </p>
                              )}
                              <p className="mt-1 text-xs text-neutral-600">
                                {reports.length} dokumen laporan ·{" "}
                                {item.progress ?? 0}% selesai
                              </p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <Link
                                href={`/proyek/${item.id}`}
                                className="text-sm font-medium text-primary-500"
                              >
                                Detail →
                              </Link>
                              {can.verifyReport(role) &&
                              reports.some(
                                (doc) => doc.status === "menunggu",
                              ) ? (
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    reports
                                      .filter(
                                        (doc) => doc.status === "menunggu",
                                      )
                                      .forEach((doc) =>
                                        setStatusDokumen(doc.id, "diterima"),
                                      );
                                    refresh();
                                    toast(
                                      "Dokumen laporan diterima.",
                                      "success",
                                    );
                                  }}
                                >
                                  Terima laporan
                                </Button>
                              ) : null}
                            </div>
                          </div>
                          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-neutral-100">
                            <div
                              className="h-full rounded-full bg-primary-500"
                              style={{ width: `${item.progress ?? 0}%` }}
                            />
                          </div>
                        </Card>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ),
        },
        {
          key: "dana",
          label: "Dana donatur",
          content: <LaporanDanaDonatur />,
        },
      ]}
    />
  );
}
