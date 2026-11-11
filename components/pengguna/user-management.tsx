"use client";

import { useMemo, useState } from "react";
import { Plus, Search, ShieldAlert } from "lucide-react";
import { useRole } from "@/components/layout/role-context";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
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

const roleOptions: Role[] = [
  "administrator",
  "pengurus",
  "pelaksana",
  "keuangan",
  "auditor",
];

export function UserManagement() {
  const { role } = useRole();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>(() => listUsers());
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [newRole, setNewRole] = useState<Role>("pelaksana");
  const [error, setError] = useState("");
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
      detail: `${user.nama}: ${roleLabel[user.role]} → ${roleLabel[nextRole]}. ${
        nextRole === "keuangan" || nextRole === "auditor"
          ? "Role sensitif memerlukan persetujuan Pengurus di produksi."
          : ""
      }`,
    });
    refresh();
    toast(
      nextRole === "keuangan" || nextRole === "auditor"
        ? "Role diubah (demo). Di produksi perubahan ini butuh persetujuan Pengurus."
        : "Role pengguna diperbarui.",
      "success",
    );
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
    <div className="space-y-5">
      {!allowed ? (
        <Alert tone="warning" title="Akses baca saja">
          Hanya Administrator yang dapat menambah atau mengubah akun.
        </Alert>
      ) : (
        <Alert tone="info" title="Perubahan role sensitif">
          Di produksi, pemberian role Keuangan dan Auditor memerlukan
          persetujuan Pengurus. Demo ini menampilkan catatan auditnya.
        </Alert>
      )}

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
            <p className="font-medium text-primary-900">Pemisahan tugas</p>
            <p className="mt-1 text-sm text-neutral-600">
              Administrator tidak dapat menulis data penerimaan; pencatatan dan
              verifikasi dana hanya untuk role Keuangan. Auditor hanya membaca
              dan mengekspor.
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
