import { UserManagement } from "@/components/pengguna/user-management";

export const metadata = { title: "Pengguna" };

export default function PenggunaPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Pengguna & Role</h1>
        <p className="mt-1 text-sm text-neutral-800">
          Kelola akun, role, dan status aktif. Setiap perubahan tercatat di
          audit log.
        </p>
      </div>
      <UserManagement />
    </div>
  );
}
