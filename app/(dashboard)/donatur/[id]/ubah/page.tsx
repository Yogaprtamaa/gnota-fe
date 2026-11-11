import { DonaturEdit } from "@/components/donatur/donatur-edit";

export const instant = false;

export const metadata = { title: "Ubah Donatur" };

export default async function DonaturUbahPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Ubah Donatur</h1>
        <p className="mt-1 text-sm text-neutral-800">
          Perubahan hanya berlaku pada sesi demo.
        </p>
      </div>
      <DonaturEdit id={id} />
    </div>
  );
}
