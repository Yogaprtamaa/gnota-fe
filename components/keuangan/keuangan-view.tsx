"use client";

import { useState } from "react";
import { Download, Link2, Lock, Plus, Unlock } from "lucide-react";
import { useRole } from "@/components/layout/role-context";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { currentActor } from "@/lib/actor";
import { downloadCsv } from "@/lib/csv";
import { formatRupiah, formatTanggal } from "@/lib/format";
import {
  buildBukuDana,
  fundClasses,
  donasiSisa,
  ringkasanDana,
  sisaAnggaranItem,
  totalKomitmenAnggaran,
} from "@/lib/keuangan";
import { can } from "@/lib/permissions";
import {
  approvalStatusMeta,
  fundClassMeta,
  realizationStatusMeta,
} from "@/lib/status";
import { createAlokasiItem, listAlokasiItem } from "@/mocks/alokasi-item-store";
import {
  createAlokasi,
  listAlokasi,
  setStatusAlokasi,
} from "@/mocks/alokasi-store";
import { listAnggaran, totalAnggaran } from "@/mocks/anggaran";
import { createApproval, listApproval } from "@/mocks/approval-store";
import { logAudit } from "@/mocks/audit-store";
import { listDonasi } from "@/mocks/donasi-store";
import {
  cocokkanBank,
  listBank,
  listPeriode,
  setStatusPeriode,
  tandaiSelisih,
} from "@/mocks/periode-bank-store";
import { listProyek } from "@/mocks/proyek-store";
import { listRealisasi, setStatusRealisasi } from "@/mocks/realisasi-store";
import type { FundClass } from "@/types/domain";

export function KeuanganView() {
  const { role } = useRole();
  const { toast } = useToast();
  const actor = currentActor(role);
  const [refreshKey, setRefreshKey] = useState(0);
  const [modal, setModal] = useState<"alokasi" | "bank" | null>(null);
  const [bankId, setBankId] = useState<string | null>(null);
  const [filterClass, setFilterClass] = useState<"semua" | FundClass>("semua");
  const [filterPeriod, setFilterPeriod] = useState("semua");
  const [alokasiError, setAlokasiError] = useState("");

  const refresh = () => setRefreshKey((key) => key + 1);

  void refreshKey;
  const ledger = buildBukuDana();
  const summary = ringkasanDana();
  const alokasi = listAlokasi();
  const realisasi = listRealisasi();
  const bank = listBank();
  const periode = listPeriode();
  const proyek = listProyek();
  const approvals = listApproval();
  const donations = listDonasi();
  const allowed = can.readFinance(role);
  const readOnly = can.readOnly(role);

  if (!allowed) {
    return (
      <Alert tone="warning" title="Menu Keuangan dibatasi">
        Sesuai pemisahan tugas, menu Keuangan hanya untuk Keuangan, Pengurus,
        dan Auditor. Administrator mengelola data dasar tanpa akses buku dana.
      </Alert>
    );
  }

  const filteredLedger = ledger.filter((entry) => {
    const matchClass =
      filterClass === "semua" || entry.klasifikasi === filterClass;
    const matchPeriod =
      filterPeriod === "semua" || entry.periodeId === filterPeriod;
    return matchClass && matchPeriod;
  });

  const bankBelum = bank.filter((item) => item.status !== "cocok");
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
    ["disetujui", "ditugaskan", "berjalan", "laporan_diajukan"].includes(
      item.status,
    ),
  );

  const exportLedger = () => {
    downloadCsv(
      "buku-dana",
      [
        "Tanggal",
        "Tipe",
        "Klasifikasi",
        "Keterangan",
        "Proyek",
        "Nominal",
        "Bukti",
        "Periode",
      ],
      ledger.map((entry) => [
        entry.tanggal,
        entry.tipe,
        fundClassMeta[entry.klasifikasi].label,
        entry.keterangan,
        proyek.find((item) => item.id === entry.proyekId)?.judul ?? "",
        entry.nominal,
        entry.buktiNo,
        entry.periodeId,
      ]),
    );
  };

  const closePeriod = (id: string) => {
    const unmatched = bank.filter((item) => item.status !== "cocok").length;
    const pending = realisasi.filter(
      (item) => item.status === "diusulkan",
    ).length;
    if (unmatched > 0 || pending > 0) {
      toast(
        `Tidak dapat menutup periode: ${unmatched} baris bank belum cocok, ${pending} realisasi menunggu verifikasi.`,
        "warning",
      );
      return;
    }
    setStatusPeriode(id, "tertutup");
    logAudit({
      aktor: actor.nama,
      role,
      aksi: "Menutup periode fiskal",
      entitas: "Periode",
      entitasId: id,
      detail: "Semua rekonsiliasi dan realisasi selesai.",
    });
    refresh();
    toast("Periode ditutup dan data terkunci.", "success");
  };

  const bukuDanaTab = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <div className="w-44">
            <Select
              label="Klasifikasi"
              value={filterClass}
              onChange={(event) =>
                setFilterClass(event.target.value as "semua" | FundClass)
              }
            >
              <option value="semua">Semua</option>
              {fundClasses.map((item) => (
                <option key={item} value={item}>
                  {fundClassMeta[item].label}
                </option>
              ))}
            </Select>
          </div>
          <div className="w-44">
            <Select
              label="Periode"
              value={filterPeriod}
              onChange={(event) => setFilterPeriod(event.target.value)}
            >
              <option value="semua">Semua periode</option>
              {periode.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={exportLedger}>
          <Download className="size-4" aria-hidden />
          Ekspor buku dana
        </Button>
      </div>

      {filteredLedger.length === 0 ? (
        <EmptyState
          title="Belum ada mutasi"
          description="Ubah filter periode atau klasifikasi."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-neutral-100">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-600">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Keterangan</th>
                <th className="px-4 py-3">Klasifikasi</th>
                <th className="px-4 py-3">Bukti</th>
                <th className="px-4 py-3 text-right">Masuk</th>
                <th className="px-4 py-3 text-right">Keluar</th>
                <th className="px-4 py-3">Periode</th>
              </tr>
            </thead>
            <tbody>
              {filteredLedger.map((entry) => (
                <tr key={entry.id} className="border-t border-neutral-100">
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatTanggal(entry.tanggal)}
                  </td>
                  <td className="px-4 py-3">
                    <p>{entry.keterangan}</p>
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
                    <Badge tone={fundClassMeta[entry.klasifikasi].tone}>
                      {fundClassMeta[entry.klasifikasi].label}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-600">
                    {entry.buktiNo}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-success">
                    {entry.tipe === "penerimaan"
                      ? formatRupiah(entry.nominal)
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-primary-900">
                    {entry.tipe === "realisasi"
                      ? formatRupiah(entry.nominal)
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-600">
                    {entry.periodeId}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-neutral-600">
        Buku dana append-only. Koreksi dilakukan lewat entri koreksi baru, bukan
        menghapus riwayat.
      </p>
    </div>
  );

  const alokasiTab = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-neutral-600">
          Alokasi menghubungkan donasi terverifikasi ke proyek. Pengajuan
          disetujui Pengurus.
        </p>
        {can.manageFinance(role) ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setModal("alokasi")}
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
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-neutral-600">
                    {formatTanggal(item.tanggal)} · diajukan {item.dibuatOleh}
                  </p>
                  <p className="mt-1 text-xs text-neutral-600">
                    RAB:{" "}
                    {rabItems.length > 0
                      ? rabItems.join(", ")
                      : "belum ditautkan"}
                  </p>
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
          {realisasiMenunggu.length} realisasi menunggu verifikasi Keuangan.
          Persetujuan akhir dilakukan Pengurus.
        </p>
        <a href="/persetujuan" className="text-sm font-medium text-primary-500">
          Buka antrean persetujuan →
        </a>
      </div>
      {realisasi.length === 0 ? (
        <EmptyState title="Belum ada realisasi" />
      ) : (
        <ul className="space-y-2">
          {realisasi.map((item) => {
            const meta = realizationStatusMeta[item.status];
            const target = proyek.find((row) => row.id === item.proyekId);
            const bisaVerifikasi =
              can.verifyRealisasi(role) &&
              item.status === "diusulkan" &&
              item.pencatat !== actor.nama;
            const makerSama =
              can.verifyRealisasi(role) &&
              item.status === "diusulkan" &&
              item.pencatat === actor.nama;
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
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-neutral-600">
                      {target?.judul} · {formatTanggal(item.tanggal)} · pencatat{" "}
                      {item.pencatat}
                      {item.verifikator
                        ? ` · verifikator ${item.verifikator}`
                        : ""}
                    </p>
                    <p className="mt-1 text-xs text-neutral-600">
                      Bukti {item.buktiNama}
                    </p>
                    {makerSama ? (
                      <p className="mt-2 text-xs text-warning">
                        Anda pencatat realisasi ini. Verifikasi harus dilakukan
                        pengguna Keuangan lain (maker-checker).
                      </p>
                    ) : null}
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

  const rekonsiliasiTab = (
    <div className="space-y-3">
      {bankBelum.length > 0 ? (
        <Alert
          tone="warning"
          title={`${bankBelum.length} baris bank belum cocok`}
        >
          Cocokkan mutasi bank dengan donasi tercatat sebelum menutup periode.
        </Alert>
      ) : (
        <Alert tone="success" title="Semua baris bank cocok">
          Rekonsiliasi selesai untuk data demo.
        </Alert>
      )}
      <div className="overflow-x-auto rounded-2xl border border-neutral-100">
        <table className="w-full min-w-[680px] text-sm">
          <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-600">
            <tr>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">Keterangan bank</th>
              <th className="px-4 py-3 text-right">Nominal</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {bank.map((item) => (
              <tr key={item.id} className="border-t border-neutral-100">
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatTanggal(item.tanggal)}
                </td>
                <td className="px-4 py-3">{item.keterangan}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {formatRupiah(item.nominal)}
                </td>
                <td className="px-4 py-3">
                  <Badge
                    tone={
                      item.status === "cocok"
                        ? "success"
                        : item.status === "selisih"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {item.status === "cocok"
                      ? "Cocok"
                      : item.status === "selisih"
                        ? "Selisih"
                        : "Belum cocok"}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  {item.status !== "cocok" && can.reconcile(role) ? (
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setBankId(item.id);
                          setModal("bank");
                        }}
                      >
                        <Link2 className="size-3.5" aria-hidden />
                        Cocokkan
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          tandaiSelisih(item.id);
                          refresh();
                          toast("Baris ditandai selisih.", "info");
                        }}
                      >
                        Selisih
                      </Button>
                    </div>
                  ) : (
                    <p className="text-right text-xs text-neutral-600">
                      {item.donasiId
                        ? donations
                            .find((row) => row.id === item.donasiId)
                            ?.id.toUpperCase()
                        : "—"}
                    </p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const periodeTab = (
    <div className="space-y-3">
      {periode.map((item) => (
        <div
          key={item.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-100 p-4"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-medium text-primary-900">{item.label}</p>
              <Badge tone={item.status === "terbuka" ? "success" : "neutral"}>
                {item.status === "terbuka" ? "Terbuka" : "Tertutup"}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-neutral-600">
              {formatTanggal(item.mulai)} – {formatTanggal(item.selesai)}
            </p>
          </div>
          {can.closePeriod(role) ? (
            item.status === "terbuka" ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => closePeriod(item.id)}
              >
                <Lock className="size-4" aria-hidden />
                Tutup periode
              </Button>
            ) : (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setStatusPeriode(item.id, "terbuka");
                  logAudit({
                    aktor: actor.nama,
                    role,
                    aksi: "Membuka kembali periode",
                    entitas: "Periode",
                    entitasId: item.id,
                    detail: "Periode dibuka kembali oleh Keuangan.",
                  });
                  refresh();
                  toast("Periode dibuka kembali.", "info");
                }}
              >
                <Unlock className="size-4" aria-hidden />
                Buka kembali
              </Button>
            )
          ) : null}
        </div>
      ))}
      <p className="text-xs text-neutral-600">
        Penutupan periode memerlukan seluruh mutasi bank cocok dan realisasi
        terverifikasi.
      </p>
    </div>
  );

  return (
    <div className="space-y-5">
      {readOnly ? (
        <Alert tone="info" title="Mode Auditor">
          Anda dapat melihat dan mengekspor data tanpa mengubahnya. Data
          penerima manfaat disamarkan.
        </Alert>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-primary-700 bg-primary-700 p-5 text-neutral-0">
          <p className="text-xs uppercase tracking-wide text-sky-100">
            Total penerimaan
          </p>
          <p className="mt-2 font-heading text-2xl font-semibold tabular-nums">
            {formatRupiah(totalMasuk)}
          </p>
          <p className="mt-1 text-xs text-sky-100">Semua klasifikasi dana</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Total realisasi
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
          defaultKey="buku"
          items={[
            { key: "buku", label: "Buku Dana", content: bukuDanaTab },
            {
              key: "alokasi",
              label: `Alokasi (${alokasi.filter((item) => item.status === "diusulkan").length})`,
              content: alokasiTab,
            },
            {
              key: "realisasi",
              label: `Realisasi (${realisasiMenunggu.length})`,
              content: realisasiTab,
            },
            {
              key: "bank",
              label: `Rekonsiliasi (${bankBelum.length})`,
              content: rekonsiliasiTab,
            },
            { key: "periode", label: "Periode", content: periodeTab },
          ]}
        />
      </Card>

      <AlokasiModal
        key={`alokasi-${modal ?? "closed"}`}
        open={modal === "alokasi"}
        onClose={() => setModal(null)}
        donations={donations}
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
            ringkasan: `Alokasi Rp${input.nominal.toLocaleString("id-ID")} ke proyek${
              anggaranItem ? ` untuk RAB ${anggaranItem.uraian}` : ""
            }.`,
            pemohon: actor.nama,
          });
          logAudit({
            aktor: actor.nama,
            role,
            aksi: "Mengajukan alokasi",
            entitas: "Alokasi",
            entitasId: created.id,
            detail: `Donasi ${input.donasiId} ke ${input.proyekId}${
              anggaranItem ? ` untuk RAB ${anggaranItem.uraian}` : ""
            }.`,
          });
          setAlokasiError("");
          setModal(null);
          refresh();
          toast("Alokasi diajukan ke Pengurus.", "success");
        }}
      />

      <BankModal
        key={`bank-${bankId ?? "closed"}`}
        open={modal === "bank" && Boolean(bankId)}
        onClose={() => {
          setModal(null);
          setBankId(null);
        }}
        bank={bank.find((item) => item.id === bankId)}
        donations={donations}
        onSave={(donasiId) => {
          if (!bankId) return;
          cocokkanBank(bankId, donasiId);
          logAudit({
            aktor: actor.nama,
            role,
            aksi: "Mencocokkan mutasi bank",
            entitas: "Baris bank",
            entitasId: bankId,
            detail: `Dicocokkan dengan donasi ${donasiId}.`,
          });
          setModal(null);
          setBankId(null);
          refresh();
          toast("Mutasi bank dicocokkan.", "success");
        }}
      />
    </div>
  );
}

function AlokasiModal({
  open,
  onClose,
  onSave,
  donations,
  proyekOptions,
  error,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (input: {
    donasiId: string;
    proyekId: string;
    nominal: number;
    anggaranItemId: string;
  }) => void;
  donations: {
    id: string;
    nominal: number;
    status: string;
    klasifikasi: FundClass;
  }[];
  proyekOptions: { id: string; judul: string }[];
  error?: string;
}) {
  const available = donations.filter(
    (item) =>
      item.status !== "tercatat" &&
      item.status !== "dikembalikan" &&
      item.klasifikasi !== "dana_abadi" &&
      donasiSisa(item.id) > 0,
  );
  const [donasiId, setDonasiId] = useState(available[0]?.id ?? "");
  const [proyekId, setProyekId] = useState(proyekOptions[0]?.id ?? "");
  const anggaranItems = listAnggaran(proyekId);
  const [anggaranItemId, setAnggaranItemId] = useState(
    anggaranItems[0]?.id ?? "",
  );
  const [nominal, setNominal] = useState("");
  const [localError, setLocalError] = useState("");
  const sisa = donasiId ? donasiSisa(donasiId) : 0;
  const sisaRab = anggaranItemId ? sisaAnggaranItem(anggaranItemId) : 0;
  const selectedRab = anggaranItems.find((item) => item.id === anggaranItemId);
  const danaSiapAlokasi = available.reduce(
    (sum, item) => sum + donasiSisa(item.id),
    0,
  );
  const totalRabProyek = totalAnggaran(proyekId);
  const komitmenRab = anggaranItems.reduce(
    (sum, item) => sum + totalKomitmenAnggaran(item.id),
    0,
  );
  const gapRab = Math.max(totalRabProyek - komitmenRab, 0);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ajukan alokasi dana"
      description="Hanya donasi terverifikasi dengan saldo tersisa yang dapat dialokasikan."
    >
      <div className="space-y-3">
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl bg-neutral-50 p-3">
            <p className="text-xs text-neutral-600">Dana siap alokasi</p>
            <p className="mt-1 text-sm font-semibold tabular-nums text-primary-900">
              {formatRupiah(danaSiapAlokasi)}
            </p>
          </div>
          <div className="rounded-xl bg-neutral-50 p-3">
            <p className="text-xs text-neutral-600">Total RAB proyek</p>
            <p className="mt-1 text-sm font-semibold tabular-nums text-primary-900">
              {formatRupiah(totalRabProyek)}
            </p>
          </div>
          <div
            className={
              gapRab > 0
                ? "rounded-xl bg-warning/5 p-3"
                : "rounded-xl bg-success/5 p-3"
            }
          >
            <p className="text-xs text-neutral-600">Gap pendanaan</p>
            <p className="mt-1 text-sm font-semibold tabular-nums text-primary-900">
              {gapRab > 0 ? formatRupiah(gapRab) : "Tertutup"}
            </p>
          </div>
        </div>
        <Select
          label="Donasi"
          value={donasiId}
          onChange={(event) => {
            setDonasiId(event.target.value);
            setNominal("");
          }}
        >
          {available.length === 0 ? (
            <option value="">Tidak ada donasi tersedia</option>
          ) : null}
          {available.map((item) => (
            <option key={item.id} value={item.id}>
              {item.id.toUpperCase()} · sisa {formatRupiah(donasiSisa(item.id))}
            </option>
          ))}
        </Select>
        <Select
          label="Proyek"
          value={proyekId}
          onChange={(event) => {
            const nextProyekId = event.target.value;
            setProyekId(nextProyekId);
            setAnggaranItemId(listAnggaran(nextProyekId)[0]?.id ?? "");
            setNominal("");
          }}
        >
          {proyekOptions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.judul}
            </option>
          ))}
        </Select>
        {anggaranItems.length > 0 ? (
          <div className="space-y-1.5">
            <Select
              label="Item RAB"
              value={anggaranItemId}
              onChange={(event) => {
                setAnggaranItemId(event.target.value);
                setNominal("");
              }}
            >
              {anggaranItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.kategori} — {item.uraian} · sisa{" "}
                  {formatRupiah(sisaAnggaranItem(item.id))}
                </option>
              ))}
            </Select>
            <p className="text-xs text-neutral-600">
              Alokasi akan dicatat sebagai sumber dana untuk item RAB ini.
            </p>
          </div>
        ) : (
          <Alert tone="info" title="Proyek belum memiliki RAB">
            Alokasi tetap dapat diajukan, tetapi belum bisa ditautkan ke item
            RAB.
          </Alert>
        )}
        <Input
          label="Nominal (Rp)"
          type="number"
          min={0}
          value={nominal}
          onChange={(event) => setNominal(event.target.value)}
          helperText={
            selectedRab
              ? `Sisa donasi: ${formatRupiah(sisa)} · sisa RAB ${selectedRab.uraian}: ${formatRupiah(sisaRab)}`
              : `Sisa donasi: ${formatRupiah(sisa)}`
          }
          error={error || localError}
        />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button
            onClick={() => {
              const value = Number(nominal);
              if (!donasiId || !proyekId || value <= 0) {
                setLocalError("Pilih donasi, proyek, dan nominal valid.");
                return;
              }
              if (value > sisa) {
                setLocalError("Nominal melebihi sisa donasi.");
                return;
              }
              if (anggaranItems.length > 0 && !anggaranItemId) {
                setLocalError("Pilih item RAB tujuan alokasi.");
                return;
              }
              if (anggaranItemId && value > sisaRab) {
                setLocalError("Nominal melebihi sisa item RAB.");
                return;
              }
              onSave({
                donasiId,
                proyekId,
                nominal: value,
                anggaranItemId,
              });
              setLocalError("");
              setNominal("");
            }}
          >
            Ajukan
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function BankModal({
  open,
  onClose,
  onSave,
  bank,
  donations,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (donasiId: string) => void;
  bank?: {
    id: string;
    nominal: number;
    keterangan: string;
    donasiId?: string;
  };
  donations: { id: string; nominal: number; tanggal: string }[];
}) {
  const suggestions = donations.filter(
    (item) => item.nominal === bank?.nominal,
  );
  const [donasiId, setDonasiId] = useState(
    bank?.donasiId ?? suggestions[0]?.id ?? donations[0]?.id ?? "",
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Cocokkan mutasi bank"
      description={
        bank ? `${bank.keterangan} · ${formatRupiah(bank.nominal)}` : undefined
      }
    >
      <div className="space-y-3">
        <Select
          label="Donasi terkait"
          value={donasiId}
          onChange={(event) => setDonasiId(event.target.value)}
        >
          {donations.map((item) => (
            <option key={item.id} value={item.id}>
              {item.id.toUpperCase()} · {formatRupiah(item.nominal)} ·{" "}
              {formatTanggal(item.tanggal)}
            </option>
          ))}
        </Select>
        {suggestions.length > 0 ? (
          <p className="text-xs text-neutral-600">
            Saran otomatis berdasarkan nominal:{" "}
            {suggestions.map((item) => item.id.toUpperCase()).join(", ")}.
          </p>
        ) : null}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button disabled={!donasiId} onClick={() => onSave(donasiId)}>
            Cocokkan
          </Button>
        </div>
      </div>
    </Modal>
  );
}
