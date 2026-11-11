# Handoff Dev B — Komponen & Halaman Demo

Dokumen ini menjelaskan apa yang **sudah disiapkan Dev A** dan apa yang **harus dikerjakan Dev B**. Referensi tugas lengkap: [`split-task.md`](../split-task.md).

## 1. Aturan

- Kamu hanya menyentuh: `components/ui/`, `components/donatur/`, `app/(auth)/login/`, `app/donatur/`, `app/not-found.tsx`, `app/403/`.
- Jangan ubah `app/layout.tsx`, `app/globals.css`, `types/`, `lib/`, `mocks/` tanpa koordinasi.
- Semua warna lewat token Tailwind. Dilarang hex baru di komponen.
- `"use client"` hanya di komponen yang butuh interaksi. Halaman sebisa mungkin server component.
- Semua file di bawah sudah ada sebagai **stub dengan TODO** — isi, jangan buat ulang dari nol.

## 2. Yang Sudah Disiapkan Dev A

| Kebutuhan | File | Status |
|---|---|---|
| Utility `cn()` | `lib/utils.ts` | Siap |
| Tipe domain | `types/domain.ts` | Siap |
| Mapping status → label + tone | `lib/status.ts` | Siap |
| Mock donatur | `mocks/donatur.ts` | Siap |
| Mock store CRUD donatur | `mocks/donatur-store.ts` | Siap |
| Mock proyek | `mocks/proyek.ts` | Siap |
| Mock donasi | `mocks/donasi.ts` | Siap |
| Provider toast | `components/ui/toast.tsx` | Stub, sudah dipasang di root layout |
| Dependency UI | `clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react` | Terpasang |

Jalankan: `pnpm dev`.

## 3. Struktur File Milik Dev B

```
components/
├── ui/
│   ├── button.tsx          # stub
│   ├── input.tsx           # stub
│   ├── select.tsx          # stub
│   ├── textarea.tsx        # stub
│   ├── checkbox.tsx        # stub
│   ├── badge.tsx           # stub
│   ├── card.tsx            # stub
│   ├── alert.tsx           # stub
│   ├── modal.tsx           # stub
│   ├── toast.tsx           # stub + provider, sudah dimount
│   ├── empty-state.tsx     # stub
│   ├── table.tsx           # stub generik
│   └── pagination.tsx      # stub
└── donatur/
    ├── donatur-form.tsx    # stub
    └── donatur-table.tsx   # stub

app/
├── (auth)/login/page.tsx   # stub
├── donatur/page.tsx        # stub (daftar)
├── donatur/baru/page.tsx   # stub (tambah)
├── donatur/[id]/ubah/page.tsx  # stub (ubah)
├── 403/page.tsx            # stub
└── not-found.tsx           # stub (404)
```

## 4. Kontrak Komponen

Pakai API ini supaya halaman Dev A bisa langsung memakainya.

### Button

```ts
type ButtonProps = React.ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
};
```

- `primary`: latar `primary-500`, hover `primary-700`, teks putih
- `secondary`: border `primary-500`, teks `primary-500`, latar `neutral-0`
- `ghost`: transparan, hover `primary-50`
- `danger`: latar `danger`, teks putih
- Wajib ada state hover, focus-visible (`sky-400`), disabled, loading.
- Touch target minimal 44px untuk `md`/`lg`.

### Input / Textarea / Select

```ts
{ invalid?: boolean } & React.ComponentProps<"input" | "textarea" | "select">
```

- Border `neutral-500`, fokus ring `sky-400`, error border `danger`.
- `invalid` menandai `aria-invalid`.

### Checkbox

- Native input, aksen `primary-500`, label wajib terhubung (`htmlFor`).

### Badge

```ts
{ tone?: "success" | "warning" | "danger" | "info" | "neutral" }
```

- Gunakan `projectStatusMeta`, `donationStatusMeta`, `realizationStatusMeta`, `fundClassMeta` dari `lib/status.ts` untuk isi dan tone.
- Latar tint, teks gelap, bukan teks putih di atas warna terang.

### Alert / Toast

- `Alert`: `tone` success/warning/danger/info, `role="alert"`.
- `Toast`: provider sudah dimount. Ekspor `useToast()` dari `components/ui/toast.tsx` lalu pakai di halaman. Auto-dismiss 4–5 detik, maksimal 1 viewport.

### Modal

```ts
{ open: boolean; onClose?: () => void; title?: string; children: React.ReactNode }
```

- Overlay, fokus terkunci, Esc menutup, klik luar menutup, kembalikan fokus.

### Table (generik)

```ts
interface Column<T> {
  key: string;
  header: React.ReactNode;
  cell: (row: T) => React.ReactNode;
  align?: "left" | "center" | "right";
}
interface TableProps<T> {
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  empty?: React.ReactNode;
  loading?: boolean;
}
```

- Header `neutral-100`, teks `primary-900`, hover baris `primary-50`, angka `tabular-nums`, aksi rata kanan.

### Pagination

```ts
{ page: number; totalPages: number; onPageChange: (page: number) => void }
```

### EmptyState

```ts
{ title: string; description?: string; action?: React.ReactNode }
```

## 5. Tugas per File

| # | Task | File |
|---|---|---|
| 1 | Button, Input, Select, Textarea, Checkbox | `components/ui/*.tsx` |
| 2 | Badge status | `components/ui/badge.tsx` |
| 3 | Card, Alert/Toast, Modal, EmptyState | `components/ui/*.tsx` |
| 4 | Tabel + pagination | `components/ui/table.tsx`, `pagination.tsx` |
| 5 | Login, 403, 404 | `app/(auth)/login/page.tsx`, `app/403/page.tsx`, `app/not-found.tsx` |
| 6 | CRUD Donatur | `components/donatur/*`, `app/donatur/**` |

## 6. Catatan CRUD Donatur

- Data awal: `listDonatur()` dari `mocks/donatur-store.ts`.
- Simpan/ubah/hapus: `createDonatur`, `updateDonatur`, `removeDonatur`.
- Store bersifat in-memory di sisi client. Halaman daftar/form harus client component agar perubahan langsung terlihat.
- Donatur `anonim: true` ditampilkan sebagai "Hamba Allah", kontak disamarkan.
- Konfirmasi hapus pakai `Modal`.
- Tidak ada data asli. Semua data mock fiktif.

## 7. Definisi Selesai

- Semua state ada: default, hover, focus, disabled, loading, empty, error.
- Tidak ada hex hardcode dan tidak ada `Inter`/`Roboto`/`Arial`/`Space Grotesk`.
- Kontras AA untuk teks normal (lihat `docs/color-palette.md`).
- `pnpm lint` dan `pnpm build` lolos.
- Tampilan tidak rusak di lebar 360px.
- Label "DEMO" tetap terlihat di area simulasi.
