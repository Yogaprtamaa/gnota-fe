// TODO(DEV-B): implementasikan halaman 404. Arahkan ke "/" atau halaman sebelumnya.
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <section className="w-full max-w-md text-center">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-500">
          404
        </p>
        <h1 className="mt-3 text-2xl font-semibold">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm text-neutral-800">
          Halaman yang Anda cari tidak tersedia.
        </p>
        <Link className="mt-6 inline-block text-sm" href="/">
          Kembali ke beranda
        </Link>
      </section>
    </main>
  );
}
