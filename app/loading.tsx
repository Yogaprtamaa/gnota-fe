export default function AppLoading() {
  return (
    <div
      className="flex min-h-dvh flex-col items-center justify-center bg-neutral-50 px-4"
      role="status"
      aria-live="polite"
      aria-label="Memuat halaman"
    >
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-primary-500/20 border-t-primary-500" />
      <p className="mt-4 text-sm font-medium text-primary-900">
        Memuat halaman...
      </p>
      <p className="mt-1 text-xs text-neutral-600">
        Mohon tunggu sebentar.
      </p>
    </div>
  );
}
