// TODO(DEV-B): implementasikan halaman 403 (akses ditolak). Rute statis untuk demo.
import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <section className="w-full max-w-md text-center">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-500">
          403
        </p>
        <h1 className="mt-3 text-2xl font-semibold">Akses ditolak</h1>
        <p className="mt-2 text-sm text-neutral-800">
          Peran Anda tidak memiliki izin untuk membuka halaman ini.
        </p>
        <Link className="mt-6 inline-block text-sm" href="/">
          Kembali ke beranda
        </Link>
      </section>
    </main>
  );
}
