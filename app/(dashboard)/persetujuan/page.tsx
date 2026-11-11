import { ApprovalQueue } from "@/components/persetujuan/approval-queue";

export const metadata = { title: "Persetujuan" };

export default function PersetujuanPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Persetujuan</h1>
        <p className="mt-1 text-sm text-neutral-800">
          Tinjau pengajuan proyek, anggaran, realisasi, dan laporan. Keputusan
          tercatat di audit log.
        </p>
      </div>
      <ApprovalQueue />
    </div>
  );
}
