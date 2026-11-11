import { ProyekForm } from "@/components/proyek/proyek-form";

export const instant = false;
export const metadata = { title: "Ubah proyek" };

export default async function UbahProyekPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Ubah proyek</h1>
        <p className="mt-1 text-sm text-neutral-800">
          Perubahan pada proyek yang sudah disetujui akan diajukan sebagai
          revisi.
        </p>
      </div>
      <ProyekForm proyekId={id} />
    </div>
  );
}
