import { ProgramDetailView } from "@/components/landing/program-detail-view";

export const instant = false;
export const metadata = {
  title: "Detail Program — GN-OTA",
  description:
    "Rincian anggaran RAB, perkembangan lapangan, penerima manfaat, dan penyaluran donasi program yayasan.",
};

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProgramDetailView programId={id} />;
}
