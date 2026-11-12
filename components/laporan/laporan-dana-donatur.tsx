"use client";

import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { useRole } from "@/components/layout/role-context";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { downloadCsv, type CsvValue } from "@/lib/csv";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { can } from "@/lib/permissions";
import {
  donationStatusMeta,
  fundClassMeta,
  realizationStatusMeta,
} from "@/lib/status";
import { listAlokasiItemByAlokasi } from "@/mocks/alokasi-item-store";
import { listAlokasi } from "@/mocks/alokasi-store";
import { listAnggaran } from "@/mocks/anggaran";
import { listDonasi } from "@/mocks/donasi-store";
import { listDonatur } from "@/mocks/donatur-store";
import { listProyek } from "@/mocks/proyek-store";
import { listRealisasi } from "@/mocks/realisasi-store";
import type { RealizationStatus } from "@/types/domain";

const realisasiTerhitung: RealizationStatus[] = [
  "diverifikasi",
  "disetujui",
  "dibukukan",
  "terkunci",
];

export function LaporanDanaDonatur() {
  const { role } = useRole();
  const [query, setQuery] = useState("");
  const allowed = can.readFinance(role);

  const data = useMemo(() => {
    const donasi = listDonasi();
    const donatur = listDonatur();
    const alokasi = listAlokasi();
    const anggaran = listAnggaran();
    const proyek = listProyek();
    const realisasi = listRealisasi();
    const donaturMap = new Map(donatur.map((item) => [item.id, item]));
    const anggaranMap = new Map(anggaran.map((item) => [item.id, item]));
    const proyekMap = new Map(proyek.map((item) => [item.id, item]));

    return donasi.map((item) => {
      const donor = donaturMap.get(item.donaturId);
      const alokasiDonasi = alokasi
        .filter((row) => row.donasiId === item.id && row.status !== "ditolak")
        .map((row) => ({
          ...row,
          proyekJudul: proyekMap.get(row.proyekId)?.judul ?? row.proyekId,
        }));
      const realisasiRows = alokasiDonasi.flatMap((row) =>
        listAlokasiItemByAlokasi(row.id).flatMap((alokasiItem) => {
          const rab = anggaranMap.get(alokasiItem.anggaranItemId);
          return realisasi
            .filter((real) => real.alokasiItemId === alokasiItem.id)
            .map((real) => ({
              alokasiId: row.id,
              proyek: row.proyekJudul,
              rab: rab?.uraian ?? alokasiItem.anggaranItemId,
              uraian: real.uraian,
              tanggal: real.tanggal,
              nominal: real.nominal,
              status: real.status,
            }));
        }),
      );
      const totalAlokasi = alokasiDonasi.reduce(
        (sum, row) => sum + row.nominal,
        0,
      );
      const totalRealisasi = realisasiRows
        .filter((row) => realisasiTerhitung.includes(row.status))
        .reduce((sum, row) => sum + row.nominal, 0);

      return {
        donasi: item,
        donorNama: donor?.anonim ? "Hamba Allah" : (donor?.nama ?? "-"),
        alokasi: alokasiDonasi,
        realisasi: realisasiRows,
        totalAlokasi,
        totalRealisasi,
      };
    });
  }, []);

  const filtered = data.filter((row) => {
    const needle = query.trim().toLowerCase();
    if (!needle) return true;
    return (
      row.donorNama.toLowerCase().includes(needle) ||
      row.donasi.id.toLowerCase().includes(needle) ||
      row.realisasi.some(
        (real) =>
          real.proyek.toLowerCase().includes(needle) ||
          real.rab.toLowerCase().includes(needle) ||
          real.uraian.toLowerCase().includes(needle),
      )
    );
  });

  const totalDonasi = filtered.reduce(
    (sum, row) => sum + row.donasi.nominal,
    0,
  );
  const totalAlokasi = filtered.reduce((sum, row) => sum + row.totalAlokasi, 0);
  const totalRealisasi = filtered.reduce(
    (sum, row) => sum + row.totalRealisasi,
    0,
  );

  const exportCsv = () => {
    const rows: CsvValue[][] = filtered.flatMap((row) =>
      row.realisasi.length > 0
        ? row.realisasi.map((real) => [
            row.donasi.id.toUpperCase(),
            row.donorNama,
            row.donasi.tanggal,
            real.proyek,
            real.rab,
            real.uraian,
            real.tanggal,
            real.nominal,
            realizationStatusMeta[real.status].label,
          ])
        : [
            [
              row.donasi.id.toUpperCase(),
              row.donorNama,
              row.donasi.tanggal,
              "",
              "",
              "",
              "",
              "",
              "Belum ada realisasi",
            ],
          ],
    );
    downloadCsv(
      "laporan-dana-donatur",
      [
        "Donasi",
        "Donatur",
        "Tanggal Donasi",
        "Proyek",
        "Item RAB",
        "Uraian Realisasi",
        "Tanggal Realisasi",
        "Nominal Realisasi",
        "Status Realisasi",
      ],
      rows,
    );
  };

  if (!allowed) {
    return (
      <Alert tone="warning" title="Laporan dana donatur dibatasi">
        Laporan ini hanya tersedia untuk Administrator, Pengurus, Keuangan, dan
        Auditor.
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-primary-700 bg-primary-700 p-5 text-neutral-0">
          <p className="text-xs uppercase tracking-wide text-sky-100">
            Total donasi
          </p>
          <p className="mt-2 font-heading text-2xl font-semibold tabular-nums">
            {formatRupiah(totalDonasi)}
          </p>
          <p className="mt-1 text-xs text-sky-100">
            {filtered.length} transaksi
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Teralokasi
          </p>
          <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-primary-900">
            {formatRupiah(totalAlokasi)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Terealisasi
          </p>
          <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-primary-900">
            {formatRupiah(totalRealisasi)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Belum terealisasi
          </p>
          <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-primary-900">
            {formatRupiah(Math.max(totalDonasi - totalRealisasi, 0))}
          </p>
        </Card>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-600"
            aria-hidden
          />
          <Input
            aria-label="Cari donasi atau realisasi"
            placeholder="Cari donatur, proyek, atau realisasi..."
            className="pl-9"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <Button variant="secondary" onClick={exportCsv}>
          <Download className="size-4" aria-hidden />
          Ekspor laporan dana
        </Button>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState title="Tidak ada donasi" />
        </Card>
      ) : (
        <ul className="space-y-3">
          {filtered.map((row) => (
            <li key={row.donasi.id}>
              <Card className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-heading text-base font-semibold text-primary-900">
                        {row.donorNama}
                      </p>
                      <Badge tone={fundClassMeta[row.donasi.klasifikasi].tone}>
                        {fundClassMeta[row.donasi.klasifikasi].label}
                      </Badge>
                      <Badge tone={donationStatusMeta[row.donasi.status].tone}>
                        {donationStatusMeta[row.donasi.status].label}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-neutral-600">
                      {row.donasi.id.toUpperCase()} ·{" "}
                      {formatTanggal(row.donasi.tanggal)} · {row.donasi.metode}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-heading text-lg font-semibold tabular-nums text-primary-900">
                      {formatRupiah(row.donasi.nominal)}
                    </p>
                    <p className="text-xs text-neutral-600">
                      terealisasi {formatRupiah(row.totalRealisasi)}
                    </p>
                  </div>
                </div>

                {row.alokasi.length === 0 ? (
                  <div className="mt-4 rounded-xl bg-neutral-50 px-4 py-3 text-sm text-neutral-600">
                    Donasi ini belum dialokasikan ke proyek.
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    {row.alokasi.map((alokasi) => {
                      const realisasiAlokasi = row.realisasi.filter(
                        (real) => real.alokasiId === alokasi.id,
                      );
                      return (
                        <div
                          key={alokasi.id}
                          className="rounded-2xl border border-neutral-100"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 px-4 py-3">
                            <div>
                              <p className="text-sm font-medium text-primary-900">
                                {alokasi.proyekJudul}
                              </p>
                              <p className="text-xs text-neutral-600">
                                Alokasi {formatTanggal(alokasi.tanggal)} ·{" "}
                                {alokasi.status}
                              </p>
                            </div>
                            <p className="text-sm font-semibold tabular-nums text-primary-900">
                              {formatRupiah(alokasi.nominal)}
                            </p>
                          </div>
                          {realisasiAlokasi.length === 0 ? (
                            <p className="px-4 py-3 text-xs text-neutral-600">
                              Belum ada realisasi dari alokasi ini.
                            </p>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="w-full min-w-[560px] text-sm">
                                <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-600">
                                  <tr>
                                    <th className="px-4 py-2">Item RAB</th>
                                    <th className="px-4 py-2">Realisasi</th>
                                    <th className="px-4 py-2">Tanggal</th>
                                    <th className="px-4 py-2 text-right">
                                      Nominal
                                    </th>
                                    <th className="px-4 py-2">Status</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {realisasiAlokasi.map((real, index) => (
                                    <tr
                                      key={`${alokasi.id}-${index}`}
                                      className="border-t border-neutral-100"
                                    >
                                      <td className="px-4 py-2">{real.rab}</td>
                                      <td className="px-4 py-2">
                                        {real.uraian}
                                      </td>
                                      <td className="px-4 py-2 whitespace-nowrap">
                                        {formatTanggal(real.tanggal)}
                                      </td>
                                      <td className="px-4 py-2 text-right tabular-nums">
                                        {formatRupiah(real.nominal)}
                                      </td>
                                      <td className="px-4 py-2">
                                        <Badge
                                          tone={
                                            realizationStatusMeta[real.status]
                                              .tone
                                          }
                                          size="sm"
                                        >
                                          {
                                            realizationStatusMeta[real.status]
                                              .label
                                          }
                                        </Badge>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
