import { DonasiForm } from "@/components/donasi/donasi-form";

export const metadata = { title: "Catat Donasi" };

export default function DonasiBaruPage() {
  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Catat Donasi</h1>
        <p className="mt-1 text-sm text-neutral-800">
          Form demo. Data tidak dikirim ke backend.
        </p>
      </div>
      <DonasiForm />
    </div>
  );
}
