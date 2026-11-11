import { LaporanView } from "@/components/laporan/laporan-view";

export const metadata = { title: "Laporan" };

export default function LaporanPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Laporan & Progres</h1>
        <p className="mt-1 text-sm text-neutral-800">
          Ringkasan progres proyek, serapan anggaran, dan kelengkapan laporan.
        </p>
      </div>
      <LaporanView />
    </div>
  );
}
