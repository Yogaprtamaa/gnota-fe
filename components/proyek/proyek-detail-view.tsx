"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  FileText,
  FileUp,
  Link2,
  Pencil,
  Plus,
  Receipt,
  UserCheck,
} from "lucide-react";
import { useRole } from "@/components/layout/role-context";
import {
  ApprovalModal,
  type ApprovalDecision,
} from "@/components/ui/approval-modal";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Tabs } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { currentActor } from "@/lib/actor";
import { demoToday } from "@/lib/demo-date";
import { formatRupiah, formatTanggal } from "@/lib/format";
import {
  donasiSisa,
  donasiSisaPersen,
  klasifikasiProyek,
  realisasiByAnggaranItem,
  sisaAlokasiItem,
  sisaAnggaranItem,
  sumberDanaAnggaran,
  sumberDanaDariAlokasiItem,
  totalKomitmenAnggaran,
  totalSumberDanaAnggaran,
  type SumberDanaAnggaran,
} from "@/lib/keuangan";
import { can } from "@/lib/permissions";
import {
  fundClassMeta,
  projectStatusMeta,
  realizationStatusMeta,
} from "@/lib/status";
import {
  createAlokasiItem,
  listAlokasiItemByAlokasi,
} from "@/mocks/alokasi-item-store";
import { createAlokasi, listAlokasi } from "@/mocks/alokasi-store";
import { createAnggaran, listAnggaran, totalAnggaran } from "@/mocks/anggaran";
import {
  createApproval,
  decideApproval,
  listApproval,
} from "@/mocks/approval-store";
import { logAudit } from "@/mocks/audit-store";
import {
  createDokumen,
  listDokumen,
  setStatusDokumen,
} from "@/mocks/dokumen-store";
import { listDonasi } from "@/mocks/donasi-store";
import { listDonatur } from "@/mocks/donatur-store";
import {
  listPenerima,
  createPenerima,
  removePenerima,
} from "@/mocks/penerima-store";
import { listProgres, createProgres } from "@/mocks/progres-store";
import {
  getProyek,
  setPicProyek,
  updateProyekStatus,
} from "@/mocks/proyek-store";
import {
  createRealisasi,
  listRealisasi,
  setStatusRealisasi,
} from "@/mocks/realisasi-store";
import { listUsers } from "@/mocks/users-store";
import type {
  AnggaranItem,
  Approval,
  ApprovalStatus,
  Donasi,
  DokumenProyek,
  ProjectStatus,
} from "@/types/domain";

const applicableStatus: ProjectStatus[] = ["draft", "perlu_revisi", "ditolak"];

const progressStatuses: ProjectStatus[] = [
  "berjalan",
  "ditunda",
  "laporan_diajukan",
];

const decisionStatus: Record<
  ApprovalDecision,
  Exclude<ApprovalStatus, "menunggu">
> = {
  APPROVED: "disetujui",
  REJECTED: "ditolak",
  REVISION: "revisi",
};

export function ProyekDetailView({ proyekId }: { proyekId: string }) {
  const { role } = useRole();
  const { toast } = useToast();
  const actor = currentActor(role);
  const [refreshKey, setRefreshKey] = useState(0);
  const [modal, setModal] = useState<
    | "anggaran"
    | "realisasi"
    | "progres"
    | "penerima"
    | "dokumen"
    | "pic"
    | "sumberDana"
    | null
  >(null);
  const [sumberDanaDonasiId, setSumberDanaDonasiId] = useState("");
  const [sumberDanaRabId, setSumberDanaRabId] = useState("");
  const [realisasiPresetRab, setRealisasiPresetRab] =
    useState<AnggaranItem | null>(null);
  const [dokumenPresetJenis, setDokumenPresetJenis] =
    useState<DokumenProyek["jenis"]>("dokumentasi");
  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(
    null,
  );
  const [error, setError] = useState("");

  void refreshKey;
  const proyek = getProyek(proyekId);
  const pendingApproval = listApproval().find(
    (item) =>
      item.objekId === proyekId &&
      item.status === "menunggu" &&
      (item.tipe === "proyek" || item.tipe === "perubahan_proyek"),
  );

  const refresh = () => setRefreshKey((key) => key + 1);

  if (!proyek) {
    return (
      <Card>
        <EmptyState
          title="Proyek tidak ditemukan"
          description="Proyek mungkin telah dihapus atau tautannya tidak valid."
          action={
            <Link
              href="/proyek"
              className="text-sm font-medium text-primary-500 hover:text-primary-700"
            >
              Kembali ke daftar proyek
            </Link>
          }
        />
      </Card>
    );
  }

  const status = projectStatusMeta[proyek.status];
  const anggaranItems = listAnggaran(proyek.id);
  const totalAnggaranItems = totalAnggaran(proyek.id);
  const totalDanaBersumber = anggaranItems.reduce(
    (sum, item) => sum + totalSumberDanaAnggaran(item.id),
    0,
  );
  const totalKomitmen = anggaranItems.reduce(
    (sum, item) => sum + totalKomitmenAnggaran(item.id),
    0,
  );
  const gapAnggaran = Math.max(totalAnggaranItems - totalKomitmen, 0);
  const danaSiapAlokasi = listDonasi()
    .filter(
      (donasi) =>
        donasi.status !== "tercatat" &&
        donasi.status !== "dikembalikan" &&
        donasi.klasifikasi !== "dana_abadi",
    )
    .reduce((sum, donasi) => sum + donasiSisa(donasi.id), 0);
  const sumberDanaOptions = anggaranItems.flatMap((item) =>
    sumberDanaAnggaran(item.id)
      .filter(
        (sumber) => sumber.statusAlokasi === "disetujui" && sumber.sisa > 0,
      )
      .map((sumber) => ({
        ...sumber,
        anggaranItemId: item.id,
        anggaranUraian: item.uraian,
        anggaranKategori: item.kategori,
      })),
  );
  const realisasi = listRealisasi(proyek.id);
  const serapan = realisasi
    .filter((item) =>
      ["diverifikasi", "disetujui", "dibukukan", "terkunci"].includes(
        item.status,
      ),
    )
    .reduce((sum, item) => sum + item.nominal, 0);
  const progres = listProgres(proyek.id);
  const dokumen = listDokumen(proyek.id);
  const penerima = listPenerima(proyek.id);
  const alokasi = listAlokasi(proyek.id);
  const donaturMap = new Map(
    listDonatur().map((donatur) => [donatur.id, donatur]),
  );
  const sumberDanaProyek = alokasi
    .filter((item) => item.status !== "ditolak")
    .flatMap((item) => {
      const donasi = listDonasi().find((row) => row.id === item.donasiId);
      if (!donasi) return [];
      const donatur = donaturMap.get(donasi.donaturId);
      const itemRab = listAlokasiItemByAlokasi(item.id).flatMap(
        (alokasiItem) => {
          const rab = anggaranItems.find(
            (row) => row.id === alokasiItem.anggaranItemId,
          );
          return rab ? [{ ...alokasiItem, rab }] : [];
        },
      );
      return [
        {
          alokasi: item,
          donasi,
          donaturNama: donatur?.anonim ? "Hamba Allah" : (donatur?.nama ?? "-"),
          itemRab,
        },
      ];
    });
  const masterDonasi = listDonasi()
    .filter(
      (donasi) =>
        donasi.status !== "tercatat" &&
        donasi.status !== "dikembalikan" &&
        donasi.klasifikasi !== "dana_abadi" &&
        donasiSisa(donasi.id) > 0,
    )
    .map((donasi) => ({
      donasi,
      donaturNama: donaturMap.get(donasi.donaturId)?.anonim
        ? "Hamba Allah"
        : (donaturMap.get(donasi.donaturId)?.nama ?? "-"),
      sisa: donasiSisa(donasi.id),
      untukProyek:
        donasi.proyekIds.includes(proyek.id) ||
        alokasi.some(
          (row) => row.donasiId === donasi.id && row.status !== "ditolak",
        ),
    }));
  const totalAlokasi = alokasi
    .filter((item) => item.status === "disetujui")
    .reduce((sum, item) => sum + item.nominal, 0);
  const picOptions = listUsers().filter(
    (user) => user.role === "pelaksana" && user.aktif,
  );
  const pic = listUsers().find((user) => user.id === proyek.picId);

  const canEdit = can.editProyek(role);
  const canSubmit = can.createProyek(role);
  const canAssign = can.assignPic(role);
  const canProgress = can.updateProgress(role);
  const canBudget = can.manageAnggaran(role) || can.editProyek(role);
  const canRealize = can.recordRealisasi(role);
  const canVerify = can.verifyRealisasi(role);
  const canReport = can.uploadReport(role);
  const canDecide = can.approve(role) && Boolean(pendingApproval);

  const handleApproval = async (
    decision: ApprovalDecision,
    catatan: string,
  ) => {
    if (!selectedApproval) return;
    const decisionLabel =
      decision === "APPROVED"
        ? "disetujui"
        : decision === "REJECTED"
          ? "ditolak"
          : "perlu revisi";
    decideApproval(
      selectedApproval.id,
      decisionStatus[decision],
      actor.nama,
      catatan,
    );
    updateProyekStatus(
      proyek.id,
      decision === "APPROVED"
        ? "disetujui"
        : decision === "REJECTED"
          ? "ditolak"
          : "perlu_revisi",
    );
    logAudit({
      aktor: actor.nama,
      role,
      aksi: `Keputusan ${decisionLabel}`,
      entitas: "Proyek",
      entitasId: proyek.id,
      detail: `${proyek.judul} ${decisionLabel}${catatan ? ` — ${catatan}` : ""}.`,
    });
    setSelectedApproval(null);
    refresh();
    toast(
      `Proyek ${decisionLabel}.`,
      decision === "APPROVED" ? "success" : "info",
    );
  };

  const budgetContent = (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-neutral-100 bg-neutral-50 p-4">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Total RAB
          </p>
          <p className="mt-1 font-heading text-lg font-semibold tabular-nums text-primary-900">
            {formatRupiah(totalAnggaranItems)}
          </p>
          <p className="text-xs text-neutral-600">
            Pagu proyek {formatRupiah(proyek.anggaran)}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-100 bg-neutral-50 p-4">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Dana disetujui
          </p>
          <p className="mt-1 font-heading text-lg font-semibold tabular-nums text-primary-900">
            {formatRupiah(totalDanaBersumber)}
          </p>
          <p className="text-xs text-neutral-600">Sumber dana final</p>
        </div>
        <div className="rounded-2xl border border-neutral-100 bg-neutral-50 p-4">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Komitmen dana
          </p>
          <p className="mt-1 font-heading text-lg font-semibold tabular-nums text-primary-900">
            {formatRupiah(totalKomitmen)}
          </p>
          <p className="text-xs text-neutral-600">Termasuk usulan</p>
        </div>
        <div
          className={
            gapAnggaran > 0
              ? "rounded-2xl border border-warning/40 bg-warning/5 p-4"
              : "rounded-2xl border border-success/30 bg-success/5 p-4"
          }
        >
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Gap pendanaan
          </p>
          <p className="mt-1 font-heading text-lg font-semibold tabular-nums text-primary-900">
            {gapAnggaran > 0 ? formatRupiah(gapAnggaran) : "Tertutup"}
          </p>
          <p className="text-xs text-neutral-600">
            {gapAnggaran > 0
              ? "RAB belum sepenuhnya bersumber dana"
              : "Seluruh RAB sudah bersumber dana"}
          </p>
          {gapAnggaran > 0 ? (
            <p className="mt-0.5 text-xs text-neutral-600">
              Dana siap alokasi (global): {formatRupiah(danaSiapAlokasi)}
            </p>
          ) : null}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-neutral-600">
          Total item: {formatRupiah(totalAnggaranItems)} dari anggaran proyek{" "}
          {formatRupiah(proyek.anggaran)}.
        </p>
        <div className="flex flex-wrap gap-2">
          {can.manageFinance(role) ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setSumberDanaDonasiId(masterDonasi[0]?.donasi.id ?? "");
                setModal("sumberDana");
              }}
            >
              <Link2 className="size-4" aria-hidden />
              Tautkan dana
            </Button>
          ) : null}
          {canBudget ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setModal("anggaran")}
            >
              <Plus className="size-4" aria-hidden />
              Tambah item
            </Button>
          ) : null}
        </div>
      </div>
      {totalAnggaranItems > proyek.anggaran ? (
        <Alert tone="warning" title="RAB melebihi anggaran">
          Kurangi item atau ajukan revisi anggaran melalui Pengurus.
        </Alert>
      ) : null}
      {anggaranItems.length === 0 ? (
        <EmptyState
          title="Belum ada rincian anggaran"
          description="Tambahkan item RAB agar realisasi dapat dicatat."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-neutral-100">
          <table className="w-full min-w-[1040px] text-sm">
            <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-600">
              <tr>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Uraian</th>
                <th className="px-4 py-3">Sumber dana</th>
                <th className="px-4 py-3 text-right">Volume</th>
                <th className="px-4 py-3 text-right">Total RAB</th>
                <th className="px-4 py-3 text-right">Realisasi</th>
                <th className="px-4 py-3 text-right">Gap</th>
                {canRealize || can.manageFinance(role) ? (
                  <th className="px-4 py-3 text-right">Shortcut</th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {anggaranItems.map((item) => {
                const sumber = sumberDanaAnggaran(item.id);
                const komitmen = totalKomitmenAnggaran(item.id);
                const gap = Math.max(item.total - komitmen, 0);
                const realisasiItem = realisasiByAnggaranItem(item.id);
                const persenRealisasi =
                  item.total > 0
                    ? Math.min(Math.round((realisasiItem / item.total) * 100), 100)
                    : 0;
                return (
                  <tr
                    key={item.id}
                    className="border-t border-neutral-100 align-top"
                  >
                    <td className="px-4 py-3">{item.kategori}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-primary-900">
                        {item.uraian}
                      </p>
                      <p className="text-xs text-neutral-600">
                        @ {formatRupiah(item.hargaSatuan)} / {item.satuan}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {sumber.length === 0 ? (
                        <span className="text-xs text-neutral-600">
                          Belum ada sumber dana
                        </span>
                      ) : (
                        <ul className="space-y-1.5">
                          {sumber.map((row) => (
                            <li key={row.alokasiItemId}>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-sm text-primary-900">
                                  {row.donaturNama}
                                </span>
                                <Badge
                                  tone={fundClassMeta[row.klasifikasi].tone}
                                  size="sm"
                                >
                                  {fundClassMeta[row.klasifikasi].label}
                                </Badge>
                                <Badge
                                  tone={
                                    row.statusAlokasi === "disetujui"
                                      ? "success"
                                      : "warning"
                                  }
                                  size="sm"
                                >
                                  {row.statusAlokasi === "disetujui"
                                    ? "Disetujui"
                                    : "Diusulkan"}
                                </Badge>
                              </div>
                              <p className="text-xs text-neutral-600">
                                {formatRupiah(row.nominal)} · terealisasi{" "}
                                {formatRupiah(row.realisasi)} · sisa{" "}
                                {formatRupiah(row.sisa)}
                              </p>
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                      {item.volume} {item.satuan}
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums whitespace-nowrap">
                      {formatRupiah(item.total)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      <p className="font-medium text-primary-900 whitespace-nowrap">
                        {formatRupiah(realisasiItem)}
                      </p>
                      <p className="text-xs text-neutral-600">
                        {persenRealisasi}% dari RAB
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {gap > 0 ? (
                        <Badge tone="warning" size="sm">
                          {formatRupiah(gap)}
                        </Badge>
                      ) : (
                        <Badge tone="success" size="sm">
                          Tertutup
                        </Badge>
                      )}
                    </td>
                    {canRealize || can.manageFinance(role) ? (
                      <td className="px-4 py-3 text-right">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {canRealize ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                setRealisasiPresetRab(item);
                                setModal("realisasi");
                              }}
                            >
                              <Receipt className="size-3.5" aria-hidden />
                              Realisasi
                            </Button>
                          ) : null}
                          {can.manageFinance(role) && gap > 0 ? (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setSumberDanaDonasiId(
                                  masterDonasi[0]?.donasi.id ?? "",
                                );
                                setSumberDanaRabId(item.id);
                                setModal("sumberDana");
                              }}
                            >
                              <Link2 className="size-3.5" aria-hidden />
                              Dana
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    ) : null}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const realisasiContent = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-neutral-600">
          Terserap {formatRupiah(serapan)} (
          {proyek.anggaran > 0
            ? Math.round((serapan / proyek.anggaran) * 100)
            : 0}
          %).
        </p>
        {canRealize ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setRealisasiPresetRab(null);
              setModal("realisasi");
            }}
          >
            <Plus className="size-4" aria-hidden />
            Catat realisasi
          </Button>
        ) : null}
      </div>
      {realisasi.length === 0 ? (
        <EmptyState
          title="Belum ada realisasi"
          description="Realisasi yang dicatat akan masuk ke verifikasi Administrator atau Pengurus."
        />
      ) : (
        <ul className="space-y-2">
          {realisasi.map((item) => {
            const meta = realizationStatusMeta[item.status];
            const sumber = item.alokasiItemId
              ? sumberDanaDariAlokasiItem(item.alokasiItemId)
              : undefined;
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
                      {formatTanggal(item.tanggal)} · {item.kategori} ·{" "}
                      {item.penerima}
                    </p>
                    <p className="mt-1 text-xs text-neutral-600">
                      Sumber dana:{" "}
                      {sumber
                        ? `${sumber.donaturNama} · ${fundClassMeta[sumber.klasifikasi].label}`
                        : "belum ditautkan ke RAB"}
                    </p>
                    <p className="mt-1 text-xs text-neutral-600">
                      Pencatat {item.pencatat}
                      {item.verifikator
                        ? ` · Verifikator ${item.verifikator}`
                        : ""}{" "}
                      · {item.buktiNama}
                    </p>
                    {item.catatanVerifikasi ? (
                      <p className="mt-2 text-xs text-neutral-800">
                        {item.catatanVerifikasi}
                      </p>
                    ) : null}
                  </div>
                  <div className="text-right">
                    <p className="font-semibold tabular-nums text-primary-900">
                      {formatRupiah(item.nominal)}
                    </p>
                    {item.status === "diusulkan" &&
                    canVerify &&
                    item.pencatat !== actor.nama ? (
                      <div className="mt-2 flex justify-end gap-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            setStatusRealisasi(
                              item.id,
                              "diverifikasi",
                              actor.nama,
                              "Bukti sesuai.",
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
                      </div>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-xs text-neutral-600">
        Pencatat dan verifikator diupayakan berbeda. Persetujuan akhir
        dilakukan Pengurus melalui menu Persetujuan.
      </p>
    </div>
  );

  const progresContent = (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-neutral-600">
          Progres saat ini {proyek.progress ?? 0}%.
        </p>
        {canProgress ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setModal("progres")}
          >
            <Plus className="size-4" aria-hidden />
            Perbarui progres
          </Button>
        ) : null}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-neutral-100">
        <div
          className="h-full rounded-full bg-primary-500"
          style={{ width: `${proyek.progress ?? 0}%` }}
        />
      </div>
      {progres.length === 0 ? (
        <EmptyState
          title="Belum ada pembaruan progres"
          description="Tim pelaksana belum mengirim laporan progres."
        />
      ) : (
        <ol className="space-y-3">
          {progres.map((item) => (
            <li
              key={item.id}
              className="rounded-2xl border border-neutral-100 p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold tabular-nums text-primary-900">
                  {item.persen}%
                </span>
                <Badge tone={projectStatusMeta[item.status].tone}>
                  {projectStatusMeta[item.status].label}
                </Badge>
                <span className="text-xs text-neutral-600">
                  {formatTanggal(item.tanggal)} · {item.pembuat}
                </span>
              </div>
              <p className="mt-2 text-sm text-neutral-800">{item.catatan}</p>
              {item.kendala ? (
                <p className="mt-1 text-xs text-warning">
                  Kendala: {item.kendala}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </div>
  );

  const laporanContent = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-neutral-600">
          Dokumen dan laporan akhir proyek.
        </p>
        {canReport ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setModal("dokumen")}
          >
            <FileUp className="size-4" aria-hidden />
            Unggah dokumen
          </Button>
        ) : null}
      </div>
      {dokumen.length === 0 ? (
        <EmptyState
          title="Belum ada dokumen"
          description="Unggah RAB, bukti, atau dokumentasi kegiatan."
        />
      ) : (
        <ul className="space-y-2">
          {dokumen.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-100 p-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-primary-900">{item.nama}</p>
                  <Badge
                    tone={
                      item.status === "diterima"
                        ? "success"
                        : item.status === "ditolak"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {item.status === "diterima"
                      ? "Diterima"
                      : item.status === "ditolak"
                        ? "Ditolak"
                        : "Menunggu"}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-neutral-600">
                  {item.jenis.toUpperCase()} · {item.ukuran} ·{" "}
                  {formatTanggal(item.tanggal)} · {item.diunggahOleh}
                </p>
              </div>
              {can.approve(role) && item.status === "menunggu" ? (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      setStatusDokumen(item.id, "diterima");
                      refresh();
                      toast("Dokumen diterima.", "success");
                    }}
                  >
                    Terima
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      setStatusDokumen(item.id, "ditolak");
                      refresh();
                      toast("Dokumen ditolak.", "info");
                    }}
                  >
                    Tolak
                  </Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {proyek.status === "laporan_diajukan" && can.approve(role) ? (
        <Alert tone="info" title="Laporan sedang ditinjau">
          Keputusan akhir tersedia di menu Persetujuan.
        </Alert>
      ) : null}
    </div>
  );

  const penerimaContent = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-neutral-600">
          Data penerima manfaat tidak ditampilkan di ruang publik.
        </p>
        {canEdit ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setModal("penerima")}
          >
            <Plus className="size-4" aria-hidden />
            Tambah penerima
          </Button>
        ) : null}
      </div>
      {penerima.length === 0 ? (
        <EmptyState title="Belum ada penerima manfaat" />
      ) : (
        <ul className="divide-y divide-neutral-100 rounded-2xl border border-neutral-100">
          {penerima.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div>
                <p className="font-medium text-primary-900">{item.nama}</p>
                <p className="text-xs text-neutral-600">
                  {item.kategori} · {item.lokasi}
                  {item.kontak ? ` · ${item.kontak}` : ""}
                </p>
                {item.catatan ? (
                  <p className="mt-1 text-xs text-neutral-600">
                    {item.catatan}
                  </p>
                ) : null}
              </div>
              {canEdit ? (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    removePenerima(item.id);
                    logAudit({
                      aktor: actor.nama,
                      role,
                      aksi: "Menghapus penerima manfaat",
                      entitas: "Penerima manfaat",
                      entitasId: item.id,
                      detail: `${item.nama} dari ${proyek.judul}.`,
                    });
                    refresh();
                    toast("Penerima manfaat dihapus.", "info");
                  }}
                >
                  Hapus
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  const donasiContent = (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-neutral-100 p-4">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Dana teralokasi
          </p>
          <p className="mt-1 font-heading text-xl font-semibold tabular-nums text-primary-900">
            {formatRupiah(totalAlokasi)}
          </p>
          <p className="text-xs text-neutral-600">Alokasi disetujui</p>
        </div>
        <div className="rounded-2xl border border-neutral-100 p-4">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Dana siap alokasi
          </p>
          <p className="mt-1 font-heading text-xl font-semibold tabular-nums text-primary-900">
            {formatRupiah(danaSiapAlokasi)}
          </p>
          <p className="text-xs text-neutral-600">Saldo donasi tersedia</p>
        </div>
        <div className="rounded-2xl border border-neutral-100 p-4">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Gap pendanaan
          </p>
          <p className="mt-1 font-heading text-xl font-semibold tabular-nums text-primary-900">
            {gapAnggaran > 0 ? formatRupiah(gapAnggaran) : "Tertutup"}
          </p>
          <p className="text-xs text-neutral-600">Dari total RAB proyek</p>
        </div>
        <div className="rounded-2xl border border-neutral-100 p-4">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Klasifikasi dana
          </p>
          <p className="mt-1">
            <Badge tone={fundClassMeta[klasifikasiProyek(proyek.id)].tone}>
              {fundClassMeta[klasifikasiProyek(proyek.id)].label}
            </Badge>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-heading text-base font-semibold text-primary-900">
            Sumber dana terhubung
          </p>
          <p className="text-xs text-neutral-600">
            Alokasi dari master donasi ke item RAB proyek ini.
          </p>
        </div>
        {can.manageFinance(role) ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setSumberDanaDonasiId(masterDonasi[0]?.donasi.id ?? "");
              setModal("sumberDana");
            }}
          >
            <Plus className="size-4" aria-hidden />
            Tautkan dana
          </Button>
        ) : null}
      </div>

      {sumberDanaProyek.length === 0 ? (
        <EmptyState
          title="Belum ada sumber dana terhubung"
          description="Tautkan dana dari master donasi agar RAB dan realisasi bisa ditelusuri."
        />
      ) : (
        <ul className="space-y-2">
          {sumberDanaProyek.map(
            ({ alokasi: row, donasi, donaturNama, itemRab }) => (
              <li
                key={row.id}
                className="rounded-2xl border border-neutral-100 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-primary-900">
                        {donaturNama}
                      </p>
                      <Badge
                        tone={fundClassMeta[donasi.klasifikasi].tone}
                        size="sm"
                      >
                        {fundClassMeta[donasi.klasifikasi].label}
                      </Badge>
                      <Badge
                        tone={
                          row.status === "disetujui" ? "success" : "warning"
                        }
                        size="sm"
                      >
                        {row.status === "disetujui" ? "Disetujui" : "Diusulkan"}
                      </Badge>
                      {donasi.proyekIds.includes(proyek.id) ? (
                        <Badge tone="info" size="sm">
                          Ditujukan untuk proyek ini
                        </Badge>
                      ) : null}
                      {row.persenDariDonasi ? (
                        <Badge tone="neutral" size="sm">
                          {row.persenDariDonasi}% dari donasi
                        </Badge>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-neutral-600">
                      {donasi.id.toUpperCase()} ·{" "}
                      {formatTanggal(donasi.tanggal)} · alokasi{" "}
                      {formatTanggal(row.tanggal)}
                    </p>
                    {row.catatan ? (
                      <p className="mt-1 text-xs text-neutral-800">
                        {row.catatan}
                      </p>
                    ) : null}
                    {itemRab.length > 0 ? (
                      <ul className="mt-2 space-y-1">
                        {itemRab.map((item) => (
                          <li
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600"
                          >
                            <span>
                              RAB {item.rab.kategori} — {item.rab.uraian}
                            </span>
                            <span className="tabular-nums text-primary-900">
                              {formatRupiah(item.nominal)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-warning">
                        Belum ditautkan ke item RAB.
                      </p>
                    )}
                  </div>
                  <p className="font-semibold tabular-nums text-primary-900">
                    {formatRupiah(row.nominal)}
                  </p>
                </div>
              </li>
            ),
          )}
        </ul>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-heading text-base font-semibold text-primary-900">
            Master donasi siap dialokasikan
          </p>
          <p className="text-xs text-neutral-600">
            Saldo donasi terverifikasi yang belum dialokasikan.
          </p>
        </div>
        <Link
          href="/donasi"
          className="text-sm font-medium text-primary-500 hover:text-primary-700"
        >
          Lihat master donasi →
        </Link>
      </div>

      {masterDonasi.length === 0 ? (
        <EmptyState title="Tidak ada dana siap dialokasikan" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-neutral-100">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-600">
              <tr>
                <th className="px-4 py-3">Donatur</th>
                <th className="px-4 py-3">Donasi</th>
                <th className="px-4 py-3">Klasifikasi</th>
                <th className="px-4 py-3 text-right">Sisa dana</th>
                <th className="px-4 py-3">Tujuan</th>
                {can.manageFinance(role) ? (
                  <th className="px-4 py-3 text-right">Aksi</th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {masterDonasi.map(
                ({ donasi, donaturNama, sisa, untukProyek }) => (
                  <tr key={donasi.id} className="border-t border-neutral-100">
                    <td className="px-4 py-3">{donaturNama}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-primary-900">
                        {donasi.id.toUpperCase()}
                      </p>
                      <p className="text-xs text-neutral-600">
                        {formatTanggal(donasi.tanggal)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        tone={fundClassMeta[donasi.klasifikasi].tone}
                        size="sm"
                      >
                        {fundClassMeta[donasi.klasifikasi].label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">
                      <p>{formatRupiah(sisa)}</p>
                      <p className="text-xs font-normal text-neutral-600">
                        {donasiSisaPersen(donasi.id)}% tersisa
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {untukProyek ? (
                        <Badge tone="info" size="sm">
                          Proyek ini
                        </Badge>
                      ) : (
                        <span className="text-xs text-neutral-600">Umum</span>
                      )}
                    </td>
                    {can.manageFinance(role) ? (
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setSumberDanaDonasiId(donasi.id);
                            setModal("sumberDana");
                          }}
                        >
                          Gunakan
                        </Button>
                      </td>
                    ) : null}
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/proyek"
          className="text-sm text-primary-500 hover:text-primary-700"
        >
          ← Kembali ke daftar proyek
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold">{proyek.judul}</h1>
              <Badge tone={status.tone}>{status.label}</Badge>
            </div>
            <p className="mt-1 max-w-3xl text-sm text-neutral-800">
              {proyek.tujuan}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {canEdit ? (
              <Link
                href={`/proyek/${proyek.id}/ubah`}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-primary-500 px-3 text-sm font-medium text-primary-500 hover:bg-primary-50"
              >
                <Pencil className="size-4" aria-hidden />
                Ubah
              </Link>
            ) : null}
            {canSubmit && applicableStatus.includes(proyek.status) ? (
              <Button
                size="sm"
                onClick={() => {
                  updateProyekStatus(proyek.id, "diajukan");
                  createApproval({
                    tipe: "proyek",
                    objekId: proyek.id,
                    judul: proyek.judul,
                    ringkasan: `Pengajuan proyek ${proyek.judul} di ${proyek.lokasi}.`,
                    pemohon: actor.nama,
                  });
                  logAudit({
                    aktor: actor.nama,
                    role,
                    aksi: "Mengajukan proyek",
                    entitas: "Proyek",
                    entitasId: proyek.id,
                    detail: proyek.judul,
                  });
                  refresh();
                  toast("Proyek diajukan ke Pengurus.", "success");
                }}
              >
                Ajukan
              </Button>
            ) : null}
            {canDecide && pendingApproval ? (
              <Button
                size="sm"
                onClick={() => setSelectedApproval(pendingApproval)}
              >
                <CheckCircle2 className="size-4" aria-hidden />
                Tinjau pengajuan
              </Button>
            ) : null}
            {can.approve(role) && proyek.status === "laporan_diajukan" ? (
              <Button
                size="sm"
                onClick={() => {
                  updateProyekStatus(proyek.id, "selesai");
                  logAudit({
                    aktor: actor.nama,
                    role,
                    aksi: "Menutup proyek",
                    entitas: "Proyek",
                    entitasId: proyek.id,
                    detail: `${proyek.judul} ditutup setelah laporan akhir diterima.`,
                  });
                  refresh();
                  toast("Proyek ditutup.", "success");
                }}
              >
                <CheckCircle2 className="size-4" aria-hidden />
                Tutup proyek
              </Button>
            ) : null}
            {canAssign &&
            ["disetujui", "ditugaskan", "ditunda"].includes(proyek.status) ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setModal("pic")}
              >
                <UserCheck className="size-4" aria-hidden />
                Tugaskan PIC
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            PIC
          </p>
          <p className="mt-1 font-medium text-primary-900">
            {pic?.nama ?? "Belum ditugaskan"}
          </p>
          <p className="mt-1 text-xs text-neutral-600">
            Mulai {proyek.targetMulai ? formatTanggal(proyek.targetMulai) : "-"}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Anggaran
          </p>
          <p className="mt-1 font-semibold tabular-nums text-primary-900">
            {formatRupiah(proyek.anggaran)}
          </p>
          <p className="mt-1 text-xs text-neutral-600">
            RAB {formatRupiah(totalAnggaranItems)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Terserap
          </p>
          <p className="mt-1 font-semibold tabular-nums text-primary-900">
            {formatRupiah(serapan)}
          </p>
          <p className="mt-1 text-xs text-neutral-600">
            {proyek.anggaran > 0
              ? Math.round((serapan / proyek.anggaran) * 100)
              : 0}
            % dari anggaran
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Progres
          </p>
          <p className="mt-1 font-semibold tabular-nums text-primary-900">
            {proyek.progress ?? 0}%
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-100">
            <div
              className="h-full rounded-full bg-accent-400"
              style={{ width: `${proyek.progress ?? 0}%` }}
            />
          </div>
        </Card>
      </div>

      {pendingApproval ? (
        <Alert tone="warning" title="Menunggu keputusan Pengurus">
          {pendingApproval.ringkasan} Diajukan{" "}
          {formatTanggal(pendingApproval.waktuDiajukan)}.
        </Alert>
      ) : null}

      {!canEdit && !canRealize && !canProgress && !can.approve(role) ? (
        <Alert tone="info" title="Akses baca saja">
          Anda dapat melihat data proyek tanpa mengubahnya.
        </Alert>
      ) : null}

      <Card className="p-5">
        <Tabs
          defaultKey="ringkasan"
          items={[
            {
              key: "ringkasan",
              label: "Ringkasan & Proposal",
              content: (
                <div className="space-y-6">
                  <dl className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-neutral-600">
                        Deskripsi
                      </dt>
                      <dd className="mt-1 text-sm text-neutral-800">
                        {proyek.deskripsi || proyek.tujuan}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-neutral-600">
                        Lokasi
                      </dt>
                      <dd className="mt-1 text-sm text-neutral-800">
                        {proyek.lokasi}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-neutral-600">
                        Target selesai
                      </dt>
                      <dd className="mt-1 text-sm text-neutral-800">
                        {formatTanggal(proyek.targetSelesai)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-neutral-600">
                        Dibuat
                      </dt>
                      <dd className="mt-1 text-sm text-neutral-800">
                        {proyek.createdAt ? formatTanggal(proyek.createdAt) : "-"}
                      </dd>
                    </div>
                  </dl>

                  {/* Space Proposal & RAB dari Tim Pelaksana (Poin 1) */}
                  <div className="rounded-2xl border border-neutral-100 bg-neutral-50 p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                          <FileText className="size-4" aria-hidden />
                        </span>
                        <div>
                          <h3 className="font-heading text-base font-semibold text-primary-900">
                            Space Proposal &amp; RAB (Tim Pelaksana)
                          </h3>
                          <p className="text-xs text-neutral-600">
                            Proposal kegiatan dan berkas RAB yang diajukan tim
                            pelaksana untuk peninjauan Pengurus.
                          </p>
                        </div>
                      </div>
                      {canReport ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setDokumenPresetJenis("proposal");
                            setModal("dokumen");
                          }}
                        >
                          <FileUp className="size-4" aria-hidden />
                          Unggah proposal / RAB
                        </Button>
                      ) : null}
                    </div>

                    {proyek.proposalRingkasan ? (
                      <p className="mt-3 text-sm leading-relaxed text-neutral-800">
                        {proyek.proposalRingkasan}
                      </p>
                    ) : (
                      <p className="mt-3 text-sm text-neutral-600">
                        Belum ada ringkasan proposal. Tim pelaksana dapat
                        menambahkan ringkasan melalui Ubah Proyek atau unggah
                        berkas proposal.
                      </p>
                    )}

                    <div className="mt-4 space-y-2">
                      {dokumen.filter(
                        (item) =>
                          item.jenis === "proposal" || item.jenis === "rab",
                      ).length === 0 ? (
                        <p className="text-xs text-neutral-600">
                          Belum ada berkas proposal atau RAB yang diunggah.
                        </p>
                      ) : (
                        dokumen
                          .filter(
                            (item) =>
                              item.jenis === "proposal" || item.jenis === "rab",
                          )
                          .map((item) => (
                            <div
                              key={item.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-100 bg-neutral-0 px-3.5 py-2.5"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge
                                  tone={
                                    item.jenis === "proposal"
                                      ? "info"
                                      : "neutral"
                                  }
                                  size="sm"
                                >
                                  {item.jenis === "proposal"
                                    ? "Proposal"
                                    : "RAB"}
                                </Badge>
                                <span className="text-sm font-medium text-primary-900">
                                  {item.nama}
                                </span>
                                <span className="text-xs text-neutral-600">
                                  · {item.ukuran} · {item.diunggahOleh}
                                </span>
                              </div>
                              <Badge
                                tone={
                                  item.status === "diterima"
                                    ? "success"
                                    : item.status === "ditolak"
                                      ? "danger"
                                      : "warning"
                                }
                                size="sm"
                              >
                                {item.status === "diterima"
                                  ? "Diterima"
                                  : item.status === "ditolak"
                                    ? "Ditolak"
                                    : "Menunggu"}
                              </Badge>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                </div>
              ),
            },
            { key: "anggaran", label: "Anggaran", content: budgetContent },
            { key: "realisasi", label: "Realisasi", content: realisasiContent },
            { key: "progres", label: "Progres", content: progresContent },
            { key: "laporan", label: "Laporan", content: laporanContent },
            { key: "penerima", label: "Penerima", content: penerimaContent },
            { key: "donasi", label: "Donasi", content: donasiContent },
          ]}
        />
      </Card>

      <BudgetModal
        key={`anggaran-${modal ?? "closed"}`}
        open={modal === "anggaran"}
        onClose={() => setModal(null)}
        onSave={(input) => {
          createAnggaran({ ...input, proyekId: proyek.id });
          createApproval({
            tipe: "anggaran",
            objekId: proyek.id,
            judul: `Anggaran: ${proyek.judul}`,
            ringkasan: `Item anggaran baru ${input.uraian} sebesar Rp${input.total.toLocaleString("id-ID")}.`,
            pemohon: actor.nama,
          });
          logAudit({
            aktor: actor.nama,
            role,
            aksi: "Menambah item anggaran",
            entitas: "Anggaran",
            entitasId: proyek.id,
            detail: input.uraian,
          });
          setModal(null);
          refresh();
          toast("Item anggaran ditambahkan dan diajukan.", "success");
        }}
      />

      <RealisasiModal
        key={`realisasi-${modal ?? "closed"}-${realisasiPresetRab?.id ?? "all"}`}
        open={modal === "realisasi"}
        onClose={() => {
          setModal(null);
          setRealisasiPresetRab(null);
        }}
        error={error}
        sumberDanaOptions={sumberDanaOptions}
        anggaranItems={anggaranItems}
        presetRab={realisasiPresetRab}
        onSave={(input) => {
          const created = createRealisasi({
            ...input,
            proyekId: proyek.id,
            pencatat: actor.nama,
          });
          createApproval({
            tipe: "realisasi",
            objekId: created.id,
            judul: `Realisasi: ${input.uraian}`,
            ringkasan: `Realisasi Rp${input.nominal.toLocaleString("id-ID")} oleh ${actor.nama}.`,
            pemohon: actor.nama,
          });
          logAudit({
            aktor: actor.nama,
            role,
            aksi: "Mencatat realisasi",
            entitas: "Realisasi",
            entitasId: proyek.id,
            detail: input.uraian,
          });
          setError("");
          setRealisasiPresetRab(null);
          setModal(null);
          refresh();
          toast("Realisasi dicatat dan menunggu verifikasi.", "success");
        }}
      />

      <SumberDanaModal
        key={`sumber-dana-${modal ?? "closed"}-${sumberDanaDonasiId}-${sumberDanaRabId}`}
        open={modal === "sumberDana"}
        onClose={() => {
          setModal(null);
          setSumberDanaRabId("");
        }}
        donations={masterDonasi}
        anggaranItems={anggaranItems}
        initialDonasiId={sumberDanaDonasiId}
        initialRabId={sumberDanaRabId}
        onSave={(input) => {
          const created = createAlokasi({
            donasiId: input.donasiId,
            proyekId: proyek.id,
            nominal: input.nominal,
            persenDariDonasi: input.persenDariDonasi,
            catatan: input.catatan,
            dibuatOleh: actor.nama,
          });
          createAlokasiItem({
            alokasiId: created.id,
            anggaranItemId: input.anggaranItemId,
            nominal: input.nominal,
          });
          const rab = anggaranItems.find(
            (item) => item.id === input.anggaranItemId,
          );
          createApproval({
            tipe: "alokasi",
            objekId: created.id,
            judul: `Alokasi ${input.donasiId.toUpperCase()}`,
            ringkasan: `Alokasi Rp${input.nominal.toLocaleString("id-ID")}${
              input.persenDariDonasi ? ` (${input.persenDariDonasi}% dari donasi)` : ""
            } ke ${proyek.judul}${rab ? ` untuk RAB ${rab.uraian}` : ""}.`,
            pemohon: actor.nama,
          });
          logAudit({
            aktor: actor.nama,
            role,
            aksi: "Menautkan sumber dana",
            entitas: "Alokasi",
            entitasId: created.id,
            detail: `Donasi ${input.donasiId} (${input.persenDariDonasi ?? "-"}%) ke ${proyek.judul}${rab ? ` untuk RAB ${rab.uraian}` : ""}.`,
          });
          setSumberDanaRabId("");
          setModal(null);
          refresh();
          toast("Sumber dana ditautkan dan diajukan ke Pengurus.", "success");
        }}
      />

      <ProgresModal
        key={`progres-${modal ?? "closed"}`}
        open={modal === "progres"}
        onClose={() => setModal(null)}
        initial={proyek.progress ?? 0}
        onSave={(input) => {
          createProgres({
            ...input,
            proyekId: proyek.id,
            pembuat: actor.nama,
          });
          logAudit({
            aktor: actor.nama,
            role,
            aksi: "Memperbarui progres",
            entitas: "Proyek",
            entitasId: proyek.id,
            detail: `Progres ${input.persen}% — ${input.catatan}`,
          });
          setModal(null);
          refresh();
          toast("Progres diperbarui.", "success");
        }}
      />

      <PenerimaModal
        key={`penerima-${modal ?? "closed"}`}
        open={modal === "penerima"}
        onClose={() => setModal(null)}
        onSave={(input) => {
          createPenerima({ ...input, proyekId: proyek.id });
          logAudit({
            aktor: actor.nama,
            role,
            aksi: "Menambah penerima manfaat",
            entitas: "Penerima manfaat",
            entitasId: proyek.id,
            detail: input.nama,
          });
          setModal(null);
          refresh();
          toast("Penerima manfaat ditambahkan.", "success");
        }}
      />

      <DokumenModal
        key={`dokumen-${modal ?? "closed"}-${dokumenPresetJenis}`}
        open={modal === "dokumen"}
        initialJenis={dokumenPresetJenis}
        onClose={() => {
          setModal(null);
          setDokumenPresetJenis("dokumentasi");
        }}
        onSave={(input) => {
          createDokumen({
            ...input,
            proyekId: proyek.id,
            diunggahOleh: actor.nama,
          });
          if (input.jenis === "laporan") {
            updateProyekStatus(proyek.id, "laporan_diajukan");
            createApproval({
              tipe: "laporan",
              objekId: proyek.id,
              judul: `Laporan akhir: ${proyek.judul}`,
              ringkasan: `Laporan akhir ${input.nama} diunggah untuk ditinjau.`,
              pemohon: actor.nama,
            });
          }
          logAudit({
            aktor: actor.nama,
            role,
            aksi: "Mengunggah dokumen",
            entitas: "Dokumen",
            entitasId: proyek.id,
            detail: `${input.jenis}: ${input.nama}`,
          });
          setModal(null);
          refresh();
          toast(
            input.jenis === "laporan"
              ? "Laporan diajukan ke Pengurus."
              : "Dokumen diunggah.",
            "success",
          );
        }}
      />

      <Modal
        key={`pic-${modal ?? "closed"}`}
        open={modal === "pic"}
        onClose={() => setModal(null)}
        title="Tugaskan PIC"
        description="PIC bertanggung jawab atas progres dan laporan proyek."
      >
        <PicForm
          options={picOptions}
          onCancel={() => setModal(null)}
          onSave={(picId) => {
            setPicProyek(proyek.id, picId);
            logAudit({
              aktor: actor.nama,
              role,
              aksi: "Menugaskan PIC",
              entitas: "Proyek",
              entitasId: proyek.id,
              detail: `${picOptions.find((item) => item.id === picId)?.nama ?? picId} ditugaskan.`,
            });
            setModal(null);
            refresh();
            toast("PIC ditugaskan.", "success");
          }}
        />
      </Modal>

      {selectedApproval ? (
        <ApprovalModal
          isOpen
          title={`Tinjau: ${selectedApproval.judul}`}
          itemDescription={selectedApproval.ringkasan}
          onClose={() => setSelectedApproval(null)}
          onConfirm={handleApproval}
        />
      ) : null}
    </div>
  );
}

function BudgetModal({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (input: {
    kategori: string;
    uraian: string;
    volume: number;
    satuan: string;
    hargaSatuan: number;
    total: number;
  }) => void;
}) {
  const [kategori, setKategori] = useState("Operasional");
  const [uraian, setUraian] = useState("");
  const [volume, setVolume] = useState("1");
  const [satuan, setSatuan] = useState("paket");
  const [hargaSatuan, setHargaSatuan] = useState("");
  const [error, setError] = useState("");

  return (
    <Modal open={open} onClose={onClose} title="Tambah item anggaran">
      <div className="space-y-3">
        <Input
          label="Kategori"
          value={kategori}
          onChange={(e) => setKategori(e.target.value)}
        />
        <Input
          label="Uraian"
          value={uraian}
          onChange={(e) => setUraian(e.target.value)}
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Volume"
            type="number"
            min={1}
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
          />
          <Input
            label="Satuan"
            value={satuan}
            onChange={(e) => setSatuan(e.target.value)}
          />
        </div>
        <Input
          label="Harga satuan (Rp)"
          type="number"
          min={0}
          value={hargaSatuan}
          onChange={(e) => setHargaSatuan(e.target.value)}
          error={error}
        />
        <p className="text-xs text-neutral-600">
          Total:{" "}
          {formatRupiah((Number(volume) || 0) * (Number(hargaSatuan) || 0))}.
          Penambahan item akan diajukan ke Pengurus.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button
            onClick={() => {
              if (!uraian.trim() || Number(hargaSatuan) <= 0) {
                setError("Uraian dan harga satuan wajib diisi.");
                return;
              }
              onSave({
                kategori,
                uraian: uraian.trim(),
                volume: Number(volume) || 1,
                satuan,
                hargaSatuan: Number(hargaSatuan),
                total: (Number(volume) || 1) * Number(hargaSatuan),
              });
              setUraian("");
              setHargaSatuan("");
              setError("");
            }}
          >
            Simpan & ajukan
          </Button>
        </div>
      </div>
    </Modal>
  );
}

type SumberDanaOption = SumberDanaAnggaran & {
  anggaranItemId: string;
  anggaranUraian: string;
  anggaranKategori: string;
};

function SumberDanaModal({
  open,
  onClose,
  onSave,
  donations,
  anggaranItems,
  initialDonasiId,
  initialRabId,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (input: {
    donasiId: string;
    anggaranItemId: string;
    nominal: number;
    persenDariDonasi?: number;
    catatan?: string;
  }) => void;
  donations: {
    donasi: Donasi;
    donaturNama: string;
    sisa: number;
    untukProyek: boolean;
  }[];
  anggaranItems: AnggaranItem[];
  initialDonasiId?: string;
  initialRabId?: string;
}) {
  const [donasiId, setDonasiId] = useState(
    initialDonasiId || donations[0]?.donasi.id || "",
  );
  const [anggaranItemId, setAnggaranItemId] = useState(
    initialRabId || anggaranItems[0]?.id || "",
  );
  const [persen, setPersen] = useState("");
  const [nominal, setNominal] = useState("");
  const [catatan, setCatatan] = useState("");
  const [localError, setLocalError] = useState("");
  const selectedDonasi = donations.find((row) => row.donasi.id === donasiId);
  const selectedRab = anggaranItems.find((item) => item.id === anggaranItemId);
  const sisaDonasi = selectedDonasi?.sisa ?? 0;
  const totalDonasiNominal = selectedDonasi?.donasi.nominal ?? 0;
  const sisaPersenDonasi =
    totalDonasiNominal > 0
      ? Math.round((sisaDonasi / totalDonasiNominal) * 100)
      : 0;
  const sisaRab = anggaranItemId ? sisaAnggaranItem(anggaranItemId) : 0;
  const maxNominal = Math.min(sisaDonasi, sisaRab);
  const tidakBisa = donations.length === 0 || anggaranItems.length === 0;

  const applyPct = (pct: number) => {
    if (!selectedDonasi || totalDonasiNominal <= 0) return;
    const rawNominal = Math.round((totalDonasiNominal * pct) / 100);
    const clamped = Math.min(rawNominal, maxNominal);
    const actualPct = Math.round((clamped / totalDonasiNominal) * 100);
    setPersen(String(actualPct));
    setNominal(String(clamped));
    if (selectedDonasi.donasi.klasifikasi === "terikat" && actualPct < 100) {
      setCatatan(
        `Alokasi parsial ${actualPct}% dari dana terikat; sisa ${Math.max(sisaPersenDonasi - actualPct, 0)}% tetap tersedia untuk proyek lain.`,
      );
    }
    setLocalError("");
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tautkan sumber dana"
      description="Pilih donasi dari master dan item RAB. Dana terikat dapat dialokasikan sebagian (mis. 30%)."
    >
      <div className="space-y-3">
        {donations.length === 0 ? (
          <Alert tone="warning" title="Tidak ada dana siap dialokasikan">
            Semua donasi terverifikasi sudah dialokasikan atau belum tersedia.
          </Alert>
        ) : null}
        {anggaranItems.length === 0 ? (
          <Alert tone="warning" title="Proyek belum memiliki RAB">
            Tambahkan item RAB terlebih dahulu agar dana bisa ditautkan.
          </Alert>
        ) : null}
        {!tidakBisa ? (
          <>
            <Select
              label="Donasi (master)"
              value={donasiId}
              onChange={(event) => {
                setDonasiId(event.target.value);
                setNominal("");
                setPersen("");
              }}
            >
              {donations.map((row) => (
                <option key={row.donasi.id} value={row.donasi.id}>
                  {row.donasi.id.toUpperCase()} · {row.donaturNama} (
                  {fundClassMeta[row.donasi.klasifikasi].label}) · sisa{" "}
                  {donasiSisaPersen(row.donasi.id)}% ({formatRupiah(row.sisa)})
                  {row.untukProyek ? " · proyek ini" : ""}
                </option>
              ))}
            </Select>
            <Select
              label="Item RAB"
              value={anggaranItemId}
              onChange={(event) => {
                setAnggaranItemId(event.target.value);
                setNominal("");
                setPersen("");
              }}
            >
              {anggaranItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.kategori} — {item.uraian} · sisa{" "}
                  {formatRupiah(sisaAnggaranItem(item.id))}
                </option>
              ))}
            </Select>

            {selectedDonasi?.donasi.klasifikasi === "terikat" ? (
              <Alert tone="info" title="Dana terikat — mendukung alokasi parsial">
                Anda tidak wajib menugaskan 100% dana terikat ke satu proyek.
                Pilih porsi persentase (mis. 30%) agar sisa dana tetap tercatat
                untuk proyek relevan lainnya.
              </Alert>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-neutral-600">Porsi cepat:</span>
              {[25, 30, 50, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  disabled={pct > sisaPersenDonasi}
                  onClick={() => applyPct(pct)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    Number(persen) === pct
                      ? "bg-primary-700 text-neutral-0"
                      : "border border-neutral-100 bg-neutral-50 text-primary-900 hover:border-primary-500 disabled:opacity-40"
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Persentase dari donasi (%)"
                type="number"
                min={1}
                max={sisaPersenDonasi || 100}
                value={persen}
                onChange={(event) => applyPct(Number(event.target.value) || 0)}
                helperText={`Sisa donasi: ${sisaPersenDonasi}%`}
              />
              <Input
                label="Nominal (Rp)"
                type="number"
                min={0}
                value={nominal}
                onChange={(event) => {
                  const raw = event.target.value;
                  setNominal(raw);
                  const num = Number(raw) || 0;
                  if (totalDonasiNominal > 0) {
                    setPersen(String(Math.round((num / totalDonasiNominal) * 100)));
                  }
                }}
                helperText={`Maks. ${formatRupiah(maxNominal)}`}
                error={localError}
              />
            </div>

            <Input
              label="Catatan alokasi (opsional)"
              value={catatan}
              onChange={(event) => setCatatan(event.target.value)}
              placeholder="Contoh: 30% dana terikat untuk tahap awal"
            />

            {selectedRab ? (
              <p className="text-xs text-neutral-600">
                Dana akan tercatat sebagai sumber dana RAB{" "}
                <span className="font-medium text-primary-900">
                  {selectedRab.uraian}
                </span>
                .
              </p>
            ) : null}
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={onClose}>
                Batal
              </Button>
              <Button
                onClick={() => {
                  const value = Number(nominal);
                  if (!donasiId || !anggaranItemId || value <= 0) {
                    setLocalError("Pilih donasi, item RAB, dan nominal valid.");
                    return;
                  }
                  if (value > sisaDonasi) {
                    setLocalError("Nominal melebihi sisa donasi.");
                    return;
                  }
                  if (value > sisaRab) {
                    setLocalError("Nominal melebihi sisa item RAB.");
                    return;
                  }
                  onSave({
                    donasiId,
                    anggaranItemId,
                    nominal: value,
                    persenDariDonasi:
                      totalDonasiNominal > 0
                        ? Math.round((value / totalDonasiNominal) * 100)
                        : undefined,
                    catatan: catatan.trim() || undefined,
                  });
                  setLocalError("");
                  setNominal("");
                  setPersen("");
                  setCatatan("");
                }}
              >
                Tautkan dana
              </Button>
            </div>
          </>
        ) : (
          <div className="flex justify-end">
            <Button variant="ghost" onClick={onClose}>
              Tutup
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}

function RealisasiModal({
  open,
  onClose,
  onSave,
  error,
  sumberDanaOptions,
  anggaranItems,
  presetRab,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (input: {
    tanggal: string;
    nominal: number;
    kategori: string;
    penerima: string;
    uraian: string;
    buktiNama: string;
    anggaranItemId?: string;
    alokasiItemId?: string;
  }) => void;
  error?: string;
  sumberDanaOptions: SumberDanaOption[];
  anggaranItems: AnggaranItem[];
  presetRab?: AnggaranItem | null;
}) {
  const matchingSources = presetRab
    ? sumberDanaOptions.filter((item) => item.anggaranItemId === presetRab.id)
    : sumberDanaOptions;
  const effectiveSources =
    matchingSources.length > 0 ? matchingSources : sumberDanaOptions;

  const [tanggal, setTanggal] = useState(demoToday);
  const [anggaranItemId, setAnggaranItemId] = useState(
    presetRab?.id ?? effectiveSources[0]?.anggaranItemId ?? anggaranItems[0]?.id ?? "",
  );
  const [nominal, setNominal] = useState("");
  const [kategori, setKategori] = useState(presetRab?.kategori ?? "Operasional");
  const [penerima, setPenerima] = useState("");
  const [uraian, setUraian] = useState(
    presetRab ? `Realisasi ${presetRab.uraian}` : "",
  );
  const [bukti, setBukti] = useState("");
  const [alokasiItemId, setAlokasiItemId] = useState(
    matchingSources[0]?.alokasiItemId ??
      (presetRab ? "" : effectiveSources[0]?.alokasiItemId ?? ""),
  );
  const [localError, setLocalError] = useState("");
  const selected = sumberDanaOptions.find(
    (item) => item.alokasiItemId === alokasiItemId,
  );
  const selectedRab = anggaranItems.find((item) => item.id === anggaranItemId);
  const sisa = selected ? sisaAlokasiItem(selected.alokasiItemId) : 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={presetRab ? `Catat realisasi — ${presetRab.uraian}` : "Catat realisasi"}
      description={
        presetRab
          ? `Shortcut dari pos RAB ${presetRab.kategori} · total RAB ${formatRupiah(presetRab.total)}`
          : undefined
      }
    >
      <div className="space-y-3">
        <Input
          label="Tanggal"
          type="date"
          value={tanggal}
          onChange={(e) => setTanggal(e.target.value)}
        />
        {anggaranItems.length > 0 ? (
          <Select
            label="Pos Anggaran (RAB)"
            value={anggaranItemId}
            onChange={(e) => {
              const nextRabId = e.target.value;
              setAnggaranItemId(nextRabId);
              const foundRab = anggaranItems.find((item) => item.id === nextRabId);
              if (foundRab) {
                setKategori(foundRab.kategori);
              }
              const matchedSource = sumberDanaOptions.find(
                (item) => item.anggaranItemId === nextRabId,
              );
              setAlokasiItemId(matchedSource?.alokasiItemId ?? "");
            }}
          >
            <option value="">Tanpa pos RAB spesifik</option>
            {anggaranItems.map((item) => (
              <option key={item.id} value={item.id}>
                {item.kategori} — {item.uraian} ({formatRupiah(item.total)})
              </option>
            ))}
          </Select>
        ) : null}
        {sumberDanaOptions.length > 0 ? (
          <div className="space-y-1.5">
            <Select
              label="Sumber dana terhubung"
              value={alokasiItemId}
              onChange={(e) => setAlokasiItemId(e.target.value)}
            >
              <option value="">Tanpa tautan sumber dana spesifik</option>
              {sumberDanaOptions.map((item) => (
                <option key={item.alokasiItemId} value={item.alokasiItemId}>
                  {item.anggaranKategori} — {item.anggaranUraian} ·{" "}
                  {item.donaturNama} · sisa {formatRupiah(item.sisa)}
                </option>
              ))}
            </Select>
            <p className="text-xs text-neutral-600">
              {selected
                ? `Donatur ${selected.donaturNama} · ${fundClassMeta[selected.klasifikasi].label} · sisa alokasi ${formatRupiah(sisa)}`
                : "Pilih sumber dana jika ingin ditelusuri langsung hingga donatur."}
            </p>
          </div>
        ) : (
          <Alert tone="warning" title="Belum ada sumber dana disetujui">
            Proyek ini belum memiliki alokasi dana disetujui. Realisasi tetap
            dapat dicatat pada pos RAB terkait.
          </Alert>
        )}
        <Input
          label="Nominal (Rp)"
          type="number"
          min={0}
          value={nominal}
          onChange={(e) => setNominal(e.target.value)}
          error={error || localError}
          helperText={
            selected
              ? `Maksimal sisa sumber dana: ${formatRupiah(sisa)}`
              : selectedRab
                ? `Total pos RAB: ${formatRupiah(selectedRab.total)}`
                : undefined
          }
        />
        <Input
          label="Kategori"
          value={kategori}
          onChange={(e) => setKategori(e.target.value)}
        />
        <Input
          label="Penerima"
          value={penerima}
          onChange={(e) => setPenerima(e.target.value)}
        />
        <Input
          label="Uraian"
          value={uraian}
          onChange={(e) => setUraian(e.target.value)}
        />
        <div>
          <label className="block text-sm font-medium text-primary-900">
            Bukti transaksi
          </label>
          <input
            type="file"
            className="mt-1 block w-full rounded-xl border border-neutral-500 p-2 text-sm"
            onChange={(e) => setBukti(e.target.files?.[0]?.name ?? "")}
          />
          <p className="mt-1 text-xs text-neutral-600">
            Demo: file tidak diunggah, hanya nama yang dicatat.
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button
            onClick={() => {
              if (Number(nominal) <= 0 || !uraian.trim() || !penerima.trim()) {
                setLocalError("Nominal, penerima, dan uraian wajib diisi.");
                return;
              }
              if (selected && Number(nominal) > sisa) {
                setLocalError(
                  `Nominal melebihi sisa sumber dana (${formatRupiah(sisa)}).`,
                );
                return;
              }
              onSave({
                tanggal,
                nominal: Number(nominal),
                kategori,
                penerima: penerima.trim(),
                uraian: uraian.trim(),
                buktiNama: bukti || "bukti-belum-diunggah.pdf",
                anggaranItemId: anggaranItemId || undefined,
                alokasiItemId: alokasiItemId || undefined,
              });
              setLocalError("");
              setNominal("");
              setPenerima("");
              setUraian("");
              setBukti("");
            }}
          >
            Simpan
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function ProgresModal({
  open,
  onClose,
  onSave,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  initial: number;
  onSave: (input: {
    persen: number;
    status: ProjectStatus;
    catatan: string;
    kendala?: string;
  }) => void;
}) {
  const [persen, setPersen] = useState(String(initial));
  const [status, setStatus] = useState<ProjectStatus>("berjalan");
  const [catatan, setCatatan] = useState("");
  const [kendala, setKendala] = useState("");
  const [error, setError] = useState("");

  return (
    <Modal open={open} onClose={onClose} title="Perbarui progres">
      <div className="space-y-3">
        <Input
          label="Persentase selesai"
          type="number"
          min={0}
          max={100}
          value={persen}
          onChange={(e) => setPersen(e.target.value)}
        />
        <Select
          label="Status proyek"
          value={status}
          onChange={(e) => setStatus(e.target.value as ProjectStatus)}
        >
          {progressStatuses.map((item) => (
            <option key={item} value={item}>
              {projectStatusMeta[item].label}
            </option>
          ))}
        </Select>
        <Textarea
          label="Catatan progres"
          rows={3}
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
          error={error}
        />
        <Textarea
          label="Kendala (opsional)"
          rows={2}
          value={kendala}
          onChange={(e) => setKendala(e.target.value)}
        />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button
            onClick={() => {
              const value = Number(persen);
              if (value < 0 || value > 100 || !catatan.trim()) {
                setError("Persentase 0-100 dan catatan wajib diisi.");
                return;
              }
              onSave({
                persen: value,
                status,
                catatan: catatan.trim(),
                kendala: kendala.trim() || undefined,
              });
              setCatatan("");
              setKendala("");
              setError("");
            }}
          >
            Simpan
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function PenerimaModal({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (input: {
    nama: string;
    kategori: string;
    lokasi: string;
    kontak?: string;
    catatan?: string;
  }) => void;
}) {
  const [nama, setNama] = useState("");
  const [kategori, setKategori] = useState("Anak asuh");
  const [lokasi, setLokasi] = useState("");
  const [kontak, setKontak] = useState("");
  const [catatan, setCatatan] = useState("");
  const [error, setError] = useState("");

  return (
    <Modal open={open} onClose={onClose} title="Tambah penerima manfaat">
      <div className="space-y-3">
        <Input
          label="Nama"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          error={error}
        />
        <Input
          label="Kategori"
          value={kategori}
          onChange={(e) => setKategori(e.target.value)}
        />
        <Input
          label="Lokasi"
          value={lokasi}
          onChange={(e) => setLokasi(e.target.value)}
        />
        <Input
          label="Kontak (opsional)"
          value={kontak}
          onChange={(e) => setKontak(e.target.value)}
        />
        <Textarea
          label="Catatan (opsional)"
          rows={2}
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
        />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button
            onClick={() => {
              if (!nama.trim() || !lokasi.trim()) {
                setError("Nama dan lokasi wajib diisi.");
                return;
              }
              onSave({
                nama: nama.trim(),
                kategori,
                lokasi: lokasi.trim(),
                kontak: kontak.trim() || undefined,
                catatan: catatan.trim() || undefined,
              });
              setNama("");
              setLokasi("");
              setKontak("");
              setCatatan("");
              setError("");
            }}
          >
            Simpan
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function DokumenModal({
  open,
  onClose,
  onSave,
  initialJenis = "dokumentasi",
}: {
  open: boolean;
  onClose: () => void;
  initialJenis?: DokumenProyek["jenis"];
  onSave: (input: {
    jenis: DokumenProyek["jenis"];
    nama: string;
    ukuran: string;
  }) => void;
}) {
  const [jenis, setJenis] = useState<DokumenProyek["jenis"]>(initialJenis);
  const [nama, setNama] = useState("");
  const [ukuran, setUkuran] = useState("");
  const [error, setError] = useState("");

  return (
    <Modal open={open} onClose={onClose} title="Unggah dokumen">
      <div className="space-y-3">
        <Select
          label="Jenis dokumen"
          value={jenis}
          onChange={(e) => setJenis(e.target.value as DokumenProyek["jenis"])}
        >
          <option value="proposal">Proposal proyek</option>
          <option value="rab">RAB</option>
          <option value="bukti">Bukti transaksi</option>
          <option value="laporan">Laporan akhir</option>
          <option value="dokumentasi">Dokumentasi</option>
          <option value="lainnya">Lainnya</option>
        </Select>
        <div>
          <label className="block text-sm font-medium text-primary-900">
            Berkas
          </label>
          <input
            type="file"
            className="mt-1 block w-full rounded-xl border border-neutral-500 p-2 text-sm"
            onChange={(e) => {
              const file = e.target.files?.[0];
              setNama(file?.name ?? "");
              setUkuran(
                file ? `${Math.max(1, Math.round(file.size / 1024))} KB` : "",
              );
            }}
          />
          <p className="mt-1 text-xs text-neutral-600">
            Demo: file tidak diunggah ke server.
          </p>
        </div>
        {error ? <p className="text-xs text-danger">{error}</p> : null}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button
            onClick={() => {
              if (!nama) {
                setError("Pilih berkas terlebih dahulu.");
                return;
              }
              onSave({ jenis, nama, ukuran: ukuran || "1 KB" });
              setNama("");
              setUkuran("");
              setError("");
            }}
          >
            Unggah
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function PicForm({
  options,
  onSave,
  onCancel,
}: {
  options: { id: string; nama: string }[];
  onSave: (picId: string) => void;
  onCancel: () => void;
}) {
  const [picId, setPicId] = useState(options[0]?.id ?? "");
  return (
    <div className="space-y-3">
      <Select
        label="PIC"
        value={picId}
        onChange={(e) => setPicId(e.target.value)}
      >
        {options.map((user) => (
          <option key={user.id} value={user.id}>
            {user.nama}
          </option>
        ))}
      </Select>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>
          Batal
        </Button>
        <Button disabled={!picId} onClick={() => onSave(picId)}>
          Tugaskan
        </Button>
      </div>
    </div>
  );
}
