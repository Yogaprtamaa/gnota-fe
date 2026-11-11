"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Donatur, DonorType } from "@/types/domain";

export type DonaturFormValues = Omit<Donatur, "id" | "createdAt">;

export type DonaturFormProps = {
  initial?: Donatur;
  onSubmit: (values: DonaturFormValues) => void;
  onCancel?: () => void;
};

type FormErrors = {
  nama?: string;
  kontak?: string;
};

export function DonaturForm({ initial, onSubmit, onCancel }: DonaturFormProps) {
  const [nama, setNama] = useState(initial?.nama ?? "");
  const [tipe, setTipe] = useState<DonorType>(initial?.tipe ?? "perorangan");
  const [kontak, setKontak] = useState(initial?.kontak ?? "");
  const [alamat, setAlamat] = useState(initial?.alamat ?? "");
  const [anonim, setAnonim] = useState(initial?.anonim ?? false);
  const [catatan, setCatatan] = useState(initial?.catatan ?? "");
  const [errors, setErrors] = useState<FormErrors>({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};

    if (!nama.trim()) nextErrors.nama = "Nama wajib diisi.";
    if (!anonim && !kontak.trim()) {
      nextErrors.kontak = "Kontak wajib diisi, atau tandai sebagai anonim.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      nama: nama.trim(),
      tipe,
      kontak: anonim ? "-" : kontak.trim(),
      anonim,
      alamat: alamat.trim() || undefined,
      catatan: catatan.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Card>
        <CardContent className="space-y-4">
          <Input
            label="Nama / organisasi"
            value={nama}
            onChange={(event) => setNama(event.target.value)}
            placeholder="Contoh: PT Sinar Abadi"
            error={errors.nama}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Tipe donatur"
              value={tipe}
              onChange={(event) => setTipe(event.target.value as DonorType)}
            >
              <option value="perorangan">Perorangan</option>
              <option value="lembaga">Lembaga</option>
            </Select>
            <Input
              label="Kontak"
              value={kontak}
              onChange={(event) => setKontak(event.target.value)}
              placeholder="Email atau nomor telepon"
              disabled={anonim}
              error={errors.kontak}
              helperText={anonim ? "Kontak disembunyikan untuk donatur anonim." : undefined}
            />
          </div>

          <Input
            label="Alamat (opsional)"
            value={alamat}
            onChange={(event) => setAlamat(event.target.value)}
            placeholder="Kota / alamat singkat"
          />

          <Textarea
            label="Catatan (opsional)"
            value={catatan}
            onChange={(event) => setCatatan(event.target.value)}
            placeholder="Contoh: donatur tetap program pendidikan"
            rows={3}
          />

          <Checkbox
            label="Tampilkan sebagai anonim (Hamba Allah)"
            checked={anonim}
            onChange={(event) => setAnonim(event.target.checked)}
          />
        </CardContent>
      </Card>

      <div className="mt-4 flex justify-end gap-2">
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Batal
          </Button>
        ) : null}
        <Button type="submit">
          {initial ? "Simpan perubahan" : "Tambah donatur"}
        </Button>
      </div>
    </form>
  );
}
