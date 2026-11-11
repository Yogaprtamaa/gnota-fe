# Update Log — GN-OTA

Riwayat pekerjaan. Entri terbaru di paling atas. Aturan penulisan ada di [`AGENTS.md`](../AGENTS.md).

---

## 2026-11-11 — Skeleton Dev B + fondasi bersama
- Menambah dependency UI: `clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react`.
- Fondasi Dev A: `lib/utils.ts` (`cn`), `types/domain.ts`, `lib/status.ts` (label + tone per status), `mocks/donatur.ts`, `mocks/donatur-store.ts` (CRUD in-memory), `mocks/proyek.ts`, `mocks/donasi.ts`.
- Skeleton Dev B dengan TODO: `components/ui/*` (13 file), `components/donatur/*`, `app/(auth)/login`, `app/donatur/{page,baru,[id]/ubah}`, `app/403`, `app/not-found.tsx`.
- `ToastProvider` stub dipasang di `app/layout.tsx`.
- `docs/handoff-dev-b.md`: struktur file, kontrak komponen, pembagian tugas, definisi selesai.
- `split-task.md`: path disesuaikan ke `app/donatur/` dan `components/donatur/`.
- Catatan: route dinamis `donatur/[id]/ubah` memakai `export const instant = false` karena Cache Components.

## 2026-11-11 — Update split-task ke Next.js
- `split-task.md`: stack diganti Vite → Next.js 16 App Router + pnpm, path folder disesuaikan (`app/`, `components/`, tanpa `src/`), tambah aturan konvensi App Router dan larangan hex hardcode/package-lock.
- Setup dianggap selesai; tugas Dev A berubah dari "setup Vite" menjadi "verifikasi setup + types/mocks".
- Checklist demo ditambah `pnpm lint` / `pnpm build` dan uji 360px.

## 2026-11-11 — Scaffold Next.js + Tailwind
- Setup Next.js 16 (App Router, TypeScript, Turbopack) dan Tailwind CSS 4 memakai pnpm.
- `app/globals.css`: token warna dari `color-palette.md` dipasang via `@theme`, plus base style (heading, link, focus ring, selection).
- `app/layout.tsx`: font heading Instrument Sans via `next/font`, `lang="id"`, metadata GN-OTA.
- `app/page.tsx`: halaman placeholder bertoken brand, bukan template default.
- `package.json`: nama proyek jadi `gnota-fe`, `packageManager` pnpm.
- Aturan kerja dipindah ke `AGENTS.md` root (sekaligus menyimpan catatan Next.js bawaan); `docs/AGENTS.md` dihapus.
- Di-commit dan di-push bersama update `split-task.md`.

## 2026-11-11 — Push awal ke GitHub
- Menghubungkan repo lokal ke `GNOTA-DONATION/gnota-fe` via SSH (remote HTTPS tidak bisa diakses tanpa kredensial).
- Push branch `main` pertama kali (repo remote masih kosong).
- File terkirim: `README.md`, `docs/*` (PRD, color palette, design guidelines, components, SKILL, AGENTS, update).

## 2026-11-11 — Setup design docs + aturan kerja
- Menambahkan `docs/color-palette.md`: token warna hasil sampling website gn-ota.or.id, turunan primary/sky/accent/neutral/semantic, CSS variables, Tailwind config, dan tabel cek kontras WCAG.
- Menambahkan `docs/design-guidelines.md`: ringkasan prinsip anti-slop, arah estetika Institutional Editorial, typography, motion budget, constraint perangkat mid-range, checklist komponen.
- Menambahkan `AGENTS.md`: aturan wajib update `update.md` sebelum push.
- Install skill `fec-security-review` (audit keamanan frontend) via skillfish ke 7 agent.
- Catatan: folder belum berupa git repo; token warna masih hasil sampling screenshot dan perlu verifikasi via DevTools.
