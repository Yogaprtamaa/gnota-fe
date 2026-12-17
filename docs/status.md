# Status Pengerjaan — Demo UI GN-OTA

Diperbarui: 17 Desember 2026

Pembagian Dev A/Dev B sudah selesai dan tidak berlaku lagi. Seluruh file dikelola bersama. Dokumen ini menggantikan `split-task.md` sebagai acuan status.

## 1. Scope demo (selesai)

| Area | Status | Bukti |
|---|---|---|
| Design token + tipografi | Selesai | `app/globals.css`, `docs/color-palette.md` |
| Shell responsif (sidebar, topbar, search, role switcher demo) | Selesai | `components/layout/*`, RoleProvider, NotificationBell dropdown |
| Dashboard role-aware | Selesai | `components/dashboard/*`, panel khusus per role |
| Donatur CRUD (list, cari, pagination, tambah, ubah, hapus guard) | Selesai | `components/donatur/*`, guard jika ada donasi |
| Donasi (list, filter, verifikasi, catat, export, bukti, duplikat warning) | Selesai | `components/donasi/*`, multi-proyek, dana_abadi restriction |
| **Proyek (list, create + Proposal/RAB/penugasan dana parsial, edit, detail + shortcut realisasi di RAB)** | **Selesai** | `/proyek/**`, `components/proyek/*`, approval wirings |
| **Persetujuan (antrean, modal, export, approve/reject handlers)** | **Selesai** | `/persetujuan`, `approval-queue.tsx`, decision effects wired |
| **Catatan Keuangan (3 tab ringkas: catatan historis krusial, alokasi parsial, verifikasi realisasi)** | **Selesai** | `/keuangan`, `keuangan-view.tsx`, export CSV |
| **Laporan (ringkasan, dokumen, dana donatur, export)** | **Selesai** | `/laporan`, `laporan-view.tsx`, `laporan-dana-donatur.tsx` |
| **Riwayat Aktivitas (filter, export untuk Admin & Pengurus)** | **Selesai** | `/audit`, `audit-view.tsx` |
| **Relawan (prototyping lowongan, pelamar, form publik)** | **Selesai** | `/relawan/**`, form publik `/relawan/daftar/[id]` |
| **Pengguna & Profil Yayasan (3 role inti + konfigurasi multi-yayasan)** | **Selesai** | `/pengguna`, `user-management.tsx`, `lib/org-config.ts` |
| Auth (login demo, forgot password, role select) | Selesai | `/login`, `/lupa-password`, topbar role select |
| Keterbacaan + responsif 390px | Selesai | Chrome headless test, no horizontal overflow |
| Lint + build | Selesai | `pnpm lint` bersih, `pnpm build` 24 route lolos, ○ static ◐ partial prerender |

## 2. Batas demo

- Tidak ada backend, database, API route, server action, atau autentikasi sungguhan.
- Semua data fiktif dan in-memory; hilang saat reload; file upload hanya simpan filename/size.
- Role switcher hanya simulasi tampilan via React state, bukan keamanan server.
- Guard akses lewat Alert (demo), bukan 403 redirect.
- Notifikasi dropdown UI ada, tapi data notifikasi derivasi statis (tidak real-time).
- Maker-checker tampilan saja; tidak ada approval dua orang nyata.
- Fiscal period reconciliation manual entry, bukan full bank sync.
- Volunteer placement, attendance, evaluation belum diimplementasi (PRD Fase 3).

## 3. Yang belum ada (mengacu PRD)

Rincian per kebutuhan: [`docs/prd-status.md`](./prd-status.md).

Prioritas P0 terdekat (untuk produksi):

1. Backend + database + sesi login (FR-UM-01/03/04).
2. RBAC server-side per role, termasuk pemisahan Keuangan (FR-UM-02/03, FR-FN-01).
3. Pengguna, donatur, donasi, proyek, penerima manfaat, alokasi, realisasi di database persisten (Fase 1–2).
4. Audit log append-only database untuk perubahan data (NFR audit).
5. Approval workflow dua-penandatangan (maker-checker nyata) dengan approval threshold config (FR-AP-01/04, BR-12).
6. Relawan penempatan, kehadiran, evaluasi (Fase 3).
7. Session management + 2FA (FR-UM-05).
8. Notification real-time (WebSocket atau polling).

## 4. Aturan kerja bersama

- Package manager **pnpm**; jangan commit `node_modules`/`package-lock.json`.
- Warna hanya lewat token; jangan tambah hex di komponen.
- Data asli (donatur/penerima manfaat/volunteer) tidak boleh masuk mock.
- Perubahan lintas folder diperbolehkan; jaga kontrak di `docs/handoff.md`.
- `pnpm lint` dan `pnpm build` wajib lolos sebelum push.
- Uji minimal lebar 390px dan desktop.
- Setiap sesi kerja signifikan: tambahkan entri di `docs/update.md` sebelum push.
