import { RelawanView } from "@/components/relawan/relawan-view";

export const metadata = { title: "Relawan" };

export default function RelawanPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Relawan</h1>
        <p className="mt-1 text-sm text-neutral-800">
          Kelola kebutuhan relawan, lowongan publik, dan seleksi pelamar.
        </p>
      </div>
      <RelawanView />
    </div>
  );
}
