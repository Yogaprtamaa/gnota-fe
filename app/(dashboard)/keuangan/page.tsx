import { KeuanganView } from "@/components/keuangan/keuangan-view";

export const metadata = { title: "Keuangan" };

export default function KeuanganPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Keuangan</h1>
        <p className="mt-1 text-sm text-neutral-800">
          Buku dana, alokasi, realisasi, rekonsiliasi bank, dan periode fiskal.
          Setiap mutasi tercatat di audit log.
        </p>
      </div>
      <KeuanganView />
    </div>
  );
}
