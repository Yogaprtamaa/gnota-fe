import { ProyekList } from "@/components/proyek/proyek-list";

export const metadata = { title: "Proyek" };

export default function ProyekPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Proyek</h1>
        <p className="mt-1 text-sm text-neutral-800">
          Daftar proyek yayasan beserta status, PIC, dan anggaran.
        </p>
      </div>
      <ProyekList />
    </div>
  );
}
