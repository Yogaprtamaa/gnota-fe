import { Suspense } from "react";
import { RelawanDaftarView } from "@/components/relawan/relawan-daftar-view";

export const metadata = {
  title: "Daftar Relawan — GN-OTA",
  description:
    "Bergabung sebagai relawan pendamping pendidikan dan penyaluran program yayasan.",
};

export default function FormPendaftaranRelawanPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center bg-neutral-0 p-6">
          <p className="text-sm text-neutral-600">Memuat halaman relawan…</p>
        </main>
      }
    >
      <RelawanDaftarView />
    </Suspense>
  );
}
