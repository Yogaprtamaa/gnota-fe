# Project Overview — `gnota-fe`

Dokumen ini adalah ringkasan menyeluruh dari repository **`gnota-fe`** agar AI agent maupun developer baru dapat langsung memahami konteks bisnis, arsitektur, fitur, struktur file, desain, serta aturan kerja proyek ini tanpa harus memindai seluruh codebase dari awal.

---

## 1. Tentang Project

**`gnota-fe`** adalah aplikasi web frontend **Portal Publik Donasi & Sistem Internal Pengelolaan Donasi Yayasan** (default identitas: **GN-OTA / Gerakan Nasional Orang Tua Asuh**, namun dirancang **multi-yayasan** melalui konfigurasi profil lembaga).

Aplikasi ini terdiri dari dua sisi utama dalam satu codebase Next.js:
1. **Portal Publik (Compro, Program, Donasi, & Relawan)** — Halaman depan interaktif, katalog & detail program transparan, alur penyaluran donasi 3 tahap (Form Editorial Glass → Checkout Robot → Cetak Kwitansi), dan form pendaftaran relawan publik tanpa login.
2. **Portal Internal Yayasan (Dashboard Operasional)** — Sistem manajemen donatur, pencatatan & verifikasi donasi, pengajuan proyek (proposal + RAB + penugasan dana parsial), antrean persetujuan (approval), catatan keuangan & alokasi, laporan ketertelusuran dana donatur, manajemen relawan, manajemen pengguna & profil yayasan, serta audit trail.

> **Status saat ini:** Aplikasi berjalan sebagai **frontend interaktif penuh berbasis mock store in-memory & `localStorage`** (belum terhubung ke backend/database produksi). Cetak biru backend REST API tersedia di [`docs/backend-laravel-guide.md`](./backend-laravel-guide.md).

---

## 2. Tech Stack & Perintah

- **Framework:** Next.js `16.4.6` (App Router) + React `19.3.0` + TypeScript `5`
- **Styling:** Tailwind CSS v4 (`@tailwindcss/turbopack` — konfigurasi token via `@theme` di `app/globals.css`, **bukan** `tailwind.config.js`)
- **Package Manager:** **pnpm** (`pnpm@10.26.2`) — jangan gunakan `npm` atau `yarn`
- **Animasi & 3D:**
  - `gsap` (`^3.15.1` + `ScrollTrigger`) — koreografi scroll, dek kartu 3D, buku spiral, orbit showcase
  - `three` (`^0.188.0`) & `@react-three/fiber` (`^9.8.2`) — Hero 3D Orbit, Peta Stipple 3D Nusantara (Natural Earth 50m), WebGL Footer
  - `framer-motion` (`^15.0.3`) — `ReceiptPrinter` & interaksi UI
  - `animejs` (`^5.1.0`) + `@animatorkit/editor` (`1.2.0`)
- **Ikon & Utilitas:** `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`

### Perintah Penting
```bash
pnpm dev      # Jalankan dev server Next.js
pnpm build    # Build produksi (wajib lolos sebelum push)
pnpm start    # Jalankan hasil build produksi
pnpm lint     # ESLint check (wajib bersih sebelum push)
pnpm editor   # Jalankan Anime.js Editor (butuh Node >= 22)
```

---

## 3. Struktur Direktori

```text
gnota-fe/
├── app/                         # Next.js App Router (halaman & layout)
│   ├── (auth)/login/            # Halaman login portal internal
│   ├── (dashboard)/             # Semua halaman internal (dibungkus AppShell)
│   ├── program/[id]/            # Detail program publik
│   ├── salurkan/                # Halaman checkout donasi publik 3 tahap
│   ├── relawan/daftar/[id]/     # Form pendaftaran relawan publik (tanpa login)
│   ├── lupa-password/           # Reset password (demo)
│   ├── 403/ & not-found.tsx     # Halaman error
│   ├── layout.tsx               # Root layout (Font Fraunces & IBM Plex Sans, Providers)
│   ├── globals.css              # Tailwind v4 @theme tokens & tipografi global
│   └── page.tsx                 # Landing page publik (/)
├── components/
│   ├── landing/                 # Seksi landing page, detail program, & /salurkan
│   ├── ui/                      # Primitif UI (button, card, modal, data-table, toast, dll.)
│   │                            # + komponen spesial (credit-shop, receipt-printer,
│   │                            #   dish-orbit-carousel, picture-rail-gallery)
│   ├── layout/                  # AppShell, Sidebar, Topbar, AuthContext, RoleContext, OrgContext
│   ├── auth/                    # LoginForm, ForgotPasswordForm, DemoAccounts
│   ├── dashboard/               # DashboardView role-aware & chart
│   ├── donatur/                 # CRUD Donatur & riwayat rating
│   ├── donasi/                  # List & form pencatatan donasi
│   ├── proyek/                  # List, form (Proposal+RAB+Dana), & detail proyek (6 tab)
│   ├── persetujuan/             # Antrean approval & riwayat
│   ├── keuangan/                # Catatan historis, alokasi parsial, verifikasi realisasi
│   ├── laporan/                 # Laporan progres & ketertelusuran dana donatur
│   ├── relawan/                 # Manajemen kebutuhan/lowongan/pelamar & form publik
│   ├── pengguna/                # Manajemen user & editor Profil Yayasan
│   ├── audit/                   # Audit log viewer
│   └── LineWaves.{jsx,css}      # Latar animasi garis gelombang (React Bits)
├── src/sections/
│   └── closing-call-to-action-and/  # Seksi Closing CTA & Footer WebGL (scoped CSS)
├── lib/
│   ├── permissions.ts           # Matriks RBAC (`can.*`) untuk 3 role inti
│   ├── org-config.ts            # Konfigurasi & preset multi-yayasan
│   ├── keuangan.ts              # Kalkulasi saldo, sisa donasi, gap pendanaan, ledger
│   ├── status.ts                # Label & tone warna status domain
│   ├── format.ts                # Format Rupiah, compact number, tanggal
│   ├── csv.ts                   # Ekspor CSV
│   ├── analytics.ts             # Agregasi data dashboard
│   ├── notifikasi.ts            # Derivasi notifikasi per role
│   ├── demo-date.ts             # Tanggal konsisten untuk prerender/demo
│   └── actor.ts                 # Helper aktor audit
├── mocks/                       # In-memory stores & seed data (`*-store.ts`)
├── types/
│   └── domain.ts                # Seluruh tipe TypeScript domain bisnis
├── public/images/               # Aset foto lokal program, dampak, & banner FAQ
├── docs/                        # Dokumentasi lengkap proyek (lihat bagian 8)
└── AGENTS.md                    # Aturan wajib untuk AI agent
```

---

## 4. Peta Route (Halaman)

### A. Halaman Publik (Tanpa Login)
| Route | Deskripsi |
|---|---|
| `/` | Landing page compro & donasi: `OrbitHero` (3D), strip mitra, `TentangEditorial` (`PictureRailGallery` bergoyang tertiup angin), counter dampak, `ProgramOrbitShowcase` (GSAP orbit), `ProgramFanDeck` (dek kartu 3D kipas), `DonationJourney3D` (peta stipple 3D Nusantara), `DonationNotebookCta` (buku spiral 3D), FAQ Help Center, dan `ClosingFooter` (WebGL). |
| `/program/[id]` | Detail program publik bergaya glassmorphism + scroll animation GSAP: ringkasan, foto, strip pendanaan, rincian RAB & progres alokasi per pos, perkembangan lapangan, penerima manfaat, donatur terbaru (hormati *Hamba Allah*), dan panel cepat salurkan dukungan. |
| `/salurkan` | Halaman donasi 3 tahap berlatar `LineWaves` & gaya editorial glass: **(1)** Form nominal, kanal pembayaran (Transfer Bank/QRIS/Tunai), & identitas donatur; **(2)** Checkout interaktif `CreditShop` (robot R-07, Q-1, D-2 + tanda tangan akad); **(3)** `ReceiptPrinter` untuk cetak/sobek kwitansi resmi. |
| `/relawan/daftar/[id]` | Form pendaftaran relawan publik full-page bergaya glassmorphism tanpa navbar (tersimpan ke `localStorage`). |

### B. Autentikasi & Error
| Route | Deskripsi |
|---|---|
| `/login` | Login portal internal (validasi akun demo, simpan sesi di `AuthContext`/`localStorage`). |
| `/lupa-password` | Form permintaan reset kata sandi (demo). |
| `/403` & `/not-found` | Halaman akses ditolak & 404. |

### C. Portal Internal (`app/(dashboard)/*` — Dibungkus `AppShell`)
| Route | Deskripsi |
|---|---|
| `/dashboard` | Dashboard role-aware: KPI penerimaan, proyek terbaru, antrean persetujuan, ringkasan dana. |
| `/donatur`, `/donatur/baru`, `/donatur/[id]` | CRUD Donatur, riwayat donasi, rating donatur, dan guard hapus jika sudah memiliki donasi. |
| `/donasi`, `/donasi/baru` | Master donasi, filter status/klasifikasi, sisa saldo siap alokasi, bukti transaksi, peringatan duplikat, ekspor CSV. |
| `/proyek`, `/proyek/baru`, `/proyek/[id]`, `/proyek/[id]/ubah` | Manajemen proyek lengkap: form 4 bagian (Info, Space Proposal, RAB awal, Penugasan Dana parsial), detail 6 tab (Ringkasan, Anggaran/RAB + shortcut Realisasi, Realisasi, Progres, Laporan, Penerima). |
| `/persetujuan` | Antrean persetujuan (proyek, perubahan proyek, alokasi, realisasi, relawan, laporan, penutupan) dengan `ApprovalModal`. |
| `/keuangan` | 3 tab inti: Catatan Historis krusial, Alokasi Dana (mendukung alokasi parsial `%` dari donasi terikat), dan Verifikasi Realisasi + ekspor CSV. |
| `/laporan` | Rekap progres, serapan, dokumen, dan tab **Dana Donatur** (ketertelusuran end-to-end) + ekspor CSV. |
| `/relawan`, `/relawan/lowongan/[id]` | Manajemen kebutuhan relawan, buka/tutup lowongan, dan review pelamar. |
| `/pengguna` | Manajemen pengguna (3 role) dan editor **Profil Yayasan** (preset multi-yayasan via `OrgProvider`). |
| `/audit` | Log aktivitas append-only dengan filter role, pencarian, dan ekspor CSV. |

---

## 5. Model Domain & Aturan Bisnis Inti

### A. Skema 3 Role Inti (`lib/permissions.ts`)
Role disederhanakan dari 5 menjadi **3 role inti** (dapat diganti langsung lewat role switcher demo di Topbar):
1. **`administrator`**: Kelola pengguna, profil yayasan, donatur, pencatatan & verifikasi donasi, alokasi & catatan keuangan, relawan, dan audit.
2. **`pengurus`**: Persetujuan (proyek, proposal, RAB, alokasi, realisasi, laporan, penutupan), penugasan PIC proyek, verifikasi donasi/realisasi, dan audit.
3. **`pelaksana`**: Ajukan proyek, unggah proposal & susun RAB, perbarui progres lapangan, catat realisasi anggaran, dan unggah laporan.

### B. Ketertelusuran Dana (End-to-End Traceability)
Alur inti dana yang menjadi tulang punggung sistem (`types/domain.ts`, `lib/keuangan.ts`):
```text
Donatur ──▶ Donasi ──▶ Alokasi (mendukung parsial %) ──▶ AlokasiItem (Pos RAB) ──▶ Realisasi
```
- Setiap item RAB pada proyek menampilkan sumber dana, total RAB, dana disetujui, komitmen, dan **gap pendanaan**.
- Realisasi anggaran divalidasi terhadap sisa saldo sumber dana (`alokasiItemId`).
- Donasi dari halaman publik `/salurkan` langsung masuk ke `donatur-store`, `donasi-store`, dan `audit-store` sehingga langsung terlihat di `/donasi` dan `/dashboard`.

### C. Multi-Yayasan (`lib/org-config.ts`)
Identitas lembaga (nama, singkatan, tagline, deskripsi, domain email) tidak di-hardcode. Seluruh UI membaca dari `useOrg()` (`OrgProvider`) yang dapat diubah di `/pengguna`.

---

## 6. Sistem Desain, Tipografi & Animasi

- **Palet Warna (`docs/color-palette.md`, `app/globals.css`):**
  - Gunakan **token CSS/Tailwind** (`primary-900`, `primary-700`, `primary-500`, `sky-400`, `accent-400`, `success`, `warning`, `danger`, `neutral-0..900`). **Jangan menulis hex mentah** di komponen.
  - Mode terang bersih berbasis biru navy-sky GN-OTA dengan aksen emas (`accent-400`) terbatas untuk CTA/progress penting.
- **Tipografi (`docs/design-guidelines.md`, `.agents/skills/better-typography/`):**
  - Heading: **Fraunces** (`--font-heading`)
  - Body/UI: **IBM Plex Sans** (`--font-sans`)
  - Input mobile minimal `16px` (`text-base sm:text-sm`) untuk mencegah auto-zoom iOS Safari.
- **Estetika Halaman Publik:**
  - Latar full-bleed `LineWaves` dengan permukaan **glassmorphism** (`bg-neutral-0/55–65`, `backdrop-blur`, border/ring putih lembut).
  - Animasi scroll terpusat menggunakan **GSAP + `ScrollTrigger`** (`gsap.context()` agar aman di React 19 Strict Mode) dan selalu menghormati `prefers-reduced-motion`.

---

## 7. Aturan Wajib untuk AI Agent

1. **Baca `AGENTS.md`** di root proyek sebelum bekerja.
2. **Next.js 16 Breaking Changes:** Periksa dokumentasi lokal di `node_modules/next/dist/docs/` jika ragu soal API Next.js terbaru.
3. **Animasi:** Sebelum menulis kode animasi, baca `node_modules/@animatorkit/editor/docs/agents.md`.
4. **Package Manager:** Selalu gunakan `pnpm` (jangan `npm` atau `yarn`).
5. **Wajib Update `docs/update.md`:** Setiap selesai mengerjakan perubahan signifikan / sebelum commit & push, tambahkan entri baru di bagian paling atas `docs/update.md` dengan bahasa manusia.
6. **Validasi Wajib:** Pastikan `pnpm lint` bersih dan `pnpm build` lolos tanpa error sebelum menyelesaikan tugas.
7. **Data Privasi:** Jangan masukkan data asli donatur/penerima manfaat/relawan ke dalam `mocks/`.

---

## 8. Indeks Dokumentasi di `docs/`

| File | Isi |
|---|---|
| [`docs/frontend-standards.md`](./frontend-standards.md) | Standar engineering frontend (Code Quality, Reliability, Performance, Maintainability, A11y, Security). |
| [`docs/update.md`](./update.md) | Riwayat perubahan kronologis (terbaru di atas) — sumber kebenaran progres terkini. |
| [`docs/status.md`](./status.md) | Ringkasan status modul demo, batasan prototype, dan prioritas P0 produksi. |
| [`docs/prd-status.md`](./prd-status.md) | Matriks kesiapan fitur terhadap PRD v0.2 per FR/fase. |
| [`docs/PRD_Sistem_Internal_Donasi_GN-OTA (2).md`](./PRD_Sistem_Internal_Donasi_GN-OTA%20(2).md) | Dokumen PRD lengkap sistem internal donasi GN-OTA. |
| [`docs/backend-laravel-guide.md`](./backend-laravel-guide.md) | Cetak biru backend REST API Laravel (skema 16+ tabel, RBAC, state machine, kontrak API `/api/v1`). |
| [`docs/color-palette.md`](./color-palette.md) | Daftar token warna resmi GN-OTA. |
| [`docs/design-guidelines.md`](./design-guidelines.md) | Panduan desain, layout, komponen, dan tipografi. |
| [`docs/components.md`](./components.md) | Kontrak API komponen UI bersama. |
| [`docs/anti-slop-design.md`](./anti-slop-design.md) | Panduan menjaga kualitas visual agar tidak generik. |
