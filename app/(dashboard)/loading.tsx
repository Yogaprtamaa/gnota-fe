export default function DashboardLoading() {
  return (
    <div
      className="space-y-6 py-2"
      role="status"
      aria-live="polite"
      aria-label="Memuat halaman dashboard"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="h-7 w-48 animate-pulse rounded-lg bg-neutral-100" />
          <div className="h-4 w-72 animate-pulse rounded-md bg-neutral-100/80" />
        </div>
        <div className="h-10 w-36 animate-pulse rounded-xl bg-neutral-100" />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-neutral-100 bg-neutral-0 p-5"
          >
            <div className="h-3.5 w-24 animate-pulse rounded bg-neutral-100" />
            <div className="mt-3 h-7 w-32 animate-pulse rounded-md bg-neutral-100" />
            <div className="mt-2 h-3 w-20 animate-pulse rounded bg-neutral-100/80" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-neutral-100 bg-neutral-0 p-6">
        <div className="h-5 w-40 animate-pulse rounded bg-neutral-100" />
        <div className="mt-4 space-y-3">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-11 w-full animate-pulse rounded-xl bg-neutral-50"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
