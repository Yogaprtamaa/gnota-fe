import { KeuanganView } from "@/components/keuangan/keuangan-view";

export const metadata = { title: "Catatan Keuangan" };

export default function KeuanganPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Catatan Keuangan</h1>
        <p className="mt-1 text-sm text-neutral-800">
          Historical record arus dana krusial (penerimaan, alokasi parsial, dan
          realisasi proyek). Dirancang ringkas tanpa modul akuntansi berat agar
          mudah dikelola.
        </p>
      </div>
      <KeuanganView />
    </div>
  );
}
