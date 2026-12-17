"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FileText, Plus, Trash2, Wallet } from "lucide-react";
import { useRole } from "@/components/layout/role-context";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { currentActor } from "@/lib/actor";
import { demoToday } from "@/lib/demo-date";
import { formatRupiah } from "@/lib/format";
import { donasiSisa, donasiSisaPersen } from "@/lib/keuangan";
import { can } from "@/lib/permissions";
import { fundClassMeta, projectStatusMeta } from "@/lib/status";
import { createAlokasiItem } from "@/mocks/alokasi-item-store";
import { createAlokasi } from "@/mocks/alokasi-store";
import { createAnggaran } from "@/mocks/anggaran";
import { createApproval } from "@/mocks/approval-store";
import { logAudit } from "@/mocks/audit-store";
import { createDokumen } from "@/mocks/dokumen-store";
import { listDonasi } from "@/mocks/donasi-store";
import { listDonatur } from "@/mocks/donatur-store";
import {
  createProyek,
  getProyek,
  updateProyek,
} from "@/mocks/proyek-store";
import { listUsers } from "@/mocks/users-store";
import type { Proyek } from "@/types/domain";

type FormState = {
  judul: string;
  tujuan: string;
  deskripsi: string;
  lokasi: string;
  anggaran: string;
  targetMulai: string;
  targetSelesai: string;
  picId: string;
  proposalRingkasan: string;
  proposalFile: string;
  proposalUkuran: string;
  rabFile: string;
  rabUkuran: string;
};

type DraftRabRow = {
  tempId: string;
  kategori: string;
  uraian: string;
  volume: string;
  satuan: string;
  hargaSatuan: string;
};

type DraftFundRow = {
  tempId: string;
  donasiId: string;
  persen: string;
  nominal: string;
  rabTempId: string;
  catatan: string;
};

const QUICK_PERCENTS = [30, 50, 70, 100];

function initialState(proyek?: Proyek, defaultPicId?: string): FormState {
  return {
    judul: proyek?.judul ?? "",
    tujuan: proyek?.tujuan ?? "",
    deskripsi: proyek?.deskripsi ?? "",
    lokasi: proyek?.lokasi ?? "",
    anggaran: proyek ? String(proyek.anggaran) : "",
    targetMulai: proyek?.targetMulai ?? demoToday,
    targetSelesai: proyek?.targetSelesai ?? "",
    picId: proyek?.picId ?? defaultPicId ?? "",
    proposalRingkasan: proyek?.proposalRingkasan ?? "",
    proposalFile: proyek?.proposalFile ?? "",
    proposalUkuran: "",
    rabFile: "",
    rabUkuran: "",
  };
}

export function ProyekForm({ proyekId }: { proyekId?: string }) {
  const router = useRouter();
  const { role } = useRole();
  const { toast } = useToast();
  const actor = currentActor(role);
  const existing = proyekId ? getProyek(proyekId) : undefined;
  const [form, setForm] = useState<FormState>(() =>
    initialState(existing, role === "pelaksana" ? actor.id : ""),
  );
  const [rabRows, setRabRows] = useState<DraftRabRow[]>(() =>
    existing
      ? []
      : [
          {
            tempId: "rab-1",
            kategori: "Program",
            uraian: "",
            volume: "1",
            satuan: "paket",
            hargaSatuan: "",
          },
        ],
  );
  const [fundRows, setFundRows] = useState<DraftFundRow[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ajukan, setAjukan] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notFound] = useState(Boolean(proyekId && !existing));

  const canCreate = can.createProyek(role);
  const canEdit = can.editProyek(role);
  const allowed = proyekId ? canEdit : canCreate;
  const picOptions = listUsers().filter(
    (user) => user.role === "pelaksana" && user.aktif,
  );

  const donaturMap = useMemo(
    () => new Map(listDonatur().map((item) => [item.id, item])),
    [],
  );

  const availableDonations = useMemo(() => {
    return listDonasi()
      .filter(
        (item) =>
          item.status !== "tercatat" &&
          item.status !== "dikembalikan" &&
          item.klasifikasi !== "dana_abadi" &&
          donasiSisa(item.id) > 0,
      )
      .map((donasi) => {
        const donatur = donaturMap.get(donasi.donaturId);
        return {
          donasi,
          donaturNama: donatur?.anonim ? "Hamba Allah" : (donatur?.nama ?? "-"),
          sisa: donasiSisa(donasi.id),
          sisaPersen: donasiSisaPersen(donasi.id),
        };
      });
  }, [donaturMap]);

  const validRabRows = useMemo(
    () =>
      rabRows
        .map((row) => ({
          ...row,
          volumeNum: Math.max(Number(row.volume) || 0, 0),
          hargaNum: Math.max(Number(row.hargaSatuan) || 0, 0),
          total:
            Math.max(Number(row.volume) || 0, 0) *
            Math.max(Number(row.hargaSatuan) || 0, 0),
        }))
        .filter((row) => row.uraian.trim() && row.total > 0),
    [rabRows],
  );

  const totalRabDraft = useMemo(
    () => validRabRows.reduce((sum, row) => sum + row.total, 0),
    [validRabRows],
  );

  const effectiveAnggaran =
    !existing && totalRabDraft > 0
      ? Math.max(Number(form.anggaran) || 0, totalRabDraft)
      : Number(form.anggaran) || 0;

  const totalAssignedDana = useMemo(
    () => fundRows.reduce((sum, row) => sum + (Number(row.nominal) || 0), 0),
    [fundRows],
  );

  const gapDana = Math.max(effectiveAnggaran - totalAssignedDana, 0);
  const coveragePct =
    effectiveAnggaran > 0
      ? Math.min(Math.round((totalAssignedDana / effectiveAnggaran) * 100), 100)
      : 0;

  const set = (key: keyof FormState, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const addRabRow = () => {
    setRabRows((current) => [
      ...current,
      {
        tempId: `rab-${Date.now()}-${current.length + 1}`,
        kategori: "Operasional",
        uraian: "",
        volume: "1",
        satuan: "paket",
        hargaSatuan: "",
      },
    ]);
  };

  const updateRabRow = (
    tempId: string,
    key: keyof DraftRabRow,
    value: string,
  ) => {
    setRabRows((current) =>
      current.map((row) =>
        row.tempId === tempId ? { ...row, [key]: value } : row,
      ),
    );
  };

  const removeRabRow = (tempId: string) => {
    setRabRows((current) => current.filter((row) => row.tempId !== tempId));
    setFundRows((current) =>
      current.map((row) =>
        row.rabTempId === tempId ? { ...row, rabTempId: "" } : row,
      ),
    );
  };

  const addFundRow = () => {
    const first = availableDonations[0];
    if (!first) return;
    const defaultPct = first.donasi.klasifikasi === "terikat" ? 30 : 100;
    const nominal = Math.min(
      Math.round((first.donasi.nominal * defaultPct) / 100),
      first.sisa,
    );
    const actualPct =
      first.donasi.nominal > 0
        ? Math.round((nominal / first.donasi.nominal) * 100)
        : 0;
    setFundRows((current) => [
      ...current,
      {
        tempId: `fund-${Date.now()}-${current.length + 1}`,
        donasiId: first.donasi.id,
        persen: String(actualPct),
        nominal: String(nominal),
        rabTempId: validRabRows[0]?.tempId ?? "",
        catatan:
          first.donasi.klasifikasi === "terikat"
            ? `Alokasi parsial ${actualPct}% dari dana terikat.`
            : "",
      },
    ]);
  };

  const updateFundRow = (
    tempId: string,
    updater: (row: DraftFundRow) => DraftFundRow,
  ) => {
    setFundRows((current) =>
      current.map((row) => (row.tempId === tempId ? updater(row) : row)),
    );
  };

  const removeFundRow = (tempId: string) => {
    setFundRows((current) => current.filter((row) => row.tempId !== tempId));
  };

  const applyFundPercent = (tempId: string, donasiId: string, pct: number) => {
    const found = availableDonations.find((item) => item.donasi.id === donasiId);
    if (!found) return;
    const safePct = Math.max(0, Math.min(pct, found.sisaPersen));
    const nominal = Math.min(
      Math.round((found.donasi.nominal * safePct) / 100),
      found.sisa,
    );
    updateFundRow(tempId, (row) => ({
      ...row,
      persen: String(safePct),
      nominal: String(nominal),
      catatan:
        found.donasi.klasifikasi === "terikat" && safePct < 100
          ? `Alokasi parsial ${safePct}% dari dana terikat; sisa ${Math.max(found.sisaPersen - safePct, 0)}% tetap tersedia.`
          : row.catatan,
    }));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.judul.trim()) next.judul = "Judul proyek wajib diisi.";
    if (!form.tujuan.trim()) next.tujuan = "Tujuan wajib diisi.";
    if (!form.lokasi.trim()) next.lokasi = "Lokasi wajib diisi.";
    if (!form.targetSelesai) next.targetSelesai = "Target selesai wajib diisi.";
    if (effectiveAnggaran <= 0) {
      next.anggaran = "Isi pagu anggaran atau minimal satu item RAB bernilai > 0.";
    }
    if (
      form.targetMulai &&
      form.targetSelesai &&
      form.targetSelesai < form.targetMulai
    ) {
      next.targetSelesai = "Target selesai tidak boleh sebelum tanggal mulai.";
    }

    // Validate fund allocations do not exceed remaining donation balances
    const perDonation = new Map<string, number>();
    for (const row of fundRows) {
      const value = Number(row.nominal) || 0;
      if (!row.donasiId || value <= 0) {
        next.dana = "Setiap baris penugasan dana harus memilih donasi dan nominal > 0.";
        break;
      }
      perDonation.set(row.donasiId, (perDonation.get(row.donasiId) ?? 0) + value);
    }
    if (!next.dana) {
      for (const [donasiId, sum] of perDonation.entries()) {
        const sisa = donasiSisa(donasiId);
        if (sum > sisa) {
          next.dana = `Total alokasi untuk ${donasiId.toUpperCase()} (${formatRupiah(sum)}) melebihi sisa dana (${formatRupiah(sisa)}).`;
          break;
        }
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (ajukanSekarang: boolean) => {
    if (!allowed || !validate()) return;
    setSaving(true);
    const payload = {
      judul: form.judul.trim(),
      tujuan: form.tujuan.trim(),
      deskripsi: form.deskripsi.trim(),
      lokasi: form.lokasi.trim(),
      anggaran: effectiveAnggaran,
      targetMulai: form.targetMulai,
      targetSelesai: form.targetSelesai,
      picId: form.picId || undefined,
      proposalRingkasan: form.proposalRingkasan.trim() || undefined,
      proposalFile: form.proposalFile || undefined,
    };

    if (existing) {
      const perluPersetujuan = [
        "disetujui",
        "ditugaskan",
        "berjalan",
        "laporan_diajukan",
      ].includes(existing.status);
      updateProyek(existing.id, {
        ...payload,
        status:
          ajukanSekarang || perluPersetujuan
            ? "dalam_verifikasi"
            : existing.status,
      });
      if (form.proposalFile && form.proposalFile !== existing.proposalFile) {
        createDokumen({
          proyekId: existing.id,
          jenis: "proposal",
          nama: form.proposalFile,
          ukuran: form.proposalUkuran || "320 KB",
          diunggahOleh: actor.nama,
        });
      }
      if (ajukanSekarang || perluPersetujuan) {
        createApproval({
          tipe: perluPersetujuan ? "perubahan_proyek" : "proyek",
          objekId: existing.id,
          judul: existing.judul,
          ringkasan: perluPersetujuan
            ? "Perubahan data proyek setelah persetujuan; menunggu keputusan ulang."
            : "Pengajuan ulang proyek untuk persetujuan.",
          pemohon: actor.nama,
        });
      }
      logAudit({
        aktor: actor.nama,
        role,
        aksi: perluPersetujuan ? "Mengubah proyek disetujui" : "Mengubah proyek",
        entitas: "Proyek",
        entitasId: existing.id,
        detail: `${payload.judul} diperbarui${
          perluPersetujuan ? " dan diajukan sebagai revisi" : ""
        }.`,
      });
      toast(
        perluPersetujuan
          ? "Perubahan diajukan sebagai revisi untuk Pengurus."
          : "Proyek diperbarui.",
        "success",
      );
      router.push(`/proyek/${existing.id}`);
      return;
    }

    const proyek = createProyek({
      ...payload,
      status: ajukanSekarang ? "diajukan" : "draft",
      pembuat: actor.id,
    });

    // Save uploaded Proposal & RAB files (Poin 1)
    if (form.proposalFile) {
      createDokumen({
        proyekId: proyek.id,
        jenis: "proposal",
        nama: form.proposalFile,
        ukuran: form.proposalUkuran || "420 KB",
        diunggahOleh: actor.nama,
      });
    }
    if (form.rabFile) {
      createDokumen({
        proyekId: proyek.id,
        jenis: "rab",
        nama: form.rabFile,
        ukuran: form.rabUkuran || "210 KB",
        diunggahOleh: actor.nama,
      });
    }

    // Save structured RAB items (Poin 1)
    const rabIdMap = new Map<string, string>();
    for (const row of validRabRows) {
      const createdRab = createAnggaran({
        proyekId: proyek.id,
        kategori: row.kategori.trim() || "Operasional",
        uraian: row.uraian.trim(),
        volume: row.volumeNum,
        satuan: row.satuan.trim() || "paket",
        hargaSatuan: row.hargaNum,
      });
      rabIdMap.set(row.tempId, createdRab.id);
    }

    // Save systematic fund assignments, including partial % for restricted funds (Poin 2 & 3)
    for (const row of fundRows) {
      const value = Number(row.nominal);
      if (!row.donasiId || value <= 0) continue;
      const found = availableDonations.find(
        (item) => item.donasi.id === row.donasiId,
      );
      const pct =
        found && found.donasi.nominal > 0
          ? Math.round((value / found.donasi.nominal) * 100)
          : undefined;
      const createdAlokasi = createAlokasi({
        donasiId: row.donasiId,
        proyekId: proyek.id,
        nominal: value,
        persenDariDonasi: pct,
        catatan: row.catatan.trim() || undefined,
        dibuatOleh: actor.nama,
      });
      const linkedRabId = row.rabTempId ? rabIdMap.get(row.rabTempId) : undefined;
      if (linkedRabId) {
        createAlokasiItem({
          alokasiId: createdAlokasi.id,
          anggaranItemId: linkedRabId,
          nominal: value,
        });
      }
      createApproval({
        tipe: "alokasi",
        objekId: createdAlokasi.id,
        judul: `Alokasi ${row.donasiId.toUpperCase()} → ${proyek.judul}`,
        ringkasan: `Penugasan dana ${formatRupiah(value)}${pct ? ` (${pct}% dari donasi)` : ""} saat pembuatan proyek.`,
        pemohon: actor.nama,
      });
    }

    if (ajukanSekarang) {
      createApproval({
        tipe: "proyek",
        objekId: proyek.id,
        judul: proyek.judul,
        ringkasan: `Proyek baru di ${proyek.lokasi} · RAB ${formatRupiah(proyek.anggaran)}${
          totalAssignedDana > 0
            ? ` · usulan dana ${formatRupiah(totalAssignedDana)}`
            : ""
        }${form.proposalFile ? ` · proposal ${form.proposalFile}` : ""}.`,
        pemohon: actor.nama,
      });
    }

    logAudit({
      aktor: actor.nama,
      role,
      aksi: ajukanSekarang ? "Mengajukan proyek" : "Membuat proyek",
      entitas: "Proyek",
      entitasId: proyek.id,
      detail: `${proyek.judul} (${validRabRows.length} item RAB, ${fundRows.length} sumber dana) dibuat dengan status ${projectStatusMeta[proyek.status].label}.`,
    });

    toast(
      ajukanSekarang
        ? "Proyek, proposal/RAB, dan rencana dana diajukan ke Pengurus."
        : "Draft proyek disimpan.",
      "success",
    );
    router.push(`/proyek/${proyek.id}`);
  };

  if (notFound) {
    return (
      <Alert tone="danger" title="Proyek tidak ditemukan">
        Proyek yang ingin diubah tidak tersedia.
      </Alert>
    );
  }

  if (!allowed) {
    return (
      <Alert tone="warning" title="Tidak memiliki akses">
        Hanya Tim Pelaksana atau Administrator yang dapat membuat atau mengubah
        proyek.{" "}
        <Link href="/proyek" className="font-medium underline">
          Kembali ke daftar proyek
        </Link>
        .
      </Alert>
    );
  }

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        submit(ajukan);
      }}
    >
      {existing ? (
        <Alert tone="info" title="Perubahan pasca-persetujuan">
          Proyek ini berstatus{" "}
          {projectStatusMeta[existing.status].label.toLowerCase()}. Menyimpan
          perubahan akan membuat pengajuan revisi untuk Pengurus.
        </Alert>
      ) : null}

      {/* 1. Informasi Proyek */}
      <Card className="p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="font-heading text-lg font-semibold text-primary-900">
            1. Informasi Proyek
          </h2>
          <p className="text-xs text-neutral-600">
            Detail umum program/kegiatan yang diusulkan.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              label="Judul proyek"
              value={form.judul}
              onChange={(event) => set("judul", event.target.value)}
              error={errors.judul}
              placeholder="Contoh: Beasiswa Anak Asuh Angkatan 13"
            />
          </div>
          <div className="sm:col-span-2">
            <Textarea
              label="Tujuan"
              rows={2}
              value={form.tujuan}
              onChange={(event) => set("tujuan", event.target.value)}
              error={errors.tujuan}
              helperText="Satu kalimat hasil yang ingin dicapai."
            />
          </div>
          <div className="sm:col-span-2">
            <Textarea
              label="Deskripsi"
              rows={3}
              value={form.deskripsi}
              onChange={(event) => set("deskripsi", event.target.value)}
              placeholder="Ruang lingkup, kelompok sasaran, dan mekanisme pelaksanaan."
            />
          </div>
          <Input
            label="Lokasi"
            value={form.lokasi}
            onChange={(event) => set("lokasi", event.target.value)}
            error={errors.lokasi}
          />
          <Input
            label="Pagu anggaran (Rp)"
            type="number"
            min={0}
            step={100000}
            value={
              !existing && totalRabDraft > 0 && !form.anggaran
                ? String(totalRabDraft)
                : form.anggaran
            }
            onChange={(event) => set("anggaran", event.target.value)}
            error={errors.anggaran}
            helperText={
              !existing && totalRabDraft > 0
                ? `Total RAB terisi: ${formatRupiah(totalRabDraft)}`
                : "Otomatis mengikuti total RAB jika rincian diisi di bawah."
            }
          />
          <Input
            label="Target mulai"
            type="date"
            value={form.targetMulai}
            onChange={(event) => set("targetMulai", event.target.value)}
          />
          <Input
            label="Target selesai"
            type="date"
            value={form.targetSelesai}
            onChange={(event) => set("targetSelesai", event.target.value)}
            error={errors.targetSelesai}
          />
          <div className="sm:col-span-2">
            <Select
              label="Calon PIC (Tim Pelaksana)"
              value={form.picId}
              onChange={(event) => set("picId", event.target.value)}
            >
              <option value="">Belum ditentukan</option>
              {picOptions.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.nama}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      {/* 2. Space Proposal dari Tim Pelaksana (Poin 1) */}
      <Card className="p-5 sm:p-6">
        <div className="mb-4 flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
            <FileText className="size-4" aria-hidden />
          </span>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-900">
              2. Space Proposal (Tim Pelaksana)
            </h2>
            <p className="text-xs text-neutral-600">
              Ringkasan proposal kegiatan beserta lampiran berkas proposal untuk
              ditinjau Pengurus.
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <Textarea
            label="Ringkasan proposal & latar belakang"
            rows={3}
            value={form.proposalRingkasan}
            onChange={(event) => set("proposalRingkasan", event.target.value)}
            placeholder="Jelaskan urgensi kegiatan, target penerima manfaat, jadwal singkat, dan indikator keberhasilan."
          />
          <div>
            <label className="block text-sm font-medium text-primary-900">
              Berkas Proposal (PDF / DOCX)
            </label>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              className="mt-1 block w-full rounded-xl border border-neutral-500 p-2 text-sm"
              onChange={(event) => {
                const file = event.target.files?.[0];
                set("proposalFile", file?.name ?? "");
                set(
                  "proposalUkuran",
                  file ? `${Math.max(1, Math.round(file.size / 1024))} KB` : "",
                );
              }}
            />
            {form.proposalFile ? (
              <p className="mt-1.5 text-xs font-medium text-primary-700">
                Terpilih: {form.proposalFile}
                {form.proposalUkuran ? ` (${form.proposalUkuran})` : ""}
              </p>
            ) : (
              <p className="mt-1 text-xs text-neutral-600">
                Opsional saat draft; sangat disarankan sebelum diajukan ke
                Pengurus.
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* 3. Rencana Anggaran Biaya (RAB) Awal (Poin 1) */}
      {!existing ? (
        <Card className="p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-lg font-semibold text-primary-900">
                3. Rencana Anggaran Biaya (RAB)
              </h2>
              <p className="text-xs text-neutral-600">
                Susun rincian pos anggaran proyek dari tim pelaksana. Setiap pos
                nantinya terhubung ke sumber dana dan shortcut realisasi.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={addRabRow}
            >
              <Plus className="size-4" aria-hidden />
              Tambah pos RAB
            </Button>
          </div>

          <div className="space-y-3">
            {rabRows.map((row, index) => {
              const subtotal =
                (Number(row.volume) || 0) * (Number(row.hargaSatuan) || 0);
              return (
                <div
                  key={row.tempId}
                  className="rounded-2xl border border-neutral-100 bg-neutral-50 p-4"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                      Pos RAB #{index + 1}
                    </p>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold tabular-nums text-primary-900">
                        {formatRupiah(subtotal)}
                      </span>
                      {rabRows.length > 1 ? (
                        <button
                          type="button"
                          onClick={() => removeRabRow(row.tempId)}
                          className="text-xs font-medium text-danger hover:underline"
                          aria-label={`Hapus pos RAB ${index + 1}`}
                        >
                          <Trash2 className="size-4" aria-hidden />
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-3">
                      <Input
                        label="Kategori"
                        value={row.kategori}
                        onChange={(e) =>
                          updateRabRow(row.tempId, "kategori", e.target.value)
                        }
                        placeholder="Pendidikan"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <Input
                        label="Uraian"
                        value={row.uraian}
                        onChange={(e) =>
                          updateRabRow(row.tempId, "uraian", e.target.value)
                        }
                        placeholder="Contoh: Biaya sekolah 20 anak"
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <Input
                        label="Vol"
                        type="number"
                        min={1}
                        value={row.volume}
                        onChange={(e) =>
                          updateRabRow(row.tempId, "volume", e.target.value)
                        }
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Input
                        label="Satuan"
                        value={row.satuan}
                        onChange={(e) =>
                          updateRabRow(row.tempId, "satuan", e.target.value)
                        }
                        placeholder="paket"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Input
                        label="Harga satuan"
                        type="number"
                        min={0}
                        value={row.hargaSatuan}
                        onChange={(e) =>
                          updateRabRow(
                            row.tempId,
                            "hargaSatuan",
                            e.target.value,
                          )
                        }
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-primary-50 px-4 py-3">
            <span className="text-sm font-medium text-primary-900">
              Total RAB ({validRabRows.length} pos valid)
            </span>
            <span className="font-heading text-lg font-semibold tabular-nums text-primary-900">
              {formatRupiah(totalRabDraft)}
            </span>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-primary-900">
              Lampiran Berkas RAB (opsional, PDF / XLSX)
            </label>
            <input
              type="file"
              accept=".pdf,.xls,.xlsx,.csv"
              className="mt-1 block w-full rounded-xl border border-neutral-500 p-2 text-sm"
              onChange={(event) => {
                const file = event.target.files?.[0];
                set("rabFile", file?.name ?? "");
                set(
                  "rabUkuran",
                  file ? `${Math.max(1, Math.round(file.size / 1024))} KB` : "",
                );
              }}
            />
            {form.rabFile ? (
              <p className="mt-1 text-xs font-medium text-primary-700">
                Terpilih: {form.rabFile}
              </p>
            ) : null}
          </div>
        </Card>
      ) : null}

      {/* 4. Penugasan Sumber Dana Sistematik (Poin 2 & 3) */}
      {!existing ? (
        <Card className="p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                <Wallet className="size-4" aria-hidden />
              </span>
              <div>
                <h2 className="font-heading text-lg font-semibold text-primary-900">
                  4. Penugasan Sumber Dana (Sistematik &amp; Parsial)
                </h2>
                <p className="text-xs text-neutral-600">
                  Tugaskan sumber donasi secara jelas saat membuat proyek. Dana
                  terikat tidak harus 100% — dapat dialokasikan sebagian (mis.
                  30%) dan sisanya tetap tersedia untuk proyek lain.
                </p>
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={availableDonations.length === 0}
              onClick={addFundRow}
            >
              <Plus className="size-4" aria-hidden />
              Tugaskan sumber dana
            </Button>
          </div>

          {/* Funding coverage summary */}
          <div className="mb-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-neutral-100 bg-neutral-50 p-3.5">
              <p className="text-xs text-neutral-600">Kebutuhan anggaran</p>
              <p className="mt-1 font-heading text-base font-semibold tabular-nums text-primary-900">
                {formatRupiah(effectiveAnggaran)}
              </p>
            </div>
            <div className="rounded-2xl border border-neutral-100 bg-neutral-50 p-3.5">
              <p className="text-xs text-neutral-600">Dana ditugaskan</p>
              <p className="mt-1 font-heading text-base font-semibold tabular-nums text-primary-900">
                {formatRupiah(totalAssignedDana)} ({coveragePct}%)
              </p>
            </div>
            <div
              className={
                gapDana > 0
                  ? "rounded-2xl border border-warning/40 bg-warning/5 p-3.5"
                  : "rounded-2xl border border-success/30 bg-success/5 p-3.5"
              }
            >
              <p className="text-xs text-neutral-600">Sisa gap pendanaan</p>
              <p className="mt-1 font-heading text-base font-semibold tabular-nums text-primary-900">
                {gapDana > 0 ? formatRupiah(gapDana) : "Tertutup penuh"}
              </p>
            </div>
          </div>

          {errors.dana ? (
            <div className="mb-3">
              <Alert tone="danger" title="Periksa penugasan dana">
                {errors.dana}
              </Alert>
            </div>
          ) : null}

          {availableDonations.length === 0 ? (
            <Alert tone="info" title="Belum ada saldo donasi tersedia">
              Semua donasi terverifikasi sudah teralokasi. Proyek tetap bisa
              disimpan dan sumber dana ditautkan belakangan.
            </Alert>
          ) : fundRows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-500/40 p-5 text-center">
              <p className="text-sm font-medium text-primary-900">
                Belum ada sumber dana ditugaskan
              </p>
              <p className="mt-1 text-xs text-neutral-600">
                Klik &ldquo;Tugaskan sumber dana&rdquo; untuk memilih donasi
                (termasuk alokasi 30% / sebagian dari dana terikat) langsung
                saat membuat proyek.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {fundRows.map((row, idx) => {
                const selected = availableDonations.find(
                  (item) => item.donasi.id === row.donasiId,
                );
                const nominalNum = Number(row.nominal) || 0;
                const sisaSetelah = selected
                  ? Math.max(selected.sisa - nominalNum, 0)
                  : 0;
                const sisaPctSetelah =
                  selected && selected.donasi.nominal > 0
                    ? Math.round((sisaSetelah / selected.donasi.nominal) * 100)
                    : 0;

                return (
                  <div
                    key={row.tempId}
                    className="rounded-2xl border border-neutral-100 bg-neutral-50 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                          Sumber Dana #{idx + 1}
                        </span>
                        {selected ? (
                          <Badge
                            tone={
                              fundClassMeta[selected.donasi.klasifikasi].tone
                            }
                            size="sm"
                          >
                            {fundClassMeta[selected.donasi.klasifikasi].label}
                          </Badge>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFundRow(row.tempId)}
                        className="text-xs font-medium text-danger hover:underline"
                      >
                        Hapus
                      </button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <Select
                        label="Pilih donasi tersedia"
                        value={row.donasiId}
                        onChange={(e) => {
                          const nextId = e.target.value;
                          const nextDon = availableDonations.find(
                            (item) => item.donasi.id === nextId,
                          );
                          const defaultPct =
                            nextDon?.donasi.klasifikasi === "terikat"
                              ? Math.min(30, nextDon.sisaPersen)
                              : (nextDon?.sisaPersen ?? 100);
                          const nextNom = nextDon
                            ? Math.min(
                                Math.round(
                                  (nextDon.donasi.nominal * defaultPct) / 100,
                                ),
                                nextDon.sisa,
                              )
                            : 0;
                          updateFundRow(row.tempId, (prev) => ({
                            ...prev,
                            donasiId: nextId,
                            persen: String(defaultPct),
                            nominal: String(nextNom),
                          }));
                        }}
                      >
                        {availableDonations.map((item) => (
                          <option key={item.donasi.id} value={item.donasi.id}>
                            {item.donasi.id.toUpperCase()} · {item.donaturNama}{" "}
                            ({fundClassMeta[item.donasi.klasifikasi].label}) ·
                            sisa {item.sisaPersen}% ({formatRupiah(item.sisa)})
                          </option>
                        ))}
                      </Select>

                      <Select
                        label="Target pos RAB (opsional)"
                        value={row.rabTempId}
                        onChange={(e) =>
                          updateFundRow(row.tempId, (prev) => ({
                            ...prev,
                            rabTempId: e.target.value,
                          }))
                        }
                      >
                        <option value="">Alokasi tingkat proyek</option>
                        {validRabRows.map((rab) => (
                          <option key={rab.tempId} value={rab.tempId}>
                            {rab.kategori} — {rab.uraian} (
                            {formatRupiah(rab.total)})
                          </option>
                        ))}
                      </Select>
                    </div>

                    {/* Quick percentage selector — Poin 3 */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-neutral-600">
                        Porsi cepat dari total donasi:
                      </span>
                      {QUICK_PERCENTS.map((pct) => {
                        const disabled = selected
                          ? pct > selected.sisaPersen
                          : true;
                        const active = Number(row.persen) === pct;
                        return (
                          <button
                            key={pct}
                            type="button"
                            disabled={disabled}
                            onClick={() =>
                              applyFundPercent(row.tempId, row.donasiId, pct)
                            }
                            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                              active
                                ? "bg-primary-700 text-neutral-0"
                                : "border border-neutral-100 bg-neutral-0 text-primary-900 hover:border-primary-500 disabled:opacity-40"
                            }`}
                          >
                            {pct}%
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <Input
                        label="Persentase (%)"
                        type="number"
                        min={1}
                        max={selected?.sisaPersen ?? 100}
                        value={row.persen}
                        onChange={(e) =>
                          applyFundPercent(
                            row.tempId,
                            row.donasiId,
                            Number(e.target.value) || 0,
                          )
                        }
                        helperText={
                          selected
                            ? `Tersedia maks. ${selected.sisaPersen}%`
                            : undefined
                        }
                      />
                      <Input
                        label="Nominal (Rp)"
                        type="number"
                        min={0}
                        value={row.nominal}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          const pct =
                            selected && selected.donasi.nominal > 0
                              ? Math.round((val / selected.donasi.nominal) * 100)
                              : 0;
                          updateFundRow(row.tempId, (prev) => ({
                            ...prev,
                            nominal: e.target.value,
                            persen: String(pct),
                          }));
                        }}
                        helperText={
                          selected
                            ? `Sisa donasi: ${formatRupiah(selected.sisa)}`
                            : undefined
                        }
                      />
                      <Input
                        label="Catatan penugasan"
                        value={row.catatan}
                        onChange={(e) =>
                          updateFundRow(row.tempId, (prev) => ({
                            ...prev,
                            catatan: e.target.value,
                          }))
                        }
                        placeholder="Mis. 30% dana terikat tahap awal"
                      />
                    </div>

                    {selected ? (
                      <p className="text-xs text-neutral-600">
                        Setelah ditugaskan, sisa saldo{" "}
                        <span className="font-medium text-primary-900">
                          {selected.donasi.id.toUpperCase()}
                        </span>{" "}
                        menjadi{" "}
                        <span className="font-semibold text-primary-900">
                          {formatRupiah(sisaSetelah)} ({sisaPctSetelah}%)
                        </span>
                        {selected.donasi.klasifikasi === "terikat"
                          ? " dan masih bisa digunakan untuk proyek lain yang sesuai."
                          : "."}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      ) : null}

      {!existing ? (
        <Card className="p-5">
          <Checkbox
            label="Langsung ajukan ke Pengurus setelah disimpan"
            checked={ajukan}
            onChange={(event) => setAjukan(event.target.checked)}
          />
        </Card>
      ) : null}

      <div className="flex flex-wrap justify-end gap-2">
        <Link
          href={existing ? `/proyek/${existing.id}` : "/proyek"}
          className="inline-flex h-11 items-center rounded-full px-4 text-sm font-medium text-primary-700 hover:bg-primary-50"
        >
          Batal
        </Link>
        {existing ? (
          <Button type="submit" loading={saving}>
            Simpan perubahan
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="secondary"
              loading={saving && !ajukan}
              onClick={() => submit(false)}
            >
              Simpan draft
            </Button>
            <Button type="submit" loading={saving}>
              {ajukan ? "Simpan & ajukan" : "Simpan proyek"}
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
