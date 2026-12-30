# Frontend Standards — `gnota-fe`

Standar engineering frontend yang wajib dijaga pada repository `gnota-fe`.

## Code Quality
- Pisahkan UI, state/logic (hooks/composables), dan akses data (`lib/api-client.ts`, `lib/repositories.ts`).
- TypeScript `strict: true`; hindari `any`. Validasi response API saat runtime ketika terhubung ke backend.

## Reliability
- Setiap data async punya state: `loading`, `empty`, `error`, `success`.
- Error boundary per area penting (`app/error.tsx`, `app/global-error.tsx`, `app/(dashboard)/error.tsx`). Batalkan request usang dengan `AbortController`.
- Disable tombol submit saat proses; tetap andalkan idempotency di backend.

## Performance
- Target Core Web Vitals (p75): **LCP <= 2.5s**, **INP <= 200ms**, **CLS <= 0.1**.
- Code splitting per route & lazy load komponen berat (`next/dynamic`), lazy load gambar di bawah fold (`next/image`), set dimensi gambar.
- Virtualisasi list panjang saat data besar, debounce input pencarian (`lib/use-debounce.ts`). Memoization hanya kalau terukur perlu.

## Maintainability
- Struktur folder per fitur (`components/<fitur>/`).
- Server state dikelola library (mis. TanStack Query) saat integrasi backend, bukan global store manual.

## Usability & Accessibility
- HTML semantik, dapat dioperasikan dengan keyboard, label form jelas, kontras minimal 4.5:1 untuk teks normal.
- Error tampil di dekat field; input pengguna tidak hilang saat gagal.

## Security
- Hindari render HTML mentah (`dangerouslySetInnerHTML`); jika terpaksa, wajib sanitasi.
- Session di cookie `HttpOnly + Secure + SameSite`, plus proteksi CSRF (via Laravel Sanctum saat produksi).
- Validasi FE hanya untuk UX, bukan pengganti validasi keamanan di backend.
