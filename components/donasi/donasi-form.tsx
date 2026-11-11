"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRole } from "@/components/layout/role-context";
import { can } from "@/lib/permissions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { formatRupiah } from "@/lib/format";
import { fundClassMeta } from "@/lib/status";
import { addDonasi, listDonasi } from "@/mocks/donasi-store";
import { listDonatur } from "@/mocks/donatur-store";
import { listProyek } from "@/mocks/proyek-store";
import type { FundClass, PaymentMethod } from "@/types/domain";

type FormErrors = {
  donaturId?: string;
  nominal?: string;
  tanggal?: string;
  klasifikasi?: string;
  bukti?: string;
};

const metodeOptions: { value: PaymentMethod; label: string }[] = [
  { value: "transfer", label: "Transfer bank" },
  { value: "tunai", label: "Tunai" },
  { value: "lainnya", label: "Lainnya" },
];

import { demoToday } from "@/lib/demo-date";

const today = demoToday;

export function DonasiForm() {
  const router = useRouter();
  const { role } = useRole();
  const { toast } = useToast();
  const donatur = listDonatur();
  const proyek = listProyek().filter((item) =>
    ["disetujui", "ditugaskan", "berjalan", "laporan_diajukan"].includes(
      item.status,
    ),
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [donaturId, setDonaturId] = useState("");
  const [nominal, setNominal] = useState("");
  const [tanggal, setTanggal] = useState(today);
  const [metode, setMetode] = useState<PaymentMethod>("transfer");
  const [klasifikasi, setKlasifikasi] = useState<FundClass | "">("");
  const [proyekIds, setProyekIds] = useState<string[]>([]);
  const [catatan, setCatatan] = useState("");
  const [buktiNama, setBuktiNama] = useState("");

  const duplikat = useMemo(() => {
    if (!donaturId || !tanggal || Number(nominal) <= 0) return undefined;
    return listDonasi().find(
      (item) =>
        item.donaturId === donaturId &&
        item.tanggal === tanggal &&
        item.nominal === Number(nominal),
    );
  }, [donaturId, tanggal, nominal]);

  const toggleProyek = (id: string, checked: boolean) => {
    setProyekIds((current) =>
      checked ? [...current, id] : current.filter((item) => item !== id),
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    if (!donaturId) nextErrors.donaturId = "Donatur wajib dipilih.";
    if (!Number.isFinite(Number(nominal)) || Number(nominal) <= 0) {
      nextErrors.nominal = "Nominal harus lebih dari 0.";
    }
    if (!tanggal) nextErrors.tanggal = "Tanggal wajib diisi.";
    if (!klasifikasi) nextErrors.klasifikasi = "Klasifikasi dana wajib dipilih.";
    if (!buktiNama) nextErrors.bukti = "Bukti transaksi wajib diunggah.";
    if (klasifikasi === "dana_abadi" && proyekIds.length > 0) {
      nextErrors.klasifikasi = "Dana abadi tidak boleh dialokasikan ke proyek.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    window.setTimeout(() => {
      addDonasi({
        donaturId,
        nominal: Number(nominal),
        tanggal,
        metode,
        klasifikasi: klasifikasi as FundClass,
        proyekIds: klasifikasi === "dana_abadi" ? [] : proyekIds,
        catatan: catatan.trim() || undefined,
        buktiNama,
      });
      setSubmitting(false);
      toast(
        `Donasi ${formatRupiah(Number(nominal))} tercatat dan menunggu verifikasi.`,
        "success",
      );
      router.push("/donasi");
    }, 500);
  };

  if (!can.writeDonasi(role)) {
    return (
      <Alert tone="warning" title="Hanya Keuangan yang mencatat donasi">
        Sesuai pemisahan tugas, penerimaan donasi dicatat oleh role Keuangan.
        Administrator dan Pengurus hanya dapat melihat data.{" "}
        <Link href="/donasi" className="font-medium underline">
          Kembali ke daftar donasi
        </Link>
        .
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Card>
        <CardHeader>
          <CardTitle>Informasi donasi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert tone="info" title="Mode demo">
            Data disimpan di memori sesi ini saja dan hilang saat halaman dimuat
            ulang. File bukti hanya dicatat namanya.
          </Alert>

          <Select
            label="Donatur"
            value={donaturId}
            onChange={(event) => setDonaturId(event.target.value)}
            error={errors.donaturId}
          >
            <option value="" disabled>
              Pilih donatur
            </option>
            {donatur.map((item) => (
              <option key={item.id} value={item.id}>
                {item.anonim ? "Hamba Allah" : item.nama}
                {item.tipe === "lembaga" ? " (lembaga)" : ""}
              </option>
            ))}
          </Select>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              type="number"
              inputMode="numeric"
              min={1}
              step={1000}
              label="Nominal (Rp)"
              placeholder="1000000"
              value={nominal}
              onChange={(event) => setNominal(event.target.value)}
              error={errors.nominal}
            />
            <Input
              type="date"
              label="Tanggal"
              value={tanggal}
              onChange={(event) => setTanggal(event.target.value)}
              error={errors.tanggal}
            />
          </div>

          {duplikat ? (
            <Alert tone="warning" title="Kemungkinan donasi duplikat">
              Donasi dengan donatur, tanggal, dan nominal yang sama sudah
              tercatat ({duplikat.id.toUpperCase()}). Periksa kembali sebelum
              menyimpan.
            </Alert>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Metode"
              value={metode}
              onChange={(event) =>
                setMetode(event.target.value as PaymentMethod)
              }
            >
              {metodeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Select
              label="Klasifikasi dana"
              value={klasifikasi}
              onChange={(event) => {
                const value = event.target.value as FundClass | "";
                setKlasifikasi(value);
                if (value === "dana_abadi") setProyekIds([]);
              }}
              error={errors.klasifikasi}
            >
              <option value="" disabled>
                Pilih klasifikasi
              </option>
              {(Object.keys(fundClassMeta) as FundClass[]).map((key) => (
                <option key={key} value={key}>
                  {fundClassMeta[key].label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-primary-900">
              Bukti transaksi
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="mt-1 block w-full rounded-xl border border-neutral-500 p-2 text-sm"
              onChange={(event) =>
                setBuktiNama(event.target.files?.[0]?.name ?? "")
              }
            />
            {errors.bukti ? (
              <p className="mt-1 text-xs text-danger">{errors.bukti}</p>
            ) : (
              <p className="mt-1 text-xs text-neutral-600">
                PDF atau gambar, satu bukti unik per donasi.
              </p>
            )}
          </div>

          <fieldset
            disabled={klasifikasi === "dana_abadi"}
            className="space-y-2"
          >
            <legend className="text-sm font-medium text-primary-900">
              Alokasi proyek (opsional, bisa lebih dari satu)
            </legend>
            {klasifikasi === "dana_abadi" ? (
              <p className="text-xs text-warning">
                Dana abadi tidak boleh dialokasikan ke proyek.
              </p>
            ) : proyek.length === 0 ? (
              <p className="text-xs text-neutral-600">
                Belum ada proyek yang dapat dialokasikan.
              </p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {proyek.map((item) => (
                  <Checkbox
                    key={item.id}
                    label={item.judul}
                    checked={proyekIds.includes(item.id)}
                    onChange={(event) =>
                      toggleProyek(item.id, event.target.checked)
                    }
                  />
                ))}
              </div>
            )}
          </fieldset>

          <Textarea
            label="Catatan / arahan donatur"
            placeholder="Contoh: untuk beasiswa anak asuh"
            helperText="Opsional."
            value={catatan}
            onChange={(event) => setCatatan(event.target.value)}
          />
        </CardContent>
      </Card>

      <div className="mt-4 flex justify-end gap-2">
        <Button
          type="reset"
          variant="ghost"
          onClick={() => {
            setErrors({});
            setDonaturId("");
            setNominal("");
            setTanggal(today);
            setMetode("transfer");
            setKlasifikasi("");
            setProyekIds([]);
            setCatatan("");
            setBuktiNama("");
          }}
          disabled={submitting}
        >
          Reset
        </Button>
        <Button type="submit" loading={submitting}>
          Simpan donasi
        </Button>
      </div>
    </form>
  );
}
