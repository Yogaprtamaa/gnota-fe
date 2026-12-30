"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { formatRupiah } from "@/lib/format";
import {
  donasiSisa,
  donasiSisaPersen,
  sisaAnggaranItem,
  totalKomitmenAnggaran,
} from "@/lib/keuangan";
import { fundClassMeta } from "@/lib/status";
import { listAnggaran, totalAnggaran } from "@/mocks/anggaran";
import type { FundClass } from "@/types/domain";

export function AlokasiModal({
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
    persenDariDonasi?: number;
    catatan?: string;
    anggaranItemId: string;
  }) => void;
  donations: {
    id: string;
    nominal: number;
    status: string;
    klasifikasi: FundClass;
    donaturNama: string;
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
  const [persen, setPersen] = useState("");
  const [nominal, setNominal] = useState("");
  const [catatan, setCatatan] = useState("");
  const [localError, setLocalError] = useState("");

  const selectedDonasi = available.find((item) => item.id === donasiId);
  const sisa = donasiId ? donasiSisa(donasiId) : 0;
  const sisaPersen = donasiId ? donasiSisaPersen(donasiId) : 0;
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

  const applyPct = (pct: number) => {
    if (!selectedDonasi || selectedDonasi.nominal <= 0) return;
    const rawNominal = Math.round((selectedDonasi.nominal * pct) / 100);
    const maxAllowed = anggaranItemId ? Math.min(sisa, sisaRab) : sisa;
    const clamped = Math.min(rawNominal, maxAllowed);
    const actualPct = Math.round((clamped / selectedDonasi.nominal) * 100);
    setPersen(String(actualPct));
    setNominal(String(clamped));
    if (selectedDonasi.klasifikasi === "terikat" && actualPct < 100) {
      setCatatan(
        `Alokasi parsial ${actualPct}% dari dana terikat; sisa ${Math.max(sisaPersen - actualPct, 0)}% tersedia untuk proyek lain.`,
      );
    }
    setLocalError("");
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ajukan alokasi dana"
      description="Mendukung alokasi parsial (mis. 30% dana terikat) agar dana dapat didistribusikan secara fleksibel."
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
            setPersen("");
          }}
        >
          {available.length === 0 ? (
            <option value="">Tidak ada donasi tersedia</option>
          ) : null}
          {available.map((item) => (
            <option key={item.id} value={item.id}>
              {item.id.toUpperCase()} · {item.donaturNama} (
              {fundClassMeta[item.klasifikasi].label}) · sisa{" "}
              {donasiSisaPersen(item.id)}% ({formatRupiah(donasiSisa(item.id))})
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
            setPersen("");
          }}
        >
          {proyekOptions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.judul}
            </option>
          ))}
        </Select>
        {anggaranItems.length > 0 ? (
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
        ) : (
          <Alert tone="info" title="Proyek belum memiliki RAB">
            Alokasi tetap dapat diajukan di tingkat proyek.
          </Alert>
        )}

        {selectedDonasi?.klasifikasi === "terikat" ? (
          <Alert tone="info" title="Alokasi parsial dana terikat">
            Dana terikat dapat dialokasikan sebagian (mis. 30%) sesuai porsi
            yang disepakati; sisa saldo tetap bisa ditugaskan ke proyek lain.
          </Alert>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-neutral-600">Porsi cepat:</span>
          {[25, 30, 50, 100].map((pct) => (
            <button
              key={pct}
              type="button"
              disabled={pct > sisaPersen}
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
            label="Persentase (%)"
            type="number"
            min={1}
            max={sisaPersen || 100}
            value={persen}
            onChange={(event) => applyPct(Number(event.target.value) || 0)}
            helperText={`Tersedia maks. ${sisaPersen}%`}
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
              if (selectedDonasi && selectedDonasi.nominal > 0) {
                setPersen(
                  String(Math.round((num / selectedDonasi.nominal) * 100)),
                );
              }
            }}
            helperText={
              selectedRab
                ? `Sisa donasi ${formatRupiah(sisa)} · sisa RAB ${formatRupiah(sisaRab)}`
                : `Sisa donasi: ${formatRupiah(sisa)}`
            }
            error={error || localError}
          />
        </div>

        <Input
          label="Catatan (opsional)"
          value={catatan}
          onChange={(event) => setCatatan(event.target.value)}
          placeholder="Mis. 30% dana terikat untuk tahap awal"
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
                persenDariDonasi:
                  selectedDonasi && selectedDonasi.nominal > 0
                    ? Math.round((value / selectedDonasi.nominal) * 100)
                    : undefined,
                catatan: catatan.trim() || undefined,
                anggaranItemId,
              });
              setLocalError("");
              setNominal("");
              setPersen("");
              setCatatan("");
            }}
          >
            Ajukan
          </Button>
        </div>
      </div>
    </Modal>
  );
}
