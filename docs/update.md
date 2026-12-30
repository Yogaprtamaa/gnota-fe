# Update Log — GN-OTA

Riwayat pekerjaan. Entri terbaru di paling atas. Aturan penulisan ada di [`AGENTS.md`](../AGENTS.md).

---

## 2026-12-30 — Frontend Standards (`docs/frontend-standards.md`), `useDebounce`, & Hapus `dangerouslySetInnerHTML`
- Menambahkan dokumentasi standar engineering frontend di `docs/frontend-standards.md` dan menautkannya dari `docs/project-overview.md`.
- Menambahkan hook `useDebounce` (`lib/use-debounce.ts`) dan menerapkannya pada pencarian global `TopbarSearch`.
- Menghapus satu-satunya penggunaan `dangerouslySetInnerHTML` di `src/sections/closing-call-to-action-and/App.jsx` (diganti JSX `<svg>` bersih) sekaligus memigrasikan akses `localStorage` cookie ke `lib/storage.ts`.
- File ditambah/diubah: `lib/use-debounce.ts` (baru), `docs/frontend-standards.md` (baru), `components/layout/topbar-search.tsx`, `src/sections/closing-call-to-action-and/App.jsx`, `docs/project-overview.md`, `docs/update.md`.

## 2026-12-30 — Runway Airplane Loader, Retro TV 404 Page, Apple Liquid Glass Toast, & Unduh PDF Kwitansi Donasi
- Menambahkan komponen `RunwayLoader` (`components/ui/runway-loader.tsx`) bertenaga `framer-motion` dengan palet warna GN-OTA dan memasangnya pada `app/loading.tsx`.
- Menambahkan komponen `RetroTvError` (`components/ui/retro-tv-error.tsx` + `retro-tv-error.css` scoped di `.retro-tv-root` dengan palet GN-OTA & dukungan `prefers-reduced-motion`) lalu memasangnya pada `app/not-found.tsx`.
- Mengubah UI notifikasi toast (`components/ui/toast.tsx`) ke gaya **Apple Liquid Glass**: permukaan kaca translucent (`bg-neutral-0/68` + `backdrop-blur-2xl backdrop-saturate-150`), garis kilau spekular atas, refraksi warna halus per status, orb ikon kaca melingkar, tombol tutup kaca, serta progress bar melengkung.
- Menambahkan generator PDF bukti donasi resmi tanpa dependensi eksternal (`lib/receipt-pdf.ts`) dan menghubungkannya ke aksi sobek kwitansi (`onTear`) pada `ReceiptPrinter` di `/salurkan` sehingga menyobek kwitansi otomatis mengunduh `Bukti-Donasi-<KODE>.pdf`.
- Memperbaiki UX slip pembayaran `CreditShop` (`components/ui/credit-shop.tsx`): merapatkan daftar kanal transfer (`max-h-[172px]` scrollable) dan membuat tombol CTA **Konfirmasi Bayar** sticky di bagian bawah agar langsung terlihat tanpa perlu scroll.
- File ditambah/diubah: `components/ui/runway-loader.tsx` (baru), `components/ui/retro-tv-error.{tsx,css}` (baru), `components/ui/toast.tsx`, `components/ui/credit-shop.tsx`, `lib/receipt-pdf.ts` (baru), `components/landing/salurkan-view.tsx`, `app/loading.tsx`, `app/not-found.tsx`, `docs/update.md`.

## 2026-12-30 — Peningkatan Reliability, Usability, & Performance (Error/Loading Boundary, Safe Storage, Lazy-Loading)
- **Reliability & Usability (Error & Loading Boundary):** Menambahkan `app/error.tsx`, `app/global-error.tsx`, `app/loading.tsx`, `app/(dashboard)/error.tsx`, dan `app/(dashboard)/loading.tsx` dengan desain token GN-OTA dan pesan Bahasa Indonesia agar aplikasi tetap stabil serta memiliki fallback pemulihan dan skeleton transisi.
- **Resilient API Client (`lib/api-client.ts`):** Menyiapkan `apiFetch` dan `ApiError` dengan timeout (`AbortController`), auto-retry (exponential backoff untuk error jaringan/5xx), serta pesan error Bahasa Indonesia terstruktur sebagai fondasi integrasi backend Laravel `/api/v1`.
- **Safe `localStorage` Helper (`lib/storage.ts`):** Membuat utilitas `safeGetStorageItem`, `safeSetStorageItem`, `safeRemoveStorageItem`, dan `safeParseJson` untuk mencegah crash akibat private mode, quota exceeded, atau JSON corrupt, lalu menerapkannya di `auth-context.tsx`, `org-context.tsx`, dan `relawan-daftar-view.tsx`.
- **Performance (Code-Splitting & Image Optimization):** Memindahkan komponen berat non-above-the-fold (`CreditShop` & `ReceiptPrinter` di `/salurkan`, serta `TentangEditorial`, `ProgramFanDeck`, dan `DonationNotebookCta` di `/`) ke `next/dynamic` (`ssr: false`), serta mengganti tag `<img>` mentah di `dish-orbit-carousel.tsx` ke `next/image`.
- **Code Quality & Maintainability (Modularisasi & Dependency Injection):** Memecah 7 sub-komponen modal & form dari `proyek-detail-view.tsx` ke `proyek-detail-modals.tsx` (~830 baris), mengekstrak `AlokasiModal` dari `keuangan-view.tsx` ke `alokasi-modal.tsx` (~285 baris), serta menambahkan lapisan Dependency Injection `lib/repositories.ts` (`getRepositories`/`setRepositories`) agar migrasi ke API Laravel cukup menukar 1 layer.
- File ditambah/diubah: `app/{error,global-error,loading}.tsx` (baru), `app/(dashboard)/{error,loading}.tsx` (baru), `lib/{storage,api-client,repositories}.ts` (baru), `components/proyek/proyek-detail-modals.tsx` (baru), `components/proyek/proyek-detail-view.tsx`, `components/keuangan/alokasi-modal.tsx` (baru), `components/keuangan/keuangan-view.tsx`, `components/ui/dish-orbit-carousel.tsx`, `components/layout/{auth-context,org-context}.tsx`, `components/relawan/relawan-daftar-view.tsx`, `components/landing/{salurkan-view,landing-view}.tsx`, `docs/update.md`.

## 2026-12-30 — Drawer Detail Interaktif (Relawan & Donatur), UI Primitives, Pembaruan Login & Verifikasi Build

### Added
- **Reusable UI Primitives**:
  - `components/ui/slide-over-drawer.tsx`: panel *slide-over* aksesibel (`role="dialog"`, `aria-modal="true"`, *focus trap* `Tab`/`Shift+Tab`, penutupan `Escape` & backdrop, penguncian scroll body, serta `onCloseRef` untuk mencegah *focus jump* saat *parent* re-render).
  - `components/ui/filter-dropdown.tsx`: komponen dropdown filter reusable untuk penyaringan daftar data.
- **Alur Hover-Clickable & Detail Relawan (`/relawan`)**:
  - `components/relawan/types.ts`: kontrak tipe domain pendaftar relawan.
  - `components/relawan/pendaftar-table.tsx`: pola *accessible clickable row* (tombol semantik pada nama pendaftar untuk keyboard/*screen reader*, indikator `Detail >` saat *hover*/*focus*, serta *event guard* agar seleksi teks dan klik `Terima`/`Tolak` tidak memicu drawer).
  - `components/relawan/relawan-detail-drawer.tsx`: panel detail profil relawan, fitur salin kontak dengan *feature detection* Clipboard API, dan aksi `Terima`/`Tolak`.
- **Alur Hover-Clickable & Detail Donatur (`/donatur`)**:
  - `components/donatur/donatur-config.ts`: *single source of truth* tipe domain, konfigurasi rating `A`/`B`/`C`, dan helper format mata uang Rupiah.
  - `components/donatur/donatur-table.tsx`: tabel donatur *hover-clickable* dengan *event guard*, tombol ubah rating cepat (`A`/`B`/`C`), dan perbaikan lebar kolom anti-*clipping*.
  - `components/donatur/donatur-detail-drawer.tsx`: panel detail berbasis `SlideOverDrawer` berisi ringkasan donasi & kehadiran, pengubah rating langsung yang tersinkronisasi, daftar riwayat event, serta tautan ke halaman histori penuh (`/donatur/[id]`).
- **Modul Auth / Login (`/login`)**:
  - `components/auth/login-sky-backdrop.tsx`: komponen latar visual baru untuk halaman autentikasi.

### Changed
- **Single Source of Truth State (`selectedId` -> *Derived State*)**:
  - Halaman `/relawan` dan `/donatur` hanya menyimpan ID aktif (`selectedRelawanId` / `selectedDonaturId`) dan menurunkan data drawer dari daftar utama via `useMemo`, sehingga perubahan status/rating langsung sinkron antara tabel, KPI, dan drawer.
- **Perbaikan Layout & Anti-Clipping Tabel**:
  - Menerapkan `whitespace-nowrap` dan `tabular-nums` pada ID, nomor kontak, kuota, nominal Rupiah (`Rp\u00A0...`), dan tombol aksi di tabel `/relawan` dan `/donatur`.
  - Menjadikan nama donatur pada tab *Semua Histori Event* di `/donatur` dapat diklik untuk membuka `DonaturDetailDrawer`.
- **Halaman Login & Styling Global**:
  - Memperbarui tampilan dan alur interaksi pada `app/(auth)/login/page.tsx`, `components/auth/login-form.tsx`, serta token/styling pada `app/globals.css`.
- **Konfigurasi Editor Tailwind CSS v4 (`.vscode/settings.json`)**:
  - Mengasosiasikan `**/globals.css` ke bahasa `tailwindcss` untuk menghilangkan warning *false-positive* `unknownAtRules` pada `@theme` tanpa mematikan validasi CSS standar.

### Fixed
- **TypeScript `TS2345` (`ToastTone`)**: menyelaraskan parameter tone pada pemanggilan `useToast()` di `components/relawan/relawan-detail-drawer.tsx`.
- **TypeScript `TS2344` (`AppPageConfig<"/relawan">`)**: memulihkan struktur lengkap dan `export default` di `app/(dashboard)/relawan/page.tsx`.
- **ESLint `react-hooks/refs`**: memisahkan data murni `activeChips` (`{ id, label }`) dari *event handler* terpusat (`switch (chipId)`) di `app/(dashboard)/donatur/page.tsx` agar tidak ada akses/referensi `ref` pada fase render.

### Verification
- `pnpm exec next typegen` — Lulus (*Types generated successfully*)
- `pnpm exec tsc --noEmit` — Lulus (0 error)
- `pnpm lint` (`eslint`) — Lulus (0 error, 0 warning)
- `pnpm build` (Next.js `16.4.6`, Turbopack) — Lulus (`27/27` halaman ter-generate)

### Technical Debt / Next Steps
- Migrasikan `components/relawan/relawan-detail-drawer.tsx` agar menggunakan primitive `SlideOverDrawer` yang sama dengan modul Donatur.
- Sinkronkan `selectedRelawanId` / `selectedDonaturId` ke query string URL (`?detail=<id>`) saat integrasi API backend Laravel (`/api/v1/relawan` & `/api/v1/donatur`).
- Tambahkan *automated testing* (Vitest + React Testing Library untuk *focus trap* drawer & *event guard* baris tabel; Playwright E2E untuk alur `/login`, `/relawan`, dan `/donatur`).

## 2026-12-29 — Dokumentasi Ringkasan Keseluruhan Project (`docs/project-overview.md`)
- Membuat dokumen ringkasan menyeluruh proyek di `docs/project-overview.md` sebagai panduan onboarding cepat bagi AI agent lain maupun developer baru.
- Mencakup ringkasan bisnis (portal publik & portal internal multi-yayasan), tech stack & perintah `pnpm`, struktur direktori, peta seluruh route, model domain (3 role inti & ketertelusuran dana `Donatur → Donasi → Alokasi → AlokasiItem → Realisasi`), sistem desain/tipografi/animasi, aturan wajib kerja, serta indeks seluruh dokumen di `docs/`.
- Menghapus `docs/handoff.md` yang sudah tidak diperlukan.
- File ditambah/diubah/dihapus: `docs/project-overview.md` (baru), `docs/handoff.md` (dihapus), `docs/update.md`.

## 2026-12-26 — Animasi Scroll di Halaman Detail Program
- Menambah koreografi GSAP ScrollTrigger di `ProgramDetailView`: latar LineWaves bergeser halus mengikuti scroll (scrub), elemen hero muncul bertahap (stagger), foto program parallax lembut, setiap panel (RAB, Perkembangan, Penerima, Donatur, panel donasi sticky) muncul saat masuk viewport, kartu-kartu di dalamnya stagger, semua progress bar tumbuh dari kiri, dan kartu "Program Lainnya" muncul bergiliran.
- Menghormati `prefers-reduced-motion` (tanpa animasi), memakai `once: true` agar tidak berulang, dan `ScrollTrigger.refresh()` setelah layout siap.
- File berubah: `components/landing/program-detail-view.tsx`, `docs/update.md`.

## 2026-12-26 — Halaman Detail Program (`/program/[id]`) Jadi Kaca
- Menambahkan latar `LineWaves` full-bleed (fixed, warna navy/sky, light mode) + wash gradasi pada `ProgramDetailView` agar senada dengan landing dan `/salurkan`; konten dibungkus layer `z-10`.
- Mengubah seluruh permukaan halaman detail program menjadi glass: header sticky, tombol Bagikan/Kembali/CTA, badge status & chip, kartu fakta cepat, bingkai foto program, strip funding, panel RAB/Perkembangan/Penerima/Donatur, panel sticky "Salurkan Dukungan" (termasuk pill nominal & catatan dampak), serta kartu "Program Lainnya" — semua memakai border putih, `bg-neutral-0/55–65`, `backdrop-blur`, ring, dan shadow biru lembut.
- File berubah: `components/landing/program-detail-view.tsx`, `docs/update.md`.

## 2026-12-26 — Panel Robot `CreditShop` Jadi Kaca (Glassmorphism)
- Mengubah seluruh permukaan `CreditShop` (`components/ui/credit-shop.tsx`) menjadi kaca tanpa mengubah animasi robot/blueprint: token `--glass`, `--glass2`, `--glass-strong`, `--glass-bd`; root panel transparan + `backdrop-filter: blur(22px) saturate(150%)` + border/kilau putih lembut; badge DANA, strip status, panel slip kanan, kartu ringkasan/pilihan bank/tanda tangan/delivered, dan tombol `.cs-btn` semuanya memakai permukaan kaca dan bayangan tipis (bukan hard-shadow neo-brutal).
- Menipiskan bingkai luar `CreditShop` di `/salurkan` (tahap 2) agar kaca internalnya yang bekerja dan LineWaves tembus.
- File berubah: `components/ui/credit-shop.tsx`, `components/landing/salurkan-view.tsx`, `docs/update.md`.

## 2026-12-26 — LineWaves Masuk ke Landing Page (`/`)
- Memasang `LineWaves` sebagai latar fixed full-page di `LandingView` dengan palet GN-OTA mode terang dan veil lembut; seluruh konten landing dibungkus `relative z-10`.
- Membuat seksi-seksi landing transparan/translucent agar arus garis LineWaves terlihat: hero `OrbitHero` (background `.orbit-delivery` & `--orbit-bg` jadi kaca tipis), `TentangEditorial`, seksi `#dampak`, `ProgramOrbitShowcase` (+ `.dsh-root` 68% transparan), `DonationJourney3D`, `DonationNotebookCta`, dan `LandingExtras`/FAQ; seksi yang punya latar khas sendiri (sunburst `ProgramFanDeck`, WebGL `ClosingFooter`) tetap.
- File berubah: `components/landing/landing-view.tsx`, `components/landing/orbit-hero.tsx`, `components/landing/tentang-editorial.tsx`, `components/landing/program-orbit-showcase.tsx`, `components/ui/dish-orbit-carousel.tsx`, `components/landing/donation-journey-3d.tsx`, `components/landing/donation-notebook-cta.tsx`, `components/landing/landing-extras.tsx`, `docs/update.md`.

## 2026-12-26 — Samakan UI Tahap 2 `/salurkan` (Robot Checkout) dengan Gaya Editorial Glass
- Menyelaraskan tahap verifikasi/pembayaran `/salurkan` dengan tahap 1: top bar minimal (`{org.singkatan}` + tombol `Beranda` kaca), header editorial terpusat (eyebrow, judul `Fraunces`, deskripsi), chip kaca untuk Donatur / Tujuan / Total, serta tombol aksi kaca (`Ubah Rincian Donasi`, `Cetak Kwitansi` saat tersedia).
- Membungkus `CreditShop` dalam bingkai panel kaca `glassSurface` (ring putih + `backdrop-blur-2xl` + kilau atas) tanpa mengubah konsep/animasi robot R-07, Q-1, D-2 maupun isi mesin kasir/blueprint-nya.
- File berubah: `components/landing/salurkan-view.tsx`, `docs/update.md`.

## 2026-12-26 — Pasang Anime.js Editor (`@animatorkit/editor`)
- Menjalankan setup editor lewat `npx @animatorkit/editor` (butuh Node 22+/26; memakai Homebrew Node 26). Editor membutuhkan Node ≥22 karena memakai `fs.globSync`; Node default proyek v20.19.0 gagal.
- Menambahkan devDependency `@animatorkit/editor@1.2.0`, script `pnpm run editor`, file `editor.config.json`, dan aturan editor di `AGENTS.md`.
- Langkah lanjut: jalankan `pnpm run editor` di samping `pnpm dev`, lalu impor `import '@animatorkit/editor'` sebelum kode animasi di halaman terkait.
- File berubah: `package.json`, `pnpm-lock.yaml`, `AGENTS.md`, `editor.config.json` (baru), `docs/update.md`.

## 2026-12-26 — LineWaves di `/salurkan` + Redesign Checkout Editorial Glass
- Menambahkan komponen React Bits **LineWaves** (`components/LineWaves.jsx`, `components/LineWaves.css`) via registry `@react-bits/LineWaves-JS-CSS` (diambil dari shadcn registry karena CLI shadcn butuh `components.json`), diperbaiki agar lolos aturan `react-hooks/refs` (update ref pindah ke `useEffect`).
- Memasang LineWaves sebagai latar full-bleed `/salurkan` dengan palet GN-OTA (`#286caf`, `#5fb2e4`, `#184c84`) mode terang, garis halus bergelombang + pita cahaya melayang, ditutup veil lembut agar teks tetap terbaca; latar dipakai bersama di tahap 1 (form), tahap 2 (checkout), dan tahap 3 (kwitansi).
- Merombak total tahap 1 `/salurkan` dari layout fintech 3 kolom padat menjadi **editorial glass checkout** yang selaras landing: header editorial terpusat (Fraunces + eyebrow kecil + 3 chip kepercayaan kaca), panel form kaca tunggal `bg-neutral-0/62` + `backdrop-blur-2xl` dengan pemisah tipis dan bagian bernomor (`01 Nominal`, `02 Kanal Pembayaran`, `03 Identitas Donatur`), serta rail kanan sticky berisi kartu program berfoto sampul + switcher `Tujuan Program / Aktivitas Live`, kartu estimasi dampak, rincian penyaluran, dan CTA `Lanjut Checkout`.
- File berubah: `components/LineWaves.jsx`, `components/LineWaves.css` (baru), `components/landing/salurkan-view.tsx`, `docs/update.md`.

## 2026-12-26 — Tampilan Kaca (Glassmorphism) Halaman Pendaftaran Relawan
- Mengubah halaman `/relawan/daftar/[id]` menjadi permukaan kaca: latar biru bergradasi dengan tiga sapuan warna lembut (`primary-500`, `sky-400`, `accent-400`) di belakang pola kubus isometrik yang diperjelas.
- Kartu formulir, kartu status, dan kartu "tidak ditemukan" kini memakai `bg-neutral-0/55` + `backdrop-blur-2xl` + ring `white/60` dan kilau cahaya halus di tepi atas; input/select/textarea memakai kaca `bg-neutral-0/60` dengan `backdrop-blur-sm`; pil lowongan dan tombol kirim diberi lapisan kaca/kilau tipis.
- File berubah: `components/relawan/relawan-daftar-view.tsx`, `docs/update.md`.

## 2026-12-26 — Warna Dek Kartu Program Disatukan ke Palet Navy-Gold
- Menghapus variasi warna permukaan kartu (hijau semantik, biru langit, navy) dan sunburst pastel yang berganti-ganti hue pada seksi `#program`; seluruh kartu kini memakai `primary-700` (`#184c84`), pil memakai `primary-500` (`#286caf`), dan latar sinar memakai `primary-50`/`primary-100` yang konsisten.
- Mengganti permukaan kaca transparan (`bg-white/18`, `ring-white/35`, `backdrop-blur`) dengan warna solid token, serta menipiskan bayangan kartu; aksen `accent-400` (gold) dibatasi untuk CTA dan progress bar.
- File berubah: `components/landing/program-fan-deck.tsx`, `components/landing/program-detail-view.tsx`, `docs/update.md`.

## 2026-12-26 — Skill `better-typography`, font `Fraunces` + `IBM Plex Sans`, Hero 3D Orbit, Alur Donasi 3D Scroll Three.js, & halaman `/salurkan`
- **Instalasi skill `better-typography`**: Memasang skill `jakubkrehel/skills` (`better-typography`) ke `.agents/skills/better-typography` dan menerapkan seluruh aturan tipografi pada fondasi global serta halaman depan publik (`/`).
- **Pergantian pasangan font berkarakter (`app/layout.tsx`, `app/globals.css`)**:
  - Mengganti `Instrument Sans` + system sans dengan pasangan editorial kontras **Fraunces** (variable upright serif dengan sumbu `opsz` otomatis) untuk `--font-heading` dan **IBM Plex Sans** (variable sans) untuk `--font-sans`.
  - Menambahkan skala tipografi semantik dalam `rem` dengan `line-height` unitless, `letter-spacing` bertingkat berbasis `em` (`h1` `-0.02em`, `h2` `-0.015em`, `h3` `-0.01em`, `h4–h6` `0`), `p { text-wrap: pretty }`, dan `a { text-underline-position: from-font; text-decoration-thickness: from-font }`.
- **Perbaikan kontrol form (`components/ui/{input,select,textarea,modal}.tsx`)**:
  - Menaikkan ukuran font input/select/textarea mobile ke `16px` (`text-base sm:text-sm`) sesuai aturan `better-typography` agar iOS Safari tidak melakukan auto-zoom saat fokus.
  - Menyempurnakan tipografi judul & deskripsi pada `Modal` (measure cap `52ch` + unitless `line-height`).
- **Hero 3D Interaktif Orbit (`components/landing/orbit-hero.tsx`)**:
  - Menambahkan dependensi `three`, `@react-three/fiber@^9`, dan `@types/three` lalu mengintegrasikan hero planet 3D + kurir interaktif (*drag to rotate*, *pause to greet*) yang diadaptasi ke identitas `useOrg()`, palet warna biru-putih GN-OTA, navigasi utama, metrik live terhimpun, dan CTA langsung ke `/salurkan`.
- **Halaman Form Donasi 3-Kolom & Checkout Robot `CreditShop` Tema GN-OTA (`app/salurkan/page.tsx`, `components/landing/salurkan-view.tsx`, `components/ui/credit-shop.tsx`)**:
  - Merancang ulang `/salurkan` ke tata letak 3 kolom *full-page* (`min-h-dvh w-full` tanpa bingkai kotak luar) bergaya fintech checkout modern dalam palet penuh GN-OTA: panel kiri biru yayasan (`#184c84`) bergaris diagonal sky/gold + 3 pilar amanah + foto penerima manfaat, kolom tengah berlatar `#eff7fc` berisi kartu nominal cepat, tab metode (*Transfer Bank* BSI/Mandiri/BCA 1-klik salin, *QRIS*, *Tunai*), data donatur, switch *Hamba Allah*, dan CTA pill *Lanjut Checkout*, serta panel kanan berisi pemilih program / *Aktivitas Live*, kartu estimasi dampak bergaris putus-putus, dan rincian penyaluran 100% ke pos RAB.
  - Mengintegrasikan komponen `CreditShop` (`components/ui/credit-shop.tsx`) yang disesuaikan penuh ke tema warna GN-OTA (`#ffffff`, `#eff7fc`, tinta `#104470`, biru `#286caf`, langit `#5fb2e4`, emas `#f8c040`, hijau `#1e7e4a`, font `Fraunces` + `IBM Plex Sans`, tanpa watermark pihak ketiga) sebagai tahap checkout interaktif: robot R-07, Q-1, dan D-2 memverifikasi slot RAB, mengemas alokasi, mencatat transaksi ke `createDonatur`, `addDonasi`, & `logAudit`, lalu mengumpulkan tanda tangan/paraf akad donatur (termasuk perbaikan `autoStart` agar tahan React Strict Mode dan tidak *stuck* di tahap pemindaian).
- **Landing Page `/` & Footer Knock (`components/landing/landing-view.tsx`, `landing-extras.tsx`, `closing-footer.tsx`, `src/sections/closing-call-to-action-and/*`)**:
  - Menghubungkan hero 3D Orbit di atas dengan strip mitra, seksi asimetris *Tentang Kami*, counter dampak besar berfoto miring, grid 3 kolom *Bantuan Anda Dibutuhkan Hari Ini* (tombol `Dukung` langsung mengarah ke `/salurkan?proyek=...`), dan kartu FAQ terpusat.
  - Mengintegrasikan seksi *Closing call to action and footer* bergaya Knock (`src/sections/closing-call-to-action-and/{App.jsx,Field.jsx,style.css}`) lengkap dengan WebGL stipple landscape + drone + burung interaktif, dimuat lewat `next/dynamic` (`ssr: false`) dalam wrapper `.closing-call-to-action-and-root` dan CSS di-scope via `@scope (.closing-call-to-action-and-root)` + `isolation: isolate`, disesuaikan seluruh wording, tautan 6 kolom, shortcut (`D` → `/salurkan`, `P` → `/login`), dialog *Preferensi cookie*, serta seluruh warna UI + shader WebGL (`palette`, bunga, air drone, burung) ke token palet warna GN-OTA (`#eff7fc`, `#dff0fa`, `#5fb2e4`, `#286caf`, `#184c84`, `#104470`, `#f8c040`, `#1e7e4a`).
  - Menghapus komponen landing lama yang tidak terpakai (`family-illustrations.tsx`, `inline-donation-section.tsx`, `donation-dialog.tsx`).
- **Alur Donasi 3D Peta Stipple Nusantara Real Natural Earth (`components/landing/donation-journey-3d.tsx`, `donation-journey-canvas.tsx`, `indonesia-geo.ts`, `indonesia-regions.ts`)**:
  - Memasang `animejs@5.1.0` via `pnpm` (mendampingi `three@0.188.0`, `@types/three`, `@react-three/fiber`) dan mengekstrak garis pantai asli **Natural Earth 50m Indonesia** (**133 pulau** + **1.516 titik stipple heksagonal**) ke `indonesia-geo.ts`.
  - Merombak total `#alur-donasi` dari blok ekstrusi kaku menjadi **peta 3D stipple organik layar penuh** berlatar terang (`#ffffff`–`#f6fafe`): titik topografi berombak lembut dan terangkat berwarna emas-biru di tiap wilayah tujuan, busur sutra emas + partikel cahaya meluncur dari pusat ke 8 wilayah anak asuh (Aceh hingga Papua), label lokasi terproyeksi 3D langsung di atas peta, serta bilah langkah bawah lapang tanpa teks bertabrakan.
- **Seksi FAQ Bergaya Help Center Full-Page (`components/landing/landing-extras.tsx`, `public/images/faq-hills-banner.jpg`)**:
  - Merombak seksi `#faq` menjadi tata letak *full-bleed* mengikuti referensi Help Center berbanner ilustrasi perbukitan cat air biru langit GN-OTA (`faq-hills-banner.jpg`) tanpa navbar duplikat, lengkap dengan pencarian live (`⌘K`) dan layout 2 kolom kiri (*Bantuan / FAQS*) — kanan (daftar akordeon garis tipis ber-chevron).
- **Perbaikan SSR `useLayoutEffect` (`components/ui/dish-orbit-carousel.tsx`)**: Mengganti `useLayoutEffect` menjadi `useIsomorphicLayoutEffect` agar tidak memunculkan peringatan dev SSR di Next.js App Router.
- **Sorotan Program Orbit GSAP (`components/ui/dish-orbit-carousel.tsx`, `components/landing/program-orbit-showcase.tsx`, `app/globals.css`)**:
  - Memasang `gsap@3.15.1` via `pnpm` dan menambahkan alias CSS variable kompatibel shadcn (`--color-background`, `--color-foreground`, `--color-primary`, `--color-muted-foreground`) di `app/globals.css` yang dipetakan langsung ke palet GN-OTA.
  - Mengintegrasikan komponen `DishOrbitCarousel` (GSAP + `ScrollTrigger` orbit melengkung, judul dua-bobot dengan *clip-path wipe*, pita pastel melengkung yang berubah warna, kartu detail bertab, dan strip thumbnail) ke `components/ui/dish-orbit-carousel.tsx` lalu membungkusnya menjadi `ProgramOrbitShowcase` di landing page `/` untuk menyoroti 5 program prioritas yayasan dengan foto melingkar, progres/target RAB live, tab *Ringkasan* & *Cakupan*, serta tombol langsung ke `/salurkan?proyek=...` (`loop={false}` agar scroll halaman tetap mengalir mulus ke bagian berikutnya).
- **Penghapusan garis pemisah antar seksi landing page (`components/landing/{landing-view,donation-journey-3d,program-orbit-showcase,landing-extras}.tsx`, `src/sections/closing-call-to-action-and/style.css`)**: Menghilangkan seluruh `border-t`, `border-b`, `border-y`, dan `border-top` pemisah di antara seksi halaman depan agar transisi antar bagian mengalir mulus tanpa garis kaku.
- **Dek Kartu Program Kipas 3D Interaktif Full-Page + Sunburst Pinwheel (`components/landing/program-fan-deck.tsx`, `app/globals.css`)**: Mengganti grid 3 kolom lama pada seksi *Bantuan Anda Dibutuhkan Hari Ini* (`#program`) dengan tata letak *full-page* (`min-h-[100svh] w-full` tanpa bingkai kotak samping) bertenaga GSAP (`perspective(1300px)`, `rotateY`, `rotateZ`, `scale`, `back.out(1.32)`): latar sinar kincir melengkung (*pinwheel sunburst*) berputar penuh yang berganti warna pastel GN-OTA mengikuti kartu aktif, tirai putih penuh memudar mulus saat mode sorotan aktif (hover kartu, klik/swipe, maupun pratinjau otomatis + tombol jeda/putar), kartu aktif mengambang maju sementara kartu lain bertingkat ke belakang dengan selubung lembut, filter status (`Semua`, `Berjalan`, `Siap Didukung`, `Selesai`), serta aksi ganda `Lihat Detail` dan `Dukung`.
- **Halaman Detail Program Publik (`app/program/[id]/page.tsx`, `components/landing/program-detail-view.tsx`, `components/landing/program-orbit-showcase.tsx`)**: Menambahkan halaman detail publik `/program/[id]` yang menampilkan rincian anggaran RAB & progres alokasi per pos, riwayat perkembangan lapangan, daftar penerima manfaat, daftar dukungan donatur terbaru (menghormati privasi *Hamba Allah*), panel cepat pilih nominal yang langsung meneruskan `?proyek=...&nominal=...` ke `/salurkan`, serta daftar *Program Lainnya*. Tombol *Lihat detail program* pada `ProgramOrbitShowcase` juga diarahkan langsung ke `/program/[id]`.
- **Penyatuan Animasi Web dengan GSAP + ScrollTrigger & Seksi Buku Spiral Paket Donasi (`components/landing/donation-notebook-cta.tsx`, `landing-view.tsx`, `landing-extras.tsx`, `program-detail-view.tsx`)**:
  - Memigrasikan seluruh animasi scroll landing page (`Partner Strip`, `Tentang Kami` + paralaks foto, `Giant Impact Counter` + foto miring berparalaks, `FAQ Help Center`, dan halaman `/program/[id]`) ke **GSAP (`gsap@3.15.1` + `ScrollTrigger` + `gsap.context()`)** agar seluruh gerakan konsisten, halus, dan bersih di React 19 Strict Mode.
  - Menambahkan seksi baru **Buku Spiral Paket Donasi Interaktif** (`DonationNotebookCta`) yang menyatu dengan latar terang situs (`neutral-0` → `sky-50/75` → `neutral-0`): tampil awalnya sebagai sampul keras GN-OTA ber-ring spiral yang **terbuka fisik 180° dalam 3D via GSAP saat diklik** (lengkap dengan *tease* sampul saat hover, halaman kiri cakupan 6 poin amanah, halaman kanan pemilih paket nominal dengan efek *page-flutter* + gulir angka GSAP, tombol `Tutup buku`, serta stiker uang bersayap SVG yang mengepak hidup).
- **Penggantian Total Seksi *Tentang Kami* dengan `PictureRailGallery` Bergoyang Tertiup Angin (`components/ui/picture-rail-gallery.tsx`, `components/landing/tentang-editorial.tsx`, `app/globals.css`)**:
  - Menambahkan token tema shadcn (`--color-card`, `--color-muted`, `--color-border`, `--color-ring`, `--color-chart-2`, dll.) ke `@theme` di `app/globals.css` yang dipetakan ke palet GN-OTA.
  - Mengintegrasikan `PictureRailGallery` ke `components/ui/picture-rail-gallery.tsx` dengan tambahan fisika **hembusan angin lembut berkelanjutan (`breeze`)** sehingga seluruh bingkai foto di rel bergoyang alami seperti terkena angin (terhubung penuh ke tali gantung, pantulan kaca, dan bayangan dinding; otomatis jeda saat di luar layar atau saat `prefers-reduced-motion` aktif), serta interaksi seret di rel, lampu galeri otomatis, dan klik untuk mengangkat & memutar balik foto 360° melihat catatan arsip.
  - Mengganti total seksi `#tentang` di [tentang-editorial.tsx](file:///Users/reonaldisaputro/Documents/gnota-fe/components/landing/tentang-editorial.tsx) menjadi galeri dinding *full-page* berisi 6 dokumentasi lapangan GN-OTA beserta CTA `Salurkan Donasi` dan `Kenali Tim & Relawan`.
- **Penyempurnaan Jarak Dek Kartu Program & Strip Realisasi Detail Program (`components/landing/program-fan-deck.tsx`, `components/landing/program-detail-view.tsx`)**:
  - Merapikan layout internal kartu `#program` (foto tengah fleksibel `flex-1` + tombol aksi `shrink-0` + `line-clamp-2` judul) sehingga tombol `Lihat Detail` dan `Dukung →` tidak pernah terpotong pada judul 2–3 baris, sekaligus menyeimbangkan rentang jarak antar kartu (`246–448px`) agar seluruh kartu tetap utuh di dalam layar.
  - Menghapus overlay kaca gelap ber-progress bar kuning di atas foto halaman `/program/[id]` dan menggantinya dengan foto dokumenter bersih diikuti kartu strip putih minimalis berbingkai tipis di bawah foto (`Dana terpetakan` + persentase alokasi RAB yang sinkron + rel tipis `primary-500`/`success`).
- **Penghapusan Navbar `/salurkan` & Integrasi `ReceiptPrinter` Pasca-Pembayaran (`components/ui/receipt-printer.tsx`, `components/landing/salurkan-view.tsx`, `package.json`)**:
  - Memasang `framer-motion` via `pnpm` dan menambahkan komponen `ReceiptPrinter` (`components/ui/receipt-printer.tsx`) dengan dukungan tema GN-OTA (`#184c84`/`#104470`/`#f8c040`), format Rupiah, dan label Bahasa Indonesia (*tarik kertas ke bawah untuk menyobek kwitansi*).
  - Menghapus bilah header atas yang mengganggu pada `/salurkan` (memindahkan tombol `← Beranda` ke panel kiri dan tombol ganti `Perorangan / CSR` langsung ke bagian identitas donatur) serta menghubungkan tahap akhir setelah akad checkout selesai (`stage === "receipt"`) agar otomatis menampilkan mesin cetak kwitansi resmi berisi kode transaksi, nama donatur/`Hamba Allah`, program tujuan, kanal pembayaran, dan nominal.
- **Redesign Full-Page Minimalis Halaman Pendaftaran Relawan (`/relawan/daftar/[id]` & `/relawan/lowongan/[id]`) (`components/relawan/relawan-daftar-view.tsx`, `app/relawan/daftar/[id]/page.tsx`, `components/relawan/public-registration.tsx`)**:
  - Merancang ulang `/relawan/daftar/[id]` menjadi tata letak **full-page terpusat tanpa navbar** (`min-h-dvh w-full`) mengikuti referensi minimalis bersih: latar gradasi putih ke biru-es lembut dengan pola kubus isometrik halus, judul terpusat `Fraunces` + ringkasan program/kuota/jadwal & pemindah kode lowongan, serta kartu formulir putih bersih 2 kolom (*Nama depan/belakang*, *Email atau WhatsApp*, *Domisili*, dropdown *Keahlian utama* & *Ketersediaan waktu*, *Pesan & motivasi*, dan tombol kirim biru GN-OTA rata kiri) dengan animasi masuk GSAP yang tetap menyimpan penuh ke `localStorage` (`gnota_relawan_pelamar_proto`).
  - Turut menyelaraskan `PublicRegistration` (`/relawan/lowongan/[id]`) dengan gaya kartu 2 kolom bersih yang sama.
- **Dokumentasi**: Memperbarui `docs/design-guidelines.md` (bagian Typography) dan `docs/update.md`.
- File berubah/ditambah/dihapus: `package.json`, `pnpm-lock.yaml`, `.agents/skills/better-typography/*` (baru), `app/layout.tsx`, `app/globals.css`, `app/salurkan/page.tsx` (baru), `app/program/[id]/page.tsx` (baru), `app/relawan/daftar/[id]/page.tsx`, `components/ui/{input,select,textarea,modal,dish-orbit-carousel,credit-shop,receipt-printer,picture-rail-gallery}.tsx`, `components/landing/{orbit-hero,salurkan-view,closing-footer,impact-copy,indonesia-geo,indonesia-regions,donation-journey-3d,donation-journey-canvas,program-orbit-showcase,program-fan-deck,donation-notebook-cta,tentang-editorial,program-detail-view}.ts(x)` (baru), `components/relawan/{relawan-daftar-view,public-registration}.tsx`, `public/images/{faq-hills-banner,tentang-anak-asuh}.jpg` (baru), `components/landing/{landing-view,landing-extras}.tsx`, `src/sections/closing-call-to-action-and/{App.jsx,Field.jsx,style.css}` (baru), `components/landing/{family-illustrations,inline-donation-section,donation-dialog}.tsx` (dihapus), `docs/design-guidelines.md`, `docs/update.md`.

## 2026-12-24 — Halaman Depan Compro & Donasi Publik (`/`) + Audit `ui-skills` + Redesign `/persetujuan` & Toast UX
- **Halaman Depan Publik & Donasi Bergaya Family.co (`app/page.tsx`, `components/landing/*`)**:
  - Mengadaptasi visual & struktur desain **Family.co** ke portal compro & donasi yayasan di root `/` dengan palet token GN-OTA (`primary-900`, `primary-500`, `sky-400`, `accent-400`, `success`, `warning`, `neutral-0/50/100`) dan identitas dinamis `useOrg()`:
    - Navbar minimalis (`Program`, `Transparansi`, `Cara Kerja`, `FAQ`, `Portal Internal`, `Donasi Sekarang`).
    - Hero terpusat berilustrasi vektor geometris kiri–kanan (`HeroLeftIllustration` & `HeroRightIllustration`) + metrik live terhimpun.
    - Bento grid asimetris 5 kartu (*Mudah* dengan panel aksi interaktif, *Aman* dengan pill Terverifikasi, *Transparan* dengan timeline status, *Terukur* realisasi RAB, *Berdampak*).
    - 3 kartu preview perangkat interaktif (*Pilih Program*, *Transfer / QRIS* dengan salin rekening 1 klik, dan *Atur Nominal* dengan tombol *Lanjut Donasi* yang meneruskan nominal + program ke `DonationDialog`).
    - Grid 2×3 kapabilitas yayasan, showcase aktivitas donasi live real-time, seksi tata kelola amanah dengan `TrustMascotIllustration`, katalog program terbaru berfoto dengan filter status, form donasi langsung on-page (`InlineDonationSection`), dinding testimoni 2 baris *Sahabat Yayasan*, FAQ minimalis, banner penutup `ExploreBannerIllustration`, dan footer minimalis 4 kolom.
  - Menambahkan `DonationDialog` (mendukung `initialProjectId` & `initialNominal`) yang langsung menyimpan ke `createDonatur()`, `addDonasi()`, dan `logAudit()` sehingga langsung memperbarui feed aktivitas, `/donasi`, dan `/dashboard`.
- **Skill `ui-skills` diterapkan**: Mengaudit seluruh UI GN-OTA dengan `ibelick/baseline-ui`, `bencium/design-qe`, dan `oil-oil/oil-ux` lalu memperbaiki temuan nyata lintas aplikasi.
- **Shell & Topbar (`app-shell.tsx`, `topbar.tsx`)**: Menghapus tombol mati `Pesan (demo)` (dead affordance), menambahkan tutup klik-luar & tombol `Escape` + tautan aksi cepat pada `NotificationBell`, mengganti `min-h-screen` ke `min-h-dvh`, menambahkan `role="dialog"` + tombol tutup dan scroll lock pada drawer mobile, serta dukungan `safe-area-inset-bottom`.
- **Komponen UI inti (`modal.tsx`, `alert.tsx`, `empty-state.tsx`, `data-table.tsx`)**: Memperbesar tombol tutup `Modal` ke 40×40px + `max-h-[90dvh]` dengan body scrollable agar tidak terpotong di layar kecil; menyelaraskan `Alert` & `EmptyState` ke radius `rounded-2xl` + ikon status dan `text-pretty`; menyeragamkan header `DataTable` ke `bg-neutral-50`.
- **Token & Touch Target (`login`, `lupa-password`, `donatur`, `relawan`)**: Membersihkan seluruh token tidak terdefinisi (`border-neutral-200`, `text-neutral-700`), `bg-white` mentah, `min-h-screen`, dan `blur-3xl` berat di `/login`; menaikkan tombol aksi/pagination ke `min-h-[40px]` dengan `focus-visible:ring-2`; serta menghubungkan feedback `useToast` pada perubahan rating donatur dan aksi relawan.
- **Redesign `/persetujuan` & `ApprovalModal`**: Header + 4 KPI strip, segmented tab switcher + filter chip kategori, kartu pengajuan berikon per jenis + tautan ke objek terkait, dan `ApprovalModal` 3 kartu keputusan radio.
- **Upgrade UX Toast Notification (`toast.tsx`, `globals.css`)**: Posisi dipindah ke **kanan atas desktop / tengah atas mobile** (`safe-area-inset-top`), kartu solid `bg-neutral-0`, newest-on-top (maks. 4 + deduplikasi), pause otomatis saat hover/focus + progress bar compositor-only, serta menghormati `prefers-reduced-motion`.
- File berubah: `app/page.tsx`, `app/(auth)/login/page.tsx`, `app/lupa-password/page.tsx`, `app/(dashboard)/persetujuan/page.tsx`, `app/(dashboard)/donatur/{page,[id]/page}.tsx`, `app/(dashboard)/relawan/{page,lowongan/[id]/page}.tsx`, `app/relawan/daftar/[id]/page.tsx`, `app/globals.css`, `components/landing/{landing-view,donation-dialog,inline-donation-section,landing-extras,family-illustrations}.tsx` (baru), `public/images/{hero-hands,impact-community,impact-students,program-community,program-skills}.jpg` (baru), `components/layout/{app-shell,topbar}.tsx`, `components/persetujuan/approval-queue.tsx`, `components/ui/{alert,approval-modal,data-table,empty-state,modal,toast}.tsx`, `docs/update.md`.

## 2026-12-23 — Dokumentasi cetak biru Backend Laravel
- Membuat panduan teknis lengkap pembuatan backend REST API di Laravel (`docs/backend-laravel-guide.md`) yang diselaraskan langsung dengan domain, skema 3 role inti, ketertelusuran dana (`Donatur → Donasi → Alokasi → AlokasiItem → Realisasi`), profil multi-yayasan, dan kontrak frontend `gnota-fe`.
- Menambahkan penjelasan lengkap alur kerja website (diagram end-to-end, alur interaksi FE ↔ BE untuk 10 modul halaman, serta diagram state machine untuk status Proyek, Donasi, dan Realisasi).
- Mencakup rekomendasi stack (Laravel 12, PostgreSQL, Sanctum, disk private), struktur folder, skema migrasi 16+ tabel, matriks RBAC/Policy, aturan bisnis di service layer (locking saldo, maker-checker, approval side effects), daftar endpoint `/api/v1`, panduan migrasi dari `mocks/*-store.ts`, serta checklist feature test wajib.
- File ditambah/diubah: `docs/backend-laravel-guide.md` (baru), `docs/update.md`.

## 2026-12-17 — Implementasi Notulen 12 Nov (Poin 1, 2, 3, 6, 8, 9, 10)
- **Penyederhanaan role (Poin 5 & 6):** Memangkas role dari 5 menjadi 3 role inti (`administrator`, `pengurus`, `pelaksana`) agar ringan dikelola dalam 2–3 bulan. Administrator menangani pengguna, profil yayasan, donatur, pencatatan donasi, dan alokasi dana; Pengurus menangani persetujuan dan penugasan PIC; Tim Pelaksana dapat mengajukan proyek, proposal, RAB, memperbarui progres, dan mencatat realisasi.
- **Space Proposal & RAB + Penugasan Dana Sistematik (Poin 1, 2, 3):** Form pembuatan proyek (`/proyek/baru`) kini menyediakan 4 bagian terstruktur: Informasi Proyek, Space Proposal (ringkasan & unggah berkas proposal), penyusunan RAB awal (pos-pos anggaran + lampiran RAB), dan Penugasan Sumber Dana sistematik langsung saat pembuatan proyek.
- **Alokasi parsial dana terikat (Poin 3):** Menambahkan dukungan persentase alokasi (`persenDariDonasi`), tombol porsi cepat (`25%`/`30%`/`50%`/`100%`), perhitungan sisa saldo (%) secara real-time, serta catatan alokasi parsial di form pembuatan proyek, modal tautkan dana di detail proyek, dan modal alokasi di `/keuangan`.
- **Space Proposal & Shortcut Realisasi di tabel Anggaran (Poin 1 & 8):** Menambahkan panel Space Proposal & RAB di tab Ringkasan detail proyek, jenis dokumen `proposal`, kolom Realisasi pada tabel Anggaran (RAB), serta tombol shortcut **Realisasi** per baris RAB yang langsung membuka modal realisasi dengan pos RAB dan sumber dana terisi otomatis.
- **Generalisasi lintas yayasan (Poin 9):** Menambahkan `OrgProvider` (`lib/org-config.ts`, `components/layout/org-context.tsx`) dan editor **Profil Yayasan** beserta preset yayasan di `/pengguna` agar nama lembaga, singkatan, tagline, dan domain email dapat diganti sewaktu-waktu tanpa hardcode GN-OTA.
- **Catatan Keuangan historis ringkas (Poin 10):** Menyederhanakan `/keuangan` menjadi 3 tab inti (Catatan Historis data krusial, Alokasi Dana parsial, dan Verifikasi Realisasi) tanpa modul rekonsiliasi bank/tutup periode akuntansi yang berat, lengkap dengan pencarian, filter, dan ekspor CSV.
- **Perbaikan lint & prerender build:** Memperbaiki `components/layout/auth-context.tsx`, `app/(dashboard)/donatur/page.tsx`, dan `app/relawan/daftar/[id]/page.tsx` agar bebas error `react-hooks/set-state-in-effect`; membersihkan unused import di `components/auth/login-form.tsx`; serta membungkus `<Shell>` dengan `<Suspense>` di `components/layout/app-shell.tsx` agar route dinamis `/donatur/[id]` dan `/relawan/lowongan/[id]` lolos prerender Next.js 16 Cache Components. `pnpm lint` bersih (0 error, 0 warning) dan `pnpm build` lolos 25/25 route.
- File berubah/ditambah: `types/domain.ts`, `lib/org-config.ts` (baru), `components/layout/org-context.tsx` (baru), `lib/permissions.ts`, `lib/status.ts`, `lib/actor.ts`, `lib/keuangan.ts`, `mocks/{users,proyek,dokumen-store,alokasi-store,audit-store}.ts`, `app/layout.tsx`, `app/(auth)/login/page.tsx`, `app/lupa-password/page.tsx`, `app/(dashboard)/{proyek/baru,keuangan,pengguna,audit}/page.tsx`, `components/layout/{auth-context,app-shell,sidebar,topbar}.tsx`, `components/auth/{login-form,demo-accounts,forgot-password-form}.tsx`, `components/dashboard/dashboard-view.tsx`, `components/proyek/{proyek-form,proyek-detail-view}.tsx`, `components/keuangan/keuangan-view.tsx`, `components/pengguna/user-management.tsx`, `components/audit/audit-view.tsx`, `components/donasi/donasi-form.tsx`, `components/donatur/{donatur-create,donatur-edit}.tsx`, `components/laporan/laporan-dana-donatur.tsx`, `components/relawan/relawan-view.tsx`, `docs/status.md`.

## 2026-11-12 — Ketertelusuran dana: sumber dana RAB, gap pendanaan, dan laporan donatur
- Tambah relasi `AlokasiItem` (alokasi donasi → item RAB) dan `Realisasi.alokasiItemId` agar realisasi bisa ditelusuri sampai donatur.
- RAB proyek kini menampilkan sumber dana per item (donatur, klasifikasi, status alokasi, nominal/terealisasi/sisa) serta ringkasan Total RAB, Dana disetujui, Komitmen dana, dan Gap pendanaan; tabel item punya kolom Gap.
- Modal alokasi di `/keuangan` kini memilih item RAB tujuan, menampilkan dana siap alokasi, total RAB proyek, dan gap sebelum diajukan.
- Tab Donasi di detail proyek kini menampilkan sumber dana terhubung (donatur → alokasi → item RAB), master donasi siap dialokasikan dengan sisa saldo, dan aksi “Tautkan dana” bagi Keuangan untuk membuat alokasi langsung dari proyek. Aksi yang sama juga tersedia di tab Anggaran agar gap bisa langsung ditutup dari master donasi.
- Modal realisasi proyek memilih sumber dana/RAB, memvalidasi nominal terhadap sisa sumber dana, dan menyimpan `alokasiItemId`.
- Tambah tab “Dana donatur” di `/laporan`: rekap donasi → alokasi → item RAB → realisasi, ringkasan total/teralokasi/terealisasi/belum terealisasi, pencarian, dan ekspor CSV.
- Perbaiki `donasiSisa` agar menghitung alokasi berdasarkan `donasiId` (sebelumnya memakai `listAlokasi(donasiId)` yang memfilter `proyekId`), sehingga sisa dana di master donasi dan modal alokasi akurat.
- Seed realisasi `rlz-01`/`rlz-02`/`rlz-04` ditautkan ke `ali-01`/`ali-02`/`ali-03`.
- Master donasi di `/donasi` kini menampilkan kolom sisa dana yang bisa dialokasikan.
- File berubah: `types/domain.ts`, `mocks/alokasi-item-store.ts` (baru), `mocks/realisasi-store.ts`, `lib/keuangan.ts`, `components/proyek/proyek-detail-view.tsx`, `components/keuangan/keuangan-view.tsx`, `components/laporan/laporan-view.tsx`, `components/laporan/laporan-dana-donatur.tsx` (baru), `components/donasi/donasi-list.tsx`.
- `pnpm build` lolos 24 route. `pnpm lint` masih gagal karena isu lama `react-hooks/set-state-in-effect` di `components/layout/auth-context.tsx` dan warning unused import di `components/auth/login-form.tsx`.

## 2026-11-12 — Login UI redesign: modern centered card dengan wording admin pengelola
- Redesign login page sesuai design reference Ebolt: centered white card (rounded-3xl) di atas gradient sky-200→sky-300.
- Header: icon login (lightning bolt) dalam sky-50 circle, title "Masuk ke Sistem", subtitle "Platform pengelolaan donasi dan proyek untuk yayasan. Akses dashboard dengan aman."
- Form: email + password input dengan gray-200 border, password toggle visibility button, forgot password link ("Lupa kata sandi?") align kanan.
- Button: "Masuk" dengan gray-800 bg, rounded-xl, loading text "Sedang masuk...".
- Divider: "atau masuk dengan" dengan social login buttons (Google, Facebook, Apple) dalam minimal border circles.
- Logo GN-OTA di top-left fixed position.
- Form validation: pesan error bahasa Indonesia (Email harus diisi, Format email tidak valid, Kata sandi harus diisi, Email tidak ditemukan, Kata sandi salah).
- Toast welcome message: "Selamat datang, [Nama Role]!".
- Responsive: single column mobile & desktop, card max-w-md center.
- File berubah: `app/(auth)/login/page.tsx`, `components/auth/login-form.tsx`.
- Decorative blur circles di background (fixed), tidak ada left/right split layout lagi.

## 2026-11-11 — Final login UI: professional two-column design + color palette
- Login page redesign sesuai color palette GN-OTA: primary-900/700/500 navy-blue, sky-400 accent, neutral grays.
- Left: white form panel dengan primary-500 button, neutral input border.
- Right: dark gradient (primary-900→primary-700) dengan decorative blur, stats grid, status indicator.
- Form clean: email, password, remember me, forgot password link.
- Hilangkan demo accounts section dan guest access link (hanya form).
- Responsive: mobile single column, desktop two column.
- All 24 routes pass build. Profesional untuk corporate/NGO.

## 2026-11-11 — Premium login UI: clean, modern, professional
- Redesign login page dengan desain premium: left white form panel, right dark gradient showcase.
- Form: large heading "Masuk", input email/password, remember me + forgot password.
- Demo accounts buttons: 5 akun siap pakai (Admin, Keuangan, Pengurus, Pelaksana, Auditor). Click autofill credentials.
- Right side: dark gradient (neutral-900 to primary-950) + grid pattern overlay, decorative blur circles, content showcase.
- Password: "password" untuk semua akun demo.
- Quick guest access via "Lanjut sebagai tamu demo".
- Responsive: mobile single column, desktop two column.
- `pnpm build` lolos 24 route, premium UI siap pakai.

## 2026-11-11 — Login UI redesign: Arcana-style geometric + demo accounts
- Redesign login page: left form panel (white), right dark showcase dengan geometric triangles + diagonal accent.
- Add 5 demo accounts dengan role masing-masing: admin@, keuangan@, pengurus@, pelaksana@, auditor@gnota.or.id (semua password: "password").
- Form validasi akun demo dan role mapping; localStorage simpan role juga.
- Akun credentials ditampilkan di bawah form untuk kemudahan.
- "Remember me" checkbox + "Forgot password" link.
- `pnpm build` lolos 24 route.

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

## 2026-11-22 — Penyempurnaan UI Prototyping Relawan (Notulen 12 Nov Poin 4, 6, 9)
- Menyederhanakan alur modul Relawan menjadi 2 tab utama (Lowongan & Kebutuhan, Daftar Pendaftar) dengan kartu ringkasan cepat agar selaras dengan konsep prototyping dan desain sistem yang general.
- Menambahkan form pembuatan lowongan cepat dan fitur salin tautan formulir pendaftaran publik (`/relawan/daftar/[id]`).