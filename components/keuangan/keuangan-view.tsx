"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Plus, Search } from "lucide-react";
import { AlokasiModal } from "@/components/keuangan/alokasi-modal";
import { useRole } from "@/components/layout/role-context";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { currentActor } from "@/lib/actor";
import { downloadCsv } from "@/lib/csv";
import { formatRupiah, formatTanggal } from "@/lib/format";
import {
  buildBukuDana,
  fundClasses,
  ringkasanDana,
} from "@/lib/keuangan";
import { can } from "@/lib/permissions";
import {
  approvalStatusMeta,
  fundClassMeta,
  realizationStatusMeta,
} from "@/lib/status";
import {
  createAlokasiItem,
  listAlokasiItem,
} from "@/mocks/alokasi-item-store";
import {
  createAlokasi,
  listAlokasi,
  setStatusAlokasi,
} from "@/mocks/alokasi-store";
import { listAnggaran } from "@/mocks/anggaran";
import { createApproval, listApproval } from "@/mocks/approval-store";
import { logAudit } from "@/mocks/audit-store";
import { listDonasi } from "@/mocks/donasi-store";
import { listDonatur } from "@/mocks/donatur-store";
import { listProyek } from "@/mocks/proyek-store";
import { listRealisasi, setStatusRealisasi } from "@/mocks/realisasi-store";
import type { FundClass } from "@/types/domain";

export function KeuanganView() {
  const { role } = useRole();
  const { toast } = useToast();
  const actor = currentActor(role);
  const [refreshKey, setRefreshKey] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [filterClass, setFilterClass] = useState<"semua" | FundClass>("semua");
  const [filterTipe, setFilterTipe] = useState<
    "semua" | "penerimaan" | "realisasi"
  >("semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [alokasiError, setAlokasiError] = useState("");

  const refresh = () => setRefreshKey((key) => key + 1);

  void refreshKey;
  const ledger = buildBukuDana();
  const summary = ringkasanDana();
  const alokasi = listAlokasi();
  const realisasi = listRealisasi();
  const proyek = listProyek();
  const approvals = listApproval();
  const donations = listDonasi();
  const donaturMap = new Map(listDonatur().map((item) => [item.id, item]));
  const allowed = can.readFinance(role);

  if (!allowed) {
    return (
      <Alert tone="warning" title="Menu Catatan Keuangan dibatasi">
        Catatan Keuangan tersedia untuk Administrator dan Pengurus. Tim
        Pelaksana dapat mencatat realisasi langsung dari tab Anggaran proyek.
      </Alert>
    );
  }

  const needle = searchQuery.trim().toLowerCase();
  const filteredLedger = ledger.filter((entry) => {
    const matchClass =
      filterClass === "semua" || entry.klasifikasi === filterClass;
    const matchTipe = filterTipe === "semua" || entry.tipe === filterTipe;
    const proyekJudul =
      proyek.find((item) => item.id === entry.proyekId)?.judul ?? "";
    const matchSearch =
      !needle ||
      entry.keterangan.toLowerCase().includes(needle) ||
      entry.buktiNo.toLowerCase().includes(needle) ||
      proyekJudul.toLowerCase().includes(needle);
    return matchClass && matchTipe && matchSearch;
  });

  const realisasiMenunggu = realisasi.filter(
    (item) => item.status === "diusulkan",
  );
  const totalMasuk = fundClasses.reduce(
    (sum, item) => sum + summary[item].masuk,
    0,
  );
  const totalKeluar = fundClasses.reduce(
    (sum, item) => sum + summary[item].keluar,
    0,
  );

  const proyekOptions = proyek.filter((item) =>
    [
      "diajukan",
      "dalam_verifikasi",
      "disetujui",
      "ditugaskan",
      "berjalan",
      "laporan_diajukan",
    ].includes(item.status),
  );

  const exportHistory = () => {
    downloadCsv(
      "catatan-keuangan-historis",
      [
        "Tanggal",
        "Jenis",
        "Klasifikasi",
        "Keterangan",
        "Proyek",
        "Nominal",
        "Ref Bukti",
      ],
      filteredLedger.map((entry) => [
        entry.tanggal,
        entry.tipe === "penerimaan" ? "Dana Masuk" : "Realisasi",
        fundClassMeta[entry.klasifikasi].label,
        entry.keterangan,
        proyek.find((item) => item.id === entry.proyekId)?.judul ?? "",
        entry.nominal,
        entry.buktiNo,
      ]),
    );
  };

  const historiTab = (
    <div className="space-y-4">
      <Alert tone="info" title="Catatan historis ringkas & krusial">
        Menyimpan data keuangan inti (tanggal, klasifikasi, proyek/sumber,
        nominal, dan referensi bukti) secara permanen di database tanpa beban
        modul akuntansi/rekonsiliasi bank yang kompleks.
      </Alert>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex w-full flex-wrap items-end gap-2 sm:w-auto">
          <div className="relative w-full sm:w-60">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-600"
              aria-hidden
            />
            <Input
              aria-label="Cari catatan keuangan"
              placeholder="Cari keterangan, proyek, bukti..."
              className="pl-9"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>
          <div className="w-40">
            <Select
              aria-label="Filter jenis transaksi"
              value={filterTipe}
              onChange={(event) =>
                setFilterTipe(
                  event.target.value as "semua" | "penerimaan" | "realisasi",
                )
              }
            >
              <option value="semua">Semua jenis</option>
              <option value="penerimaan">Dana masuk</option>
              <option value="realisasi">Dana keluar</option>
            </Select>
          </div>
          <div className="w-44">
            <Select
              aria-label="Filter klasifikasi"
              value={filterClass}
              onChange={(event) =>
                setFilterClass(event.target.value as "semua" | FundClass)
              }
            >
              <option value="semua">Semua klasifikasi</option>
              {fundClasses.map((item) => (
                <option key={item} value={item}>
                  {fundClassMeta[item].label}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={exportHistory}>
          <Download className="size-4" aria-hidden />
          Ekspor CSV
        </Button>
      </div>

      {filteredLedger.length === 0 ? (
        <EmptyState
          title="Belum ada catatan keuangan"
          description="Ubah filter pencarian atau klasifikasi."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-neutral-100">
          <table className="w-full min-w-[740px] text-sm">
            <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-600">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Jenis</th>
                <th className="px-4 py-3">Keterangan &amp; Proyek</th>
                <th className="px-4 py-3">Klasifikasi</th>
                <th className="px-4 py-3">Ref Bukti</th>
                <th className="px-4 py-3 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody>
              {filteredLedger.map((entry) => (
                <tr key={entry.id} className="border-t border-neutral-100">
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatTanggal(entry.tanggal)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      tone={entry.tipe === "penerimaan" ? "success" : "info"}
                      size="sm"
                    >
                      {entry.tipe === "penerimaan" ? "Masuk" : "Keluar"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-primary-900">
                      {entry.keterangan}
                    </p>
                    {entry.proyekId ? (
                      <p className="text-xs text-neutral-600">
                        {
                          proyek.find((item) => item.id === entry.proyekId)
                            ?.judul
                        }
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      tone={fundClassMeta[entry.klasifikasi].tone}
                      size="sm"
                    >
                      {fundClassMeta[entry.klasifikasi].label}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs tabular-nums text-neutral-600">
                    {entry.buktiNo}
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-semibold tabular-nums whitespace-nowrap ${
                      entry.tipe === "penerimaan"
                        ? "text-success"
                        : "text-primary-900"
                    }`}
                  >
                    {entry.tipe === "penerimaan" ? "+" : "-"}
                    {formatRupiah(entry.nominal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const alokasiTab = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-neutral-600">
          Menghubungkan donasi terverifikasi ke proyek/RAB. Dana terikat dapat
          dialokasikan sebagian (mis. 30%) agar sisa saldo dapat dipakai proyek
          lain.
        </p>
        {can.manageFinance(role) ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="size-4" aria-hidden />
            Ajukan alokasi
          </Button>
        ) : null}
      </div>
      {alokasi.length === 0 ? (
        <EmptyState title="Belum ada alokasi" />
      ) : (
        <ul className="space-y-2">
          {alokasi.map((item) => {
            const donasi = donations.find((row) => row.id === item.donasiId);
            const target = proyek.find((row) => row.id === item.proyekId);
            const approval = approvals.find(
              (row) => row.tipe === "alokasi" && row.objekId === item.id,
            );
            const meta = approval
              ? approvalStatusMeta[approval.status]
              : { label: item.status, tone: "neutral" as const };
            const rabItems = listAlokasiItem()
              .filter((row) => row.alokasiId === item.id)
              .map(
                (row) =>
                  listAnggaran().find(
                    (anggaran) => anggaran.id === row.anggaranItemId,
                  )?.uraian,
              )
              .filter(Boolean);
            return (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-100 p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-primary-900">
                      {donasi?.id.toUpperCase() ?? item.donasiId} →{" "}
                      {target?.judul ?? item.proyekId}
                    </p>
                    <Badge tone={meta.tone} size="sm">
                      {meta.label}
                    </Badge>
                    {donasi ? (
                      <Badge
                        tone={fundClassMeta[donasi.klasifikasi].tone}
                        size="sm"
                      >
                        {fundClassMeta[donasi.klasifikasi].label}
                      </Badge>
                    ) : null}
                    {item.persenDariDonasi ? (
                      <Badge tone="neutral" size="sm">
                        {item.persenDariDonasi}% dari donasi
                      </Badge>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-neutral-600">
                    {formatTanggal(item.tanggal)} · diajukan {item.dibuatOleh}
                  </p>
                  <p className="mt-1 text-xs text-neutral-600">
                    RAB:{" "}
                    {rabItems.length > 0
                      ? rabItems.join(", ")
                      : "alokasi tingkat proyek"}
                  </p>
                  {item.catatan ? (
                    <p className="mt-1 text-xs text-neutral-800">
                      {item.catatan}
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center gap-3">
                  <p className="font-semibold tabular-nums text-primary-900">
                    {formatRupiah(item.nominal)}
                  </p>
                  {item.status === "diusulkan" && can.approve(role) ? (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          setStatusAlokasi(item.id, "disetujui");
                          logAudit({
                            aktor: actor.nama,
                            role,
                            aksi: "Menyetujui alokasi",
                            entitas: "Alokasi",
                            entitasId: item.id,
                            detail: `${donasi?.id.toUpperCase()} ke ${target?.judul}.`,
                          });
                          refresh();
                          toast("Alokasi disetujui.", "success");
                        }}
                      >
                        Setujui
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          setStatusAlokasi(item.id, "ditolak");
                          refresh();
                          toast("Alokasi ditolak.", "info");
                        }}
                      >
                        Tolak
                      </Button>
                    </div>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );

  const realisasiTab = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-neutral-600">
          {realisasiMenunggu.length} realisasi menunggu verifikasi. Persetujuan
          akhir dilakukan Pengurus.
        </p>
        <Link
          href="/persetujuan"
          className="text-sm font-medium text-primary-500 hover:text-primary-700"
        >
          Buka antrean persetujuan →
        </Link>
      </div>
      {realisasi.length === 0 ? (
        <EmptyState title="Belum ada realisasi" />
      ) : (
        <ul className="space-y-2">
          {realisasi.map((item) => {
            const meta = realizationStatusMeta[item.status];
            const target = proyek.find((row) => row.id === item.proyekId);
            const rab = item.anggaranItemId
              ? listAnggaran().find((row) => row.id === item.anggaranItemId)
              : undefined;
            const bisaVerifikasi =
              can.verifyRealisasi(role) && item.status === "diusulkan";
            return (
              <li
                key={item.id}
                className="rounded-2xl border border-neutral-100 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-primary-900">
                        {item.uraian}
                      </p>
                      <Badge tone={meta.tone} size="sm">
                        {meta.label}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-neutral-600">
                      {target?.judul}
                      {rab ? ` · RAB: ${rab.uraian}` : ""} ·{" "}
                      {formatTanggal(item.tanggal)} · pencatat {item.pencatat}
                      {item.verifikator
                        ? ` · verifikator ${item.verifikator}`
                        : ""}
                    </p>
                    <p className="mt-1 text-xs text-neutral-600">
                      Bukti: {item.buktiNama}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold tabular-nums text-primary-900">
                      {formatRupiah(item.nominal)}
                    </p>
                    {bisaVerifikasi ? (
                      <div className="mt-2 flex justify-end gap-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            setStatusRealisasi(
                              item.id,
                              "diverifikasi",
                              actor.nama,
                              "Bukti dan penerima sesuai.",
                            );
                            logAudit({
                              aktor: actor.nama,
                              role,
                              aksi: "Memverifikasi realisasi",
                              entitas: "Realisasi",
                              entitasId: item.id,
                              detail: item.uraian,
                            });
                            refresh();
                            toast("Realisasi diverifikasi.", "success");
                          }}
                        >
                          Verifikasi
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setStatusRealisasi(
                              item.id,
                              "perlu_perbaikan",
                              actor.nama,
                              "Lengkapi bukti pendukung.",
                            );
                            refresh();
                            toast(
                              "Realisasi dikembalikan untuk perbaikan.",
                              "info",
                            );
                          }}
                        >
                          Minta perbaikan
                        </Button>
                      </div>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-primary-700 bg-primary-700 p-5 text-neutral-0">
          <p className="text-xs uppercase tracking-wide text-sky-100">
            Total dana masuk
          </p>
          <p className="mt-2 font-heading text-2xl font-semibold tabular-nums">
            {formatRupiah(totalMasuk)}
          </p>
          <p className="mt-1 text-xs text-sky-100">Tercatat &amp; terverifikasi</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Total terealisasi
          </p>
          <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-primary-900">
            {formatRupiah(totalKeluar)}
          </p>
          <p className="mt-1 text-xs text-neutral-600">
            {realisasiMenunggu.length} menunggu verifikasi
          </p>
        </Card>
        {(["terikat", "tidak_terikat"] as FundClass[]).map((item) => (
          <Card key={item} className="p-5">
            <p className="text-xs uppercase tracking-wide text-neutral-600">
              Saldo {fundClassMeta[item].label}
            </p>
            <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-primary-900">
              {formatRupiah(summary[item].saldo)}
            </p>
            <p className="mt-1 text-xs text-neutral-600">
              Masuk {formatRupiah(summary[item].masuk)}
            </p>
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <Tabs
          defaultKey="histori"
          items={[
            {
              key: "histori",
              label: `Catatan Historis (${ledger.length})`,
              content: historiTab,
            },
            {
              key: "alokasi",
              label: `Alokasi Dana (${alokasi.filter((item) => item.status === "diusulkan").length})`,
              content: alokasiTab,
            },
            {
              key: "realisasi",
              label: `Verifikasi Realisasi (${realisasiMenunggu.length})`,
              content: realisasiTab,
            },
          ]}
        />
      </Card>

      <AlokasiModal
        key={`alokasi-${modalOpen ? "open" : "closed"}`}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        donations={donations.map((item) => ({
          ...item,
          donaturNama: donaturMap.get(item.donaturId)?.anonim
            ? "Hamba Allah"
            : (donaturMap.get(item.donaturId)?.nama ?? "-"),
        }))}
        proyekOptions={proyekOptions}
        error={alokasiError}
        onSave={({ anggaranItemId, ...input }) => {
          const created = createAlokasi({ ...input, dibuatOleh: actor.nama });
          const anggaranItem = anggaranItemId
            ? listAnggaran().find((item) => item.id === anggaranItemId)
            : undefined;
          if (anggaranItemId) {
            createAlokasiItem({
              alokasiId: created.id,
              anggaranItemId,
              nominal: input.nominal,
            });
          }
          createApproval({
            tipe: "alokasi",
            objekId: created.id,
            judul: `Alokasi ${input.donasiId.toUpperCase()}`,
            ringkasan: `Alokasi Rp${input.nominal.toLocaleString("id-ID")}${
              input.persenDariDonasi
                ? ` (${input.persenDariDonasi}% dari donasi)`
                : ""
            } ke proyek${anggaranItem ? ` untuk RAB ${anggaranItem.uraian}` : ""}.`,
            pemohon: actor.nama,
          });
          logAudit({
            aktor: actor.nama,
            role,
            aksi: "Mengajukan alokasi",
            entitas: "Alokasi",
            entitasId: created.id,
            detail: `Donasi ${input.donasiId} (${input.persenDariDonasi ?? "-"}%) ke ${input.proyekId}${
              anggaranItem ? ` untuk RAB ${anggaranItem.uraian}` : ""
            }.`,
          });
          setAlokasiError("");
          setModalOpen(false);
          refresh();
          toast("Alokasi diajukan ke Pengurus.", "success");
        }}
      />
    </div>
  );
}
