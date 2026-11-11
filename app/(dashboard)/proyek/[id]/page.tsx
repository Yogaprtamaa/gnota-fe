import { ProyekDetailView } from "@/components/proyek/proyek-detail-view";

export const instant = false;
export const metadata = { title: "Detail proyek" };

export default async function ProyekDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProyekDetailView proyekId={id} />;
}
