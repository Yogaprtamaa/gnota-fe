# Handoff Komponen & Halaman

Status: **selesai untuk scope demo UI**. Tidak ada lagi pembagian folder Dev A/Dev B — seluruh repo dikelola bersama. Dokumen ini menjadi acuan kontrak komponen, bukan pembagian tugas.

Referensi status: [`docs/status.md`](./status.md) · kesiapan terhadap PRD: [`docs/prd-status.md`](./prd-status.md).

## 1. Menjalankan

```bash
pnpm install
pnpm dev
```

- Package manager **pnpm** (jangan npm/yarn).
- Data demo tersimpan in-memory di client; hilang saat reload.
- Tidak ada backend, autentikasi, atau RBAC sungguhan.

## 2. Fondasi

| Kebutuhan | File | Status |
|---|---|---|
| Utility `cn()` | `lib/utils.ts` | Siap |
| Tipe domain | `types/domain.ts` | Siap |
| Mapping status → label + tone | `lib/status.ts` | Siap |
| Format Rupiah/tanggal | `lib/format.ts` | Siap |
| Turunan dashboard | `lib/analytics.ts` | Siap |
| Mock donatur + store | `mocks/donatur.ts`, `mocks/donatur-store.ts` | Siap |
| Mock donasi + store | `mocks/donasi.ts`, `mocks/donasi-store.ts` | Siap |
| Mock proyek | `mocks/proyek.ts` | Siap |
| Provider toast | `components/ui/toast.tsx` | Siap, dipasang di root layout |
| Dependency UI | `clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react` | Terpasang |

## 3. Struktur File

```
components/
├── ui/                     # button, input, select, textarea, checkbox, badge,
│                           # card, alert, modal, toast, empty-state, data-table,
│                           # pagination, tabs, stat-card, approval-modal
├── layout/                 # app-shell, sidebar, topbar, topbar-search
├── dashboard/              # dashboard-view, donation-bars, project-progress
├── auth/login-form.tsx
├── donasi/                 # donasi-form, donasi-list
└── donatur/                # donatur-form, donatur-create, donatur-edit, donatur-list

app/
├── (auth)/login/page.tsx
├── (dashboard)/dashboard/page.tsx
├── (dashboard)/proyek/page.tsx
├── (dashboard)/proyek/[id]/page.tsx
├── (dashboard)/donasi/page.tsx
├── (dashboard)/donasi/baru/page.tsx
├── (dashboard)/donatur/page.tsx
├── (dashboard)/donatur/baru/page.tsx
├── (dashboard)/donatur/[id]/ubah/page.tsx
├── 403/page.tsx
└── not-found.tsx
```

## 4. Kontrak Komponen

### Button

```ts
type ButtonProps = React.ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
};
```

- `primary`: latar `primary-500`, hover `primary-700`, teks putih.
- `secondary`: border `primary-500`, teks `primary-500`, latar `neutral-0`.
- `ghost`: transparan, hover `primary-50`.
- `danger`: latar `danger`, teks putih.
- `buttonVariants` diekspor untuk styling `Link` sebagai tombol.

### Input / Textarea / Select

```ts
{ label?: string; error?: string; helperText?: string } & React.ComponentProps<"input" | "textarea" | "select">
```

- Border `neutral-500`, fokus ring `sky-400`, error border `danger`.
- `error` menandai `aria-invalid` dan label terhubung ke input.

### Checkbox

```ts
{ label: string; error?: string } & React.ComponentProps<"input">
```

### Badge

```ts
{ tone?: "success" | "warning" | "danger" | "info" | "neutral"; size?: "sm" | "md" }
```

- Isi dan tone diambil dari `projectStatusMeta`, `donationStatusMeta`, `realizationStatusMeta`, `fundClassMeta` (`lib/status.ts`).

### Alert / Toast

- `Alert`: `tone` + `title`, `role="alert"`.
- `Toast`: `const { toast } = useToast()` lalu `toast("pesan", "success")`.

### Modal

```ts
{ open: boolean; onClose: () => void; title?: string; description?: string; children: React.ReactNode }
```

- Esc menutup, klik luar menutup, scroll body dikunci.
- `ApprovalModal` dibangun di atas Modal untuk alur keputusan (belum dipakai di halaman).

### DataTable

```ts
interface DataTableColumn<T> {
  header: string;
  accessor: keyof T | ((row: T) => React.ReactNode);
  align?: "left" | "center" | "right";
  className?: string;
}
interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  emptyMessage?: string;
  caption?: string;
}
```

### Pagination / Tabs / EmptyState

```ts
Pagination: { page: number; totalPages: number; onPageChange: (page: number) => void }
Tabs: { items: { key: string; label: string; content: React.ReactNode }[]; defaultKey?: string }
EmptyState: { title: string; description?: string; action?: React.ReactNode }
```

## 5. Catatan Data Demo

- Donatur: `listDonatur()`, `createDonatur`, `updateDonatur`, `removeDonatur`.
- Donasi: `listDonasi()`, `addDonasi`, `updateDonasiStatus`, `removeDonasi`.
- Semua store in-memory; halaman terkait harus client component agar perubahan langsung terlihat.
- Donatur `anonim: true` tampil sebagai "Hamba Allah"; kontak disamarkan.
- Tidak ada data asli. Semua data fiktif.

## 6. Definisi Selesai Demo

- State default, hover, focus, disabled, loading, empty, error tersedia.
- Tidak ada hex hardcode; tidak memakai Inter/Roboto/Arial/Space Grotesk.
- Kontras AA untuk teks normal (`docs/color-palette.md`).
- `pnpm lint` dan `pnpm build` lolos.
- Tidak ada overflow horizontal di 390px.
- Label "Mode demo" tetap terlihat di area simulasi.
