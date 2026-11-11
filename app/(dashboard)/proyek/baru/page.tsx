import Link from "next/link";
import { ProyekForm } from "@/components/proyek/proyek-form";

export const metadata = { title: "Proyek baru" };

export default function ProyekBaruPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/proyek"
          className="text-sm text-primary-500 hover:text-primary-700"
        >
          ← Kembali ke daftar proyek
        </Link>
        <h1 className="mt-3 text-2xl font-semibold">Proyek baru</h1>
        <p className="mt-1 text-sm text-neutral-800">
          Lengkapi data proyek, lalu simpan sebagai draft atau ajukan ke
          Pengurus.
        </p>
      </div>
      <ProyekForm />
    </div>
  );
}
