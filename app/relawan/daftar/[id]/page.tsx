import Link from "next/link";
import { PublicRegistration } from "@/components/relawan/public-registration";

export const instant = false;
export const metadata = { title: "Pendaftaran relawan" };

export default async function PendaftaranRelawanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <main className="min-h-screen bg-neutral-50 px-4 py-10 sm:py-16">
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary-700 text-xs font-bold tracking-wide text-accent-400">
            OTA
          </span>
          <div>
            <p className="font-heading text-lg font-semibold leading-tight text-primary-900">
              GN-OTA
            </p>
            <p className="text-xs text-neutral-600">Pendaftaran relawan</p>
          </div>
        </div>
        <PublicRegistration postingId={id} />
        <p className="mt-4 text-center text-xs text-neutral-600">
          <Link href="/login" className="hover:text-primary-700">
            Sistem internal GN-OTA
          </Link>
        </p>
      </div>
    </main>
  );
}
