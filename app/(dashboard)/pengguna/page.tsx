import { UserManagement } from "@/components/pengguna/user-management";

export const metadata = { title: "Pengguna & Yayasan" };

export default function PenggunaPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Pengguna &amp; Profil Yayasan</h1>
        <p className="mt-1 text-sm text-neutral-800">
          Kelola identitas yayasan (siap dipakai lintas lembaga), akun pengguna,
          dan pembagian 3 role utama.
        </p>
      </div>
      <UserManagement />
    </div>
  );
}
