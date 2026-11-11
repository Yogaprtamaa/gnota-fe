# Pembagian Tugas Frontend: Demo UI GN-OTA (Deadline 1 Hari)

*Referensi: PRD v0.2 (`docs/PRD_Sistem_Internal_Donasi_GN-OTA (2).md`), `docs/color-palette.md`, dan `docs/design-guidelines.md`. Panduan file & kontrak komponen untuk Dev B: `docs/handoff-dev-b.md`.*

## 1. Tujuan dan Scope Hari Ini

**Tujuan:** demo UI clickable untuk ditunjukkan ke pengurus, dikerjakan 2 orang dalam ±8 jam.

**Asumsi:**
- Stack: Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4, package manager **pnpm**. Fondasi sudah di-scaffold; tinggal verifikasi dan lanjut komponen.
- Semua data mock, tanpa backend. Tidak ada API route/server action sungguhan.
- Warna dan spasi memakai design token dari `docs/color-palette.md` (sudah terpasang di `app/globals.css` via `@theme`).
- Jalankan dengan `pnpm dev`.

**Di luar scope hari ini:** autentikasi sungguhan, RBAC sungguhan, alur persetujuan dan maker-checker, buku dana, rekonsiliasi, tutup periode, tampilan Auditor, integrasi API.

## 2. Pembagian

### Tugas 1: Reifan (komponen dan halaman sederhana)

| Urutan | Task | Done kalau |
|---|---|---|
| 1 | Button, Input, Select, Textarea, Checkbox | State hover, focus, disabled, error tersedia |
| 2 | Badge status (proyek, donasi, realisasi) | Satu komponen, warna dari token semantic |
| 3 | Card, Alert/Toast, Modal konfirmasi, Empty state | Bisa dipakai ulang di halaman lain |
| 4 | Tabel + pagination | Kolom dan data lewat props |
| 5 | Halaman Login (UI saja), 403, 404 | Validasi dasar, tanpa logika auth |
| 6 | CRUD UI Donatur (daftar, tambah, ubah) | Data mock, memakai komponen #1–#4 |
| Stretch | Dashboard kartu ringkasan | Hanya jika semua di atas selesai |

### Tugas 2: Agoy (fondasi, layout, halaman inti)

| Urutan | Task | Done kalau |
|---|---|---|
| 1 | Verifikasi setup Next.js + Tailwind (sudah ada), lengkapi `types/`, `mocks/`, helper mock data | Klaim dan review paling lambat jam ke-1 |
| 2 | Layout shell (sidebar, topbar) + role switcher mock (Admin, Pengurus, Pelaksana, Keuangan) | Menu berubah sesuai role, tanpa guard sungguhan |
| 3 | Dashboard | Kartu ringkasan dari data mock |
| 4 | Daftar dan detail proyek (read-only, tab) | Status memakai badge dari Dev B |
| 5 | Form donasi dengan klasifikasi dana (Terikat, Tidak Terikat, Dana Abadi) | UI saja, validasi nominal |
| 6 | Integrasi, review PR, polish, siapkan demo | Alur donatur → donasi → proyek berjalan |

## 3. Jadwal

| Jam | Dev A | Dev B |
|---|---|---|
| 0–1 | Verifikasi setup, token, types, mocks | Clone, baca file palette, mulai Button dan Input |
| 1–4 | Layout shell, dashboard, proyek | Komponen #2–#4, tabel |
| 4–5 | **Merge dan review PR Dev B** | Login, 403, 404 |
| 5–7 | Form donasi | CRUD Donatur |
| 7–8 | Polish dan bug bash bersama | Polish dan bug bash bersama |

Titik sinkron wajib: **jam ke-1** dan **jam ke-4**.

## 4. Aturan Kerja

- **Folder terpisah.** Reifan hanya menyentuh `components/ui/`, `components/donatur/`, `app/(auth)/login/`, `app/donatur/`, `app/403/`, `app/not-found.tsx`. Sisanya milik Dev A (`app/(dashboard)/`, `components/layout/`, `lib/`, `mocks/`, `types/`). Jangan pakai folder `src/`.
- **Konvensi Next.js App Router.** Halaman = `app/**/page.tsx`, layout = `layout.tsx`, komponen reusable di `components/`. Komponen interaktif diberi `"use client"` seperlunya; jangan menandai seluruh halaman sebagai client.
- **Branch per task, PR kecil.** Merge ke `main` hanya lewat Dev A.
- **Tidak ada warna hardcode.** Semua lewat token Tailwind (`text-primary-900`, `bg-neutral-50`, dst.). Jangan menambah hex di komponen.
- **Package manager pnpm.** Jangan commit `package-lock.json` atau `node_modules/`.
- **Data mock fiktif.** Jangan memakai data asli donatur atau penerima manfaat (data pribadi).
- **Tulis "DEMO" di UI.** Role switcher hanya simulasi, bukan keamanan.
- **Aksesibilitas minimum:** label pada input, fokus terlihat, kontras sesuai tabel di file palette.
- **Tidak ada logika bisnis di komponen UI.**

## 5. Risiko dan Mitigasi

| Risiko | Mitigasi |
|---|---|
| Dev B terblokir menunggu setup | Setup sudah ada; kirim `app/globals.css` + screenshot token dalam 15 menit pertama agar komponen bisa dimulai tanpa repo |
| Jam ke-4 sampai 5 menjadi bottleneck (Dev A mereview sambil ngoding) | Jika molor, potong Dashboard, bukan review |
| Role switcher disangka keamanan sungguhan | Label "DEMO" di UI, jelaskan saat presentasi |
| Task CRUD Donatur terlalu besar | Jika jam ke-5 belum selesai, turunkan menjadi daftar dan form tambah saja |
| Perubahan keputusan (Q13, Q14) memengaruhi skema | Untuk demo aman; skema final menunggu keputusan pengurus |

## 6. Checklist Demo

- [ ] Token palette terpasang, tidak ada hex hardcode
- [ ] Komponen dasar lengkap (Button, Input, Select, Textarea, Checkbox, Badge, Card, Modal, Toast)
- [ ] Layout shell dengan role switcher berlabel "DEMO"
- [ ] Dashboard menampilkan ringkasan dari mock
- [ ] Daftar dan detail proyek dapat dibuka
- [ ] Form donasi dengan klasifikasi dana
- [ ] CRUD UI Donatur berjalan di data mock
- [ ] Halaman Login (`app/(auth)/login`), 403, dan `not-found.tsx`
- [ ] `pnpm lint` dan `pnpm build` lolos tanpa error
- [ ] Responsif di desktop dan layar kecil (uji 360px)
- [ ] Tidak ada data asli di mock
- [ ] Skenario demo sudah dilatih sekali (donatur → donasi → proyek)

## 7. Setelah Demo (Level Lanjutan)

Pekerjaan berikut tetap di Dev A atau dikerjakan setelah ada keputusan dari pengurus:

- Auth, sesi, 2FA, route guard, UI sadar-role
- Alur persetujuan dan maker-checker
- Buku dana, rekonsiliasi, tutup periode, entri pembalik
- Tampilan Auditor dan ekspor paket audit
- Integrasi API, error handling, state management
- Form validation (react-hook-form + zod), tabel dengan search/filter/sort, timeline progres, upload bukti