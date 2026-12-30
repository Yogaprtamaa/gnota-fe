"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { demoToday } from "@/lib/demo-date";
import { formatRupiah } from "@/lib/format";
import {
  donasiSisaPersen,
  sisaAlokasiItem,
  sisaAnggaranItem,
  type SumberDanaAnggaran,
} from "@/lib/keuangan";
import { fundClassMeta, projectStatusMeta } from "@/lib/status";
import type {
  AnggaranItem,
  Donasi,
  DokumenProyek,
  ProjectStatus,
} from "@/types/domain";

const progressStatuses: ProjectStatus[] = [
  "berjalan",
  "ditunda",
  "laporan_diajukan",
];

export type SumberDanaOption = SumberDanaAnggaran & {
  anggaranItemId: string;
  anggaranUraian: string;
  anggaranKategori: string;
};

export function BudgetModal({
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

export function SumberDanaModal({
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

export function RealisasiModal({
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

export function ProgresModal({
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

export function PenerimaModal({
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

export function DokumenModal({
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

export function PicForm({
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
