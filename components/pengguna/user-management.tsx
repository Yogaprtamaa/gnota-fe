"use client";

import { useMemo, useState } from "react";
import { Building2, Plus, Search, ShieldAlert } from "lucide-react";
import { useOrg } from "@/components/layout/org-context";
import { useRole } from "@/components/layout/role-context";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { currentActor } from "@/lib/actor";
import { formatTanggal } from "@/lib/format";
import { can } from "@/lib/permissions";
import { roleDescription, roleLabel } from "@/lib/status";
import { logAudit } from "@/mocks/audit-store";
import {
  createUser,
  listUsers,
  updateUser,
} from "@/mocks/users-store";
import type { Role, User } from "@/types/domain";

const roleOptions: Role[] = ["administrator", "pengurus", "pelaksana"];

export function UserManagement() {
  const { role } = useRole();
  const { org, setOrg, selectPreset, presets } = useOrg();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>(() => listUsers());
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [newRole, setNewRole] = useState<Role>("pelaksana");
  const [error, setError] = useState("");

  // Organization profile form state (Poin 9 — general / multi-yayasan)
  const [orgNama, setOrgNama] = useState(org.nama);
  const [orgSingkatan, setOrgSingkatan] = useState(org.singkatan);
  const [orgTagline, setOrgTagline] = useState(org.tagline);
  const [orgDomain, setOrgDomain] = useState(org.domainEmail);
  const [orgDeskripsi, setOrgDeskripsi] = useState(org.deskripsi);

  const allowed = can.manageUsers(role);
  const actor = currentActor(role);

  const filtered = useMemo(
    () =>
      users.filter(
        (user) =>
          user.nama.toLowerCase().includes(query.toLowerCase()) ||
          user.email.toLowerCase().includes(query.toLowerCase()),
      ),
    [users, query],
  );

  const refresh = () => setUsers(listUsers());

  const applyPreset = (presetId: string) => {
    const found = presets.find((item) => item.id === presetId);
    if (!found) return;
    selectPreset(presetId);
    setOrgNama(found.nama);
    setOrgSingkatan(found.singkatan);
    setOrgTagline(found.tagline);
    setOrgDomain(found.domainEmail);
    setOrgDeskripsi(found.deskripsi);
    toast(`Profil yayasan beralih ke ${found.nama}.`, "success");
  };

  const saveOrgProfile = () => {
    if (!orgNama.trim() || !orgSingkatan.trim()) {
      toast("Nama yayasan dan singkatan wajib diisi.", "warning");
      return;
    }
    setOrg({
      id: "custom",
      nama: orgNama.trim(),
      singkatan: orgSingkatan.trim().slice(0, 4).toUpperCase(),
      tagline: orgTagline.trim() || "Sistem Pengelolaan Donasi",
      domainEmail: orgDomain.trim() || "yayasan.or.id",
      deskripsi: orgDeskripsi.trim(),
    });
    logAudit({
      aktor: actor.nama,
      role,
      aksi: "Memperbarui profil yayasan",
      entitas: "Yayasan",
      entitasId: org.id,
      detail: `Identitas sistem diperbarui ke ${orgNama.trim()} (${orgSingkatan.trim().toUpperCase()}).`,
    });
    toast("Profil yayasan disimpan.", "success");
  };

  const handleCreate = () => {
    if (!nama.trim() || !email.includes("@")) {
      setError("Nama dan email yang valid wajib diisi.");
      return;
    }
    if (users.some((user) => user.email === email.trim())) {
      setError("Email sudah digunakan.");
      return;
    }
    createUser({ nama: nama.trim(), email: email.trim(), role: newRole });
    logAudit({
      aktor: actor.nama,
      role,
      aksi: "Membuat pengguna",
      entitas: "Pengguna",
      entitasId: email.trim(),
      detail: `${nama.trim()} dibuat dengan role ${roleLabel[newRole]}.`,
    });
    setNama("");
    setEmail("");
    setNewRole("pelaksana");
    setError("");
    setOpen(false);
    refresh();
    toast("Pengguna baru dibuat.", "success");
  };

  const handleRole = (user: User, nextRole: Role) => {
    if (!allowed || user.role === nextRole) return;
    updateUser(user.id, { role: nextRole });
    logAudit({
      aktor: actor.nama,
      role,
      aksi: "Mengubah role pengguna",
      entitas: "Pengguna",
      entitasId: user.id,
      detail: `${user.nama}: ${roleLabel[user.role]} → ${roleLabel[nextRole]}.`,
    });
    refresh();
    toast("Role pengguna diperbarui.", "success");
  };

  const handleActive = (user: User) => {
    if (!allowed) return;
    if (user.id === actor.id) {
      toast("Tidak dapat menonaktifkan akun sendiri.", "warning");
      return;
    }
    const activeAdmin = users.filter(
      (item) => item.role === "administrator" && item.aktif,
    ).length;
    if (user.aktif && user.role === "administrator" && activeAdmin <= 1) {
      toast("Minimal satu Administrator harus tetap aktif.", "danger");
      return;
    }
    updateUser(user.id, { aktif: !user.aktif });
    logAudit({
      aktor: actor.nama,
      role,
      aksi: user.aktif ? "Menonaktifkan pengguna" : "Mengaktifkan pengguna",
      entitas: "Pengguna",
      entitasId: user.id,
      detail: `${user.nama} (${roleLabel[user.role]}).`,
    });
    refresh();
    toast(
      user.aktif ? "Akun dinonaktifkan." : "Akun diaktifkan.",
      "success",
    );
  };

  return (
    <div className="space-y-6">
      {!allowed ? (
        <Alert tone="warning" title="Akses baca saja">
          Hanya Administrator yang dapat mengelola pengguna dan profil yayasan.
        </Alert>
      ) : (
        <Alert tone="info" title="Role disederhanakan & siap multi-yayasan">
          Sistem menggunakan 3 role inti (Administrator, Pengurus, Tim
          Pelaksana) agar ringan dikelola dalam 2–3 bulan. Identitas yayasan
          dapat diganti kapan saja untuk yayasan lain.
        </Alert>
      )}

      {/* Profil Yayasan (Poin 9 — Generalisasi multi-yayasan) */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
              <Building2 className="size-5" aria-hidden />
            </span>
            <div>
              <h2 className="font-heading text-lg font-semibold text-primary-900">
                Profil Yayasan (Konfigurasi General)
              </h2>
              <p className="mt-0.5 text-sm text-neutral-600">
                Ganti identitas lembaga atau coba preset yayasan lain untuk
                membuktikan fleksibilitas sistem.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => (
              <Button
                key={preset.id}
                size="sm"
                variant={org.nama === preset.nama ? "primary" : "secondary"}
                disabled={!allowed}
                onClick={() => applyPreset(preset.id)}
              >
                {preset.nama}
              </Button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Input
            label="Nama yayasan / organisasi"
            value={orgNama}
            disabled={!allowed}
            onChange={(event) => setOrgNama(event.target.value)}
            placeholder="Contoh: GN-OTA atau Yayasan Cahaya Pendidikan"
          />
          <Input
            label="Singkatan logo (maks. 4 huruf)"
            value={orgSingkatan}
            disabled={!allowed}
            onChange={(event) => setOrgSingkatan(event.target.value)}
            placeholder="OTA"
          />
          <Input
            label="Tagline sistem"
            value={orgTagline}
            disabled={!allowed}
            onChange={(event) => setOrgTagline(event.target.value)}
            placeholder="Sistem Pengelolaan Donasi"
          />
          <Input
            label="Domain email yayasan"
            value={orgDomain}
            disabled={!allowed}
            onChange={(event) => setOrgDomain(event.target.value)}
            placeholder="yayasan.or.id"
          />
          <div className="sm:col-span-2">
            <Textarea
              label="Deskripsi singkat"
              rows={2}
              value={orgDeskripsi}
              disabled={!allowed}
              onChange={(event) => setOrgDeskripsi(event.target.value)}
            />
          </div>
        </div>

        {allowed ? (
          <div className="mt-4 flex justify-end">
            <Button size="sm" onClick={saveOrgProfile}>
              Simpan profil yayasan
            </Button>
          </div>
        ) : null}
      </Card>

      {/* Manajemen Pengguna */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-600"
            aria-hidden
          />
          <Input
            aria-label="Cari pengguna"
            placeholder="Cari nama atau email..."
            className="pl-9"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <Button onClick={() => setOpen(true)} disabled={!allowed}>
          <Plus className="size-4" aria-hidden />
          Tambah pengguna
        </Button>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            title="Pengguna tidak ditemukan"
            description="Ubah kata kunci pencarian."
          />
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((user) => (
            <Card key={user.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-heading text-base font-semibold text-primary-900">
                      {user.nama}
                    </p>
                    <Badge tone={user.aktif ? "success" : "neutral"}>
                      {user.aktif ? "Aktif" : "Nonaktif"}
                    </Badge>
                    {user.id === actor.id ? (
                      <Badge tone="info">Anda</Badge>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm text-neutral-600">{user.email}</p>
                  <p className="mt-1 text-xs text-neutral-600">
                    Dibuat {formatTanggal(user.dibuat)}
                    {user.loginTerakhir
                      ? ` · Login terakhir ${formatTanggal(user.loginTerakhir)}`
                      : ""}
                  </p>
                  <p className="mt-2 max-w-xl text-xs text-neutral-600">
                    {roleDescription[user.role]}
                  </p>
                </div>

                <div className="flex flex-wrap items-end gap-2">
                  <div className="w-44">
                    <Select
                      label="Role"
                      value={user.role}
                      disabled={!allowed}
                      onChange={(event) =>
                        handleRole(user, event.target.value as Role)
                      }
                    >
                      {roleOptions.map((item) => (
                        <option key={item} value={item}>
                          {roleLabel[item]}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <Button
                    variant={user.aktif ? "secondary" : "primary"}
                    size="sm"
                    disabled={!allowed}
                    onClick={() => handleActive(user)}
                  >
                    {user.aktif ? "Nonaktifkan" : "Aktifkan"}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Card className="p-5">
        <div className="flex items-start gap-3">
          <ShieldAlert
            className="mt-0.5 size-5 shrink-0 text-primary-700"
            aria-hidden
          />
          <div>
            <p className="font-medium text-primary-900">
              Pembagian 3 Role Inti
            </p>
            <p className="mt-1 text-sm text-neutral-600">
              <strong>Administrator</strong> mengelola pengguna, donatur,
              pencatatan donasi, dan alokasi dana. <strong>Pengurus</strong>{" "}
              menyetujui proposal proyek, alokasi dana, dan realisasi.{" "}
              <strong>Tim Pelaksana</strong> mengajukan proposal &amp; RAB,
              memperbarui progres, serta mencatat realisasi.
            </p>
          </div>
        </div>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Tambah pengguna"
        description="Akun baru langsung aktif. Password awal diberikan di luar sistem."
      >
        <div className="space-y-4">
          <Input
            label="Nama lengkap"
            value={nama}
            onChange={(event) => setNama(event.target.value)}
            error={error && !nama.trim() ? error : undefined}
          />
          <Input
            label="Email"
            type="email"
            placeholder={`nama@${org.domainEmail}`}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={error && !email.includes("@") ? error : undefined}
          />
          <Select
            label="Role"
            value={newRole}
            onChange={(event) => setNewRole(event.target.value as Role)}
          >
            {roleOptions.map((item) => (
              <option key={item} value={item}>
                {roleLabel[item]}
              </option>
            ))}
          </Select>
          <p className="text-xs text-neutral-600">
            {roleDescription[newRole]}
          </p>
          {error ? <p className="text-xs text-danger">{error}</p> : null}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleCreate}>Simpan</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
