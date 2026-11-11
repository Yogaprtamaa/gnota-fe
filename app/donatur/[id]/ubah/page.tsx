// TODO(DEV-B): implementasikan form ubah Donatur. Ambil data via getDonatur(params.id).
export const instant = false;

export default async function DonaturUbahPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Ubah Donatur</h1>
      <p className="mt-3 text-sm text-neutral-800">
        Form ubah donatur <code>{id}</code> belum diimplementasikan.
      </p>
    </main>
  );
}
