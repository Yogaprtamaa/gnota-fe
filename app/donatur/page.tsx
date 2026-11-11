// TODO(DEV-B): implementasikan daftar Donatur (tabel, pencarian, pagination, tombol tambah).
import Link from "next/link";

export default function DonaturPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Donatur</h1>
        <Link href="/donatur/baru">Tambah Donatur</Link>
      </div>
      <p className="mt-3 text-sm text-neutral-800">
        Tabel donatur belum diimplementasikan.
      </p>
    </main>
  );
}
