import { AuditView } from "@/components/audit/audit-view";

export const metadata = { title: "Riwayat Aktivitas" };

export default function AuditPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Riwayat Aktivitas</h1>
        <p className="mt-1 text-sm text-neutral-800">
          Jejak perubahan data proyek, persetujuan, dan transaksi penting yang
          dapat diekspor sewaktu-waktu.
        </p>
      </div>
      <AuditView />
    </div>
  );
}
