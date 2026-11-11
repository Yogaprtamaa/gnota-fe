"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useRole } from "@/components/layout/role-context";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { currentActor } from "@/lib/actor";
import { demoToday } from "@/lib/demo-date";
import { can } from "@/lib/permissions";
import { projectStatusMeta } from "@/lib/status";
import { createApproval } from "@/mocks/approval-store";
import { logAudit } from "@/mocks/audit-store";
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
};

function initialState(proyek?: Proyek): FormState {
  return {
    judul: proyek?.judul ?? "",
    tujuan: proyek?.tujuan ?? "",
    deskripsi: proyek?.deskripsi ?? "",
    lokasi: proyek?.lokasi ?? "",
    anggaran: proyek ? String(proyek.anggaran) : "",
    targetMulai: proyek?.targetMulai ?? demoToday,
    targetSelesai: proyek?.targetSelesai ?? "",
    picId: proyek?.picId ?? "",
  };
}

export function ProyekForm({ proyekId }: { proyekId?: string }) {
  const router = useRouter();
  const { role } = useRole();
  const { toast } = useToast();
  const actor = currentActor(role);
  const existing = proyekId ? getProyek(proyekId) : undefined;
  const [form, setForm] = useState<FormState>(() => initialState(existing));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ajukan, setAjukan] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notFound] = useState(Boolean(proyekId && !existing));

  const canCreate = can.createProyek(role);
  const canEdit = can.editProyek(role);
  const allowed = proyekId ? canEdit : canCreate;
  const picOptions = listUsers().filter(
    (user) => user.role === "pelaksana" && user.aktif,
  );

  const set = (key: keyof FormState, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.judul.trim()) next.judul = "Judul proyek wajib diisi.";
    if (!form.tujuan.trim()) next.tujuan = "Tujuan wajib diisi.";
    if (!form.lokasi.trim()) next.lokasi = "Lokasi wajib diisi.";
    if (!form.targetSelesai) next.targetSelesai = "Target selesai wajib diisi.";
    if (!form.anggaran || Number(form.anggaran) <= 0) {
      next.anggaran = "Anggaran harus lebih dari nol.";
    }
    if (
      form.targetMulai &&
      form.targetSelesai &&
      form.targetSelesai < form.targetMulai
    ) {
      next.targetSelesai = "Target selesai tidak boleh sebelum tanggal mulai.";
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
      anggaran: Number(form.anggaran),
      targetMulai: form.targetMulai,
      targetSelesai: form.targetSelesai,
      picId: form.picId || undefined,
    };

    if (existing) {
      const perluPersetujuan = ["disetujui", "ditugaskan", "berjalan", "laporan_diajukan"].includes(
        existing.status,
      );
      updateProyek(existing.id, {
        ...payload,
        status: ajukanSekarang || perluPersetujuan ? "dalam_verifikasi" : existing.status,
      });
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
    if (ajukanSekarang) {
      createApproval({
        tipe: "proyek",
        objekId: proyek.id,
        judul: proyek.judul,
        ringkasan: `Proyek baru di ${proyek.lokasi} dengan anggaran Rp${proyek.anggaran.toLocaleString("id-ID")}.`,
        pemohon: actor.nama,
      });
    }
    logAudit({
      aktor: actor.nama,
      role,
      aksi: ajukanSekarang ? "Mengajukan proyek" : "Membuat proyek",
      entitas: "Proyek",
      entitasId: proyek.id,
      detail: `${proyek.judul} dibuat dengan status ${projectStatusMeta[proyek.status].label}.`,
    });
    toast(
      ajukanSekarang
        ? "Proyek diajukan ke Pengurus."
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
        Hanya Administrator yang dapat membuat atau mengubah proyek.{" "}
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

      <Card className="p-5 sm:p-6">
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
            label="Anggaran (Rp)"
            type="number"
            min={0}
            step={100000}
            value={form.anggaran}
            onChange={(event) => set("anggaran", event.target.value)}
            error={errors.anggaran}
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
              label="Calon PIC (opsional)"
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
