import { DonaturCreate } from "@/components/donatur/donatur-create";

export const metadata = { title: "Tambah Donatur" };

export default function DonaturBaruPage() {
  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Tambah Donatur</h1>
        <p className="mt-1 text-sm text-neutral-800">
          Data tidak dikirim ke backend.
        </p>
      </div>
      <DonaturCreate />
    </div>
  );
}
