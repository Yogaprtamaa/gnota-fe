export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <section className="w-full max-w-md rounded-sm border border-neutral-100 bg-neutral-0 p-8">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-500">
          Sistem Internal
        </p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight">
          GN-OTA
        </h1>
        <p className="mt-3 text-base leading-relaxed text-neutral-800">
          Fondasi frontend siap. Next.js, Tailwind CSS, dan design token
          GN-OTA sudah terpasang.
        </p>
        <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-neutral-100 pt-6 text-sm">
          <div>
            <dt className="text-neutral-500">Framework</dt>
            <dd className="mt-1 font-medium text-primary-900">Next.js 16</dd>
          </div>
          <div>
            <dt className="text-neutral-500">Styling</dt>
            <dd className="mt-1 font-medium text-primary-900">
              Tailwind CSS 4
            </dd>
          </div>
          <div>
            <dt className="text-neutral-500">Package manager</dt>
            <dd className="mt-1 font-medium text-primary-900">pnpm</dd>
          </div>
          <div>
            <dt className="text-neutral-500">Bahasa</dt>
            <dd className="mt-1 font-medium text-primary-900">
              TypeScript
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
