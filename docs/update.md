# Update Log — GN-OTA

Riwayat pekerjaan. Entri terbaru di paling atas. Aturan penulisan ada di [`AGENTS.md`](../AGENTS.md).

---

## 2026-11-11 — Polish login UI: two-column layout + modern design
- Redesign `/login` dengan dua kolom: left branding gradient (primary-900→primary-700) + accent shapes, right form di bg neutral-50.
- Form dalam card putih dengan border + shadow; heading lebih besar; better spacing.
- "Lanjut sebagai tamu demo" link di bawah form.
- Mobile: satu kolom, logo + heading di atas form.
- `pnpm build` lolos.

## 2026-11-11 — Login sistem: auth context + session persistence + route guard
- Tambah `AuthProvider` (React context) dengan `useAuth()` hook; login/logout via localStorage.
- Login form simpan email ke context; redirect `/login` jika belum auth.
- AppShell guard: redirect non-authenticated user ke `/login`, tampilkan loading state.
- Logout button di sidebar via `LogoutButton` client component.
- Hidrasi dari localStorage on mount; isLoading flag mengindikasi hydration complete.
- `pnpm lint` 1 warning (known hydration pattern eslint-disable), `pnpm build` lolos 24 route.

## 2026-11-11 — Takedown: progres gauge dashboard → project detail fitur
- Hapus ProjectProgress card dari dashboard (`components/dashboard/dashboard-view.tsx`); progress gauge tetap di tab Progres project detail.
- Dashboard focus: statistik penerimaan, proyek terbaru, antrean, dan dana masuk (dark card).
- `pnpm lint` bersih, `pnpm build` lolos 24 route.

## 2026-11-11 — Frontend demo lengkap: modul PRD Fase 1–3 + role-aware UI
- Implementasi besar: 7 modul frontend utama sesuai PRD GN-OTA v0.2 Fase 1–3 sebagai UI interaktif berbasis mock data.
- **Domain & store**: Perluas `types/domain.ts` dengan 15+ tipe baru (User, Approval, Alokasi, Realisasi, PeriodeFiskal, BarisBank, ProgresUpdate, DokumenProyek, AuditLog, Notifikasi, VolunteerRequest/Posting/Applicant, dsb); tambah 13 file mock store untuk proyek/approval/audit/keuangan/relawan/donasi/users dengan CRUD in-memory.
- **Layout & navigasi**: Tambah `RoleProvider` + `useRole` hook, sidebar role-aware dengan badge antrean dan quick action, topbar dengan NotificationBell (dropdown panel), role select via `<select>` (demo mode), logout. Sidebar dan topbar responsif mobile.
- **Modul proyek**: `/proyek` client list (search/filter/PIC/progress), `/proyek/baru` (form create), `/proyek/[id]` detail (6 tab: Ringkasan, Anggaran, Realisasi, Progres, Laporan, Penerima; plus aksi ajukan/tinjau/tugaskan PIC), `/proyek/[id]/ubah` edit dengan approval perubahan.
- **Modul persetujuan**: `/persetujuan` antrean/riwayat, ApprovalModal wired to handlers (ubah proyek/realisasi/alokasi/laporan/penutupan/relawan), pencarian, ekspor CSV. Approval tipe: proyek, perubahan_proyek, alokasi, relawan, laporan, penutupan.
- **Modul keuangan**: `/keuangan` 5 tab (Buku Dana, Alokasi, Realisasi, Rekonsiliasi, Periode), ringkasan penerimaan/realisasi, maker-checker tampilan, cocokkan bank, tutup/buka periode, ekspor buku dana.
- **Modul laporan & audit**: `/laporan` ringkasan progres/serapan/dokumen; `/audit` append-only trail dengan filter role/pencarian, ekspor CSV, gating auditor.
- **Modul relawan**: `/relawan` 3 tab (Kebutuhan, Lowongan, Pelamar), CRUD kebutuhan, buka/tutup lowongan, approval pelamar via antrean. `/relawan/daftar/[id]` form publik tanpa login.
- **Donasi enhancements**: Form dengan bukti transaksi (mock filename), multi-proyek checkboxes, peringatan duplikat (exact nominal/date), larangan dana_abadi, validasi lengkap. Daftar role-aware, ekspor CSV, tampil bukti, audit saat verifikasi, immutability (hapus guard jika ada donasi).
- **Dashboard role-aware**: Panel khusus per role (Pengurus: antrean, Keuangan: saldo/pending, Pelaksana: proyek saya, Admin: data belum lengkap, Auditor: read-only), CTA utama berubah.
- **Guard akses**: Role-based alerts (bukan 403 redirect) pada donatur CRUD, donasi form, finansial, relawan, audit. `lib/permissions.ts` mendefinisikan `can.*` per role.
- **Library**: `lib/demo-date.ts` (@system-reminder: `demoToday = "2026-11-11"` mengatasi prerender `new Date()` di client component), `lib/keuangan.ts` (ledger, summary, fund class), `lib/csv.ts` (export), `lib/notifikasi.ts` (derivasi notifikasi per role), `lib/status.ts` (label/tone status, approval meta, role description).
- **Perbaikan**: Modal state keying (prevent stale data on reopen), donatur delete guard (jika ada donasi), allocation use returned value bukan `[0]`, form labels (judul proyek, anggaran, dsb), Alert component (use children not description prop), TypeScript `Exclude<ApprovalStatus>` untuk dropdown, topbar notifications wired.
- **Build status**: `pnpm lint` bersih, `pnpm build` lolos 24 route (ô = static, ◐ = partial prerender dinamis). `pnpm start` siap; port 3000 sudah terpakai server lain (bukan blocker kode).
- **Smoke test**: Chrome headless dump-dom /proyek dan /keuangan render konten key. 390px mobile semua route tanpa overflow horizontal. Konsol tanpa error.
- **Dokumentasi**: Docs/status.md, docs/prd-status.md, docs/handoff.md masih mencerminkan kondisi sebelum modul besar ini, perlu disinkronkan (see next step).
- **Ownership**: User Dev A mengerjakan semua frontend; pembagian Dev A/B tetap dihapus. Repo shared.
- **Fase produksi belum**: Backend, database, session/auth, RBAC server, 2FA, settings threshold, placement/attendance/evaluation relawan, notification UI full (beta), fiscal period reconciliation real.

## 2026-11-11 — Konsolidasi ownership + audit PRD
- Pembagian Dev A/Dev B ditutup. `docs/handoff-dev-b.md` diganti nama menjadi `docs/handoff.md` dan isinya diubah menjadi acuan kontrak komponen tanpa kepemilikan folder.
- `split-task.md` dijadikan arsip yang mengarah ke dokumen status baru; tidak ada lagi aturan "folder milik Dev B" atau merge hanya lewat satu orang.
- Tambah `docs/status.md` (status demo + aturan kerja bersama) dan `docs/prd-status.md` (matriks kesiapan terhadap PRD v0.2 per FR/fase).
- Hasil audit: seluruh task demo selesai, tetapi PRD Fase 1–3 belum terpenuhi karena belum ada backend, RBAC, alur keuangan, audit log, dan volunteer management.

## 2026-11-11 — Full-bleed + keterbacaan + donasi interaktif
- Shell dibuat full-bleed: tanpa padding/rounding di tepi layar, sidebar putih dengan divider, konten abu-abu; kartu dalam tetap `rounded-[24px]` mengikuti referensi.
- Keterbacaan dinaikkan untuk pengguna umum: token baru `neutral-600` (#667077) untuk teks sekunder (kontras AA), ukuran `text-sm` 15px dan `text-xs` 13px, label kecil 10–11px dinaikkan, dan teks status/keterangan diperjelas.
- Dashboard dipindah ke `components/dashboard/dashboard-view.tsx` (client) agar membaca store; layout dua baris 5/3/4, kartu statistik 2×2 di mobile, grafik batang bergaris untuk bulan tanpa donasi, gauge setengah lingkaran, dan kartu ringkasan dana gelap.
- Donasi kini tersimpan di sesi demo: `mocks/donasi-store.ts` (tambah, ubah status, hapus). Daftar donasi jadi interaktif: pencarian, filter status/klasifikasi, pagination, dan verifikasi/pengembalian via modal.
- Form donasi menyimpan ke store dan kembali ke daftar; sebelumnya hanya toast.
- `docs/color-palette.md` diperbarui dengan `neutral-600`.

## 2026-11-11 — MVP demo UI (layout referensi)
- Shell baru mengikuti referensi: sidebar navy `primary-700` + topbar putih dengan pencarian global (proyek/donatur), notifikasi, role switcher DEMO, dan drawer mobile. `components/ui/header.tsx` lama dihapus, diganti `components/layout/{app-shell,sidebar,topbar,topbar-search}.tsx`.
- Dashboard baru: kartu statistik (varian `featured`), analitik donasi (bar chart CSS), pengingat antrean, daftar proyek, donut progres, dan tabel donasi terbaru. Data turunan di `lib/analytics.ts`, tanpa library chart.
- Donatur CRUD lengkap: daftar + pencarian + pagination + hapus via modal, form tambah/ubah dengan validasi, semua lewat in-memory store.
- Login demo dua panel + validasi, redirect ke dashboard, tanpa autentikasi sungguhan.
- Halaman donatur dipindah ke `app/(dashboard)/donatur/**` agar memakai shell. `app/donatur/**` dihapus.
- Tambahan: `lib/format.ts` (format compact), `buttonVariants` diekspor, `StatCard` mendukung `featured`/`href`.
- Status MVP: dashboard, donatur, proyek (list/detail), donasi (list/form), login, 403/404 selesai. `pnpm lint` dan `pnpm build` lolos.

## 2026-11-11 — Layout shell + halaman inti (Dev A)
- `components/layout/app-shell.tsx`: header + role switcher mock berlabel DEMO, footer, kontainer konten.
- `app/(dashboard)`: layout shell, `/dashboard` (statistik + proyek terbaru + aksi cepat), `/proyek` (tabel), `/proyek/[id]` (detail + tab), `/donasi` (tabel), `/donasi/baru` (form dengan klasifikasi dana dan validasi dasar).
- `app/page.tsx` sekarang redirect ke `/dashboard`.
- Melengkapi komponen yang masih stub: `button`, `card`, `select`, `textarea`, `checkbox`, `empty-state`, `pagination`, `modal`, `toast` (`useToast`), `tabs`, plus `lib/format.ts`.
- Menormalkan komponen Dev B lain: `header`, `stat-card`, `data-table`, `approval-modal`.
- `docs/handoff-dev-b.md` diperbarui: nama file kebab-case, kontrak API aktual, status tugas (login + CRUD Donatur masih tersisa).

## 2026-11-11 — Review komponen Dev B
- Dev B menambahkan `Header`, `Badge`, `Input`, `Alert`, `DataTable`, `StatCard`, `ApprovalModal`, dan `Tabs` (file `Tabs.tsx` masih kosong).
- Review: file PascalCase dinormalisasi ke kebab-case, API `variant` diseragamkan menjadi `tone` (mengikuti `lib/status.ts`), hex fallback dan warna Tailwind mentah (amber/red/emerald/gray) diganti token, `React.ReactNode` tanpa import diperbaiki, label Input dihubungkan ke `id`, dan `alert()` di ApprovalModal diganti pesan inline.
- `docs/update.md` Dev B menimpa riwayat; riwayat lama dikembalikan dan entri digabung.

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
