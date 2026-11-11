# Kesiapan terhadap PRD v0.2

Diperbarui: 11 November 2026

Sumber: [`PRD_Sistem_Internal_Donasi_GN-OTA (2).md`](./PRD_Sistem_Internal_Donasi_GN-OTA%20(2).md)

**Kesimpulan:** repo ini adalah **demo UI dengan data mock**, bukan implementasi PRD. Semua yang terlihat di layar sudah jadi; seluruh kontrol server, keuangan, dan audit belum ada.

Legenda: **Selesai (demo)** = UI + data mock berjalan · **Sebagian** = ada tampilan/komponen tetapi belum memenuhi kebutuhan · **Belum** = belum ada.

## Fase 1 — Fondasi

### 6.1 Autentikasi dan user management

| ID | Kebutuhan | Status | Catatan |
|---|---|---|---|
| FR-UM-01 | Login email/password, hash, kebijakan password | Sebagian | Halaman `/login` validasi UI, role default administrator; tanpa sesi/hash |
| FR-UM-02 | Admin kelola akun/role, persetujuan Pengurus | Selesai (demo) | `/pengguna` CRUD users, ubah role, aktif/nonaktif; role change demo langsung (tidak approval nyata) |
| FR-UM-03 | RBAC server-side per endpoint | Sebagian | Guard role di client (Alert), bukan 403 server; `/audit` read-only untuk auditor, menu tersembunyi |
| FR-UM-04 | Reset password sekali pakai | Sebagian | Halaman `/lupa-password` UI form demo, tanpa email/token |
| FR-UM-05 | 2FA Admin/Pengurus | Belum | Prioritas P1 |
| FR-UM-06 | Sesi kedaluwarsa + log login | Belum | Prioritas P1 |
| FR-UM-07 | Otorisasi tingkat objek (proyek sendiri) | Belum | Belum ada role-based field-level filtering |

### 6.2 Dashboard

| ID | Kebutuhan | Status | Catatan |
|---|---|---|---|
| FR-DB-01 | Ringkasan status proyek, total donasi, berjalan, menunggu, selesai | Selesai (demo) | Statistik dari mock store, donut chart progress |
| FR-DB-02 | Konten sesuai role | Selesai (demo) | Panel khusus per role: Pengurus (antrean), Keuangan (saldo/pending), Pelaksana (proyek saya), Admin (data incomplete), Auditor (read-only) |
| FR-DB-03 | Indikator dana diterima/teralokasi/terealisasi/saldo | Selesai (demo) | Total penerimaan, terverifikasi, teralokasi, saldo terikat/tidak terikat |

### 6.3 Donatur dan donasi

| ID | Kebutuhan | Status | Catatan |
|---|---|---|---|
| FR-DN-01 | CRUD donatur + anonim | Selesai (demo) | In-memory store, guard hapus jika ada donasi |
| FR-DN-02 | Catat donasi + unggah bukti bank | Selesai (demo) | Form catat + field bukti (mock filename only) |
| FR-DN-03 | Arahan donatur + sifat dana | Selesai (demo) | Klasifikasi terikat/tidak terikat/dana_abadi + catatan |
| FR-DN-04 | Alokasi many-to-many donasi–proyek | Selesai (demo) | Multi-proyek checkboxes di form donasi |
| FR-DN-05 | Deteksi duplikasi | Selesai (demo) | Warning jika nominal + date exact match |
| FR-DN-06 | Donasi terverifikasi tidak bisa dihapus | Sebagian | Immutability via guard jika ada donasi linked; delete button hidden di UI |
| FR-DN-07 | Ekspor CSV/XLSX | Selesai (demo) | Daftar donasi export CSV (demo filename only) |

### 6.4 Proyek dan penerima manfaat

| ID | Kebutuhan | Status | Catatan |
|---|---|---|---|
| FR-PR-01 | Buat proyek | Selesai (demo) | Form create di `/proyek/baru`, default draft atau ajukan langsung |
| FR-PR-02 | Validasi kelengkapan sebelum diajukan | Selesai (demo) | Validasi form (judul, tujuan, lokasi, anggaran, target selesai wajib) |
| FR-PR-03 | Keputusan Pengurus + catatan wajib | Selesai (demo) | Approval workflow wired, modal keputusan setujui/kembalikan, efek status update |
| FR-PR-04 | Perubahan pasca-persetujuan = revisi | Selesai (demo) | Edit proyek disetujui ciptakan approval perubahan_proyek |
| FR-PR-05 | Arsip/soft delete proyek | Belum | Tidak ada status arsip/dihapus |
| FR-PR-06 | CRUD penerima manfaat | Selesai (demo) | Tab Penerima di detail proyek, modal tambah/edit penerima |
| FR-PR-07 | Pencarian/filter proyek | Selesai (demo) | Daftar proyek search + filter PIC/status/progress |

### 6.10 Kontrol keuangan

| ID | Kebutuhan | Status | Catatan |
|---|---|---|---|
| FR-FN-01 | Role Keuangan terpisah, Admin tidak menulis dana | Selesai (demo) | Guard on donasi form + keuangan halaman, role switcher simulasi |
| FR-FN-02 | Maker-checker | Selesai (demo) | Tampilan verifikasi donasi kolom pembuat + pemverifikasi (mock actor names) |
| FR-FN-03 | Klasifikasi dana wajib | Selesai (demo) | Terikat/tidak terikat/dana_abadi + restriction di form |
| FR-FN-04 | Buku dana append-only per klasifikasi/proyek | Selesai (demo) | Tab Buku Dana derivasi from verified donasi + realisasi approved, export CSV |
| FR-FN-05 | Dana Abadi tidak boleh dialokasikan | Selesai (demo) | Form donasi reject if selected + validation |
| FR-FN-06 | Periode fiskal + kunci data | Selesai (demo) | Tab Periode UI dengan buka/tutup periode, rekam tanggal |
| FR-FN-07 | Rekonsiliasi bank | Selesai (demo) | Tab Rekonsiliasi cocokkan bank modal, manual entry BarisBank |
| FR-FN-08 | Bukti wajib + nomor unik | Sebagian | Bukti filename required di form donasi; nomor unik belum (demo) |
| FR-FN-09 | Pemetaan kategori beban | Belum | Hanya klasifikasi donasi, belum kategori beban realisasi |
| FR-FN-10 | Ekspor paket audit | Selesai (demo) | Audit page export CSV (mock) |
| FR-FN-11 | Role Auditor baca saja + masking | Selesai (demo) | Auditor menu read-only, /audit accessible auditor only, demo masking via guard |
| FR-FN-12 | Laporan keuangan formal | Di luar sistem | Sesuai PRD |

## Fase 2 — Kontrol proyek dan keuangan

| Kelompok | ID utama | Status | Catatan |
|---|---|---|---|
| Approval management | FR-AP-01…05 | Selesai (demo) | Antrean /persetujuan, keputusan modal setujui/kembalikan, efek status update, notifikasi dropdown (UI mock data) |
| Anggaran dan alokasi | FR-BF-01…07 | Selesai (demo) | Tab Anggaran + RAB modal, Alokasi donasi–proyek via /keuangan, Realisasi catat pencairan, approval workflow |
| Penugasan dan progres | FR-PA-01…05 | Selesai (demo) | Tugaskan PIC modal, Tab Progres update status, Tab Laporan unggah dokumen laporan |
| Laporan dan dokumentasi | FR-RP-01…04 | Selesai (demo) | Tab Laporan di project detail + Tab Dokumen, unggah/hapus dokumen, ringkasan laporan /laporan page |
| Notifikasi | FR-AP-05 | Selesai (demo) | Topbar bell dropdown NotificationBell (mock data derivasi per role, tidak real-time) |
| Auditor | FR-FN-11 | Selesai (demo) | `/audit` append-only log, export CSV, gating auditor only |

## Fase 3 — Volunteer

| ID | Kebutuhan | Status | Catatan |
|---|---|---|---|
| FR-VL-01 | Kebutuhan volunteer | Selesai (demo) | Tab Kebutuhan di /relawan, CRUD kebutuhan |
| FR-VL-02 | Lowongan + formulir eksternal | Selesai (demo) | Tab Lowongan, buka/tutup, public form /relawan/daftar/[id] tanpa login |
| FR-VL-03 | Formulir pendaftaran | Selesai (demo) | Form publik dengan validasi email/hp/skill |
| FR-VL-04 | Seleksi / approval pelamar | Selesai (demo) | Tab Pelamar, terima/tolak via approval modal, status applicant update |
| FR-VL-05 | Penempatan volunteer | Belum | Belum ada modul penempatan di proyek |
| FR-VL-06 | Kehadiran volunteer | Belum | Belum ada checkin/checkout |
| FR-VL-07 | Evaluasi volunteer | Belum | Belum ada form evaluasi |

## Non-fungsional

| Area | Status | Catatan |
|---|---|---|
| Keamanan (HTTPS, CSRF, rate limit, enkripsi, IDOR) | Belum | Tidak ada backend |
| Privasi/UU PDP (masking, retensi, hak subjek) | Belum | — |
| Audit trail append-only | Belum | — |
| Soft delete + transaksi keuangan | Belum | — |
| Kinerja (≤2 detik, 100 ribu baris) | Belum diukur | Build statis, data kecil |
| Responsif + aksesibilitas dasar | Sebagian | Sudah diuji 390px, kontras AA, fokus terlihat |
| Observabilitas | Belum | — |
| Zona waktu WIB + IDR numerik | Sebagian | Format tampilan saja |

## Pertanyaan terbuka yang masih memblokir skema final

- **Q6** ambang nominal persetujuan ganda.
- **Q8** donasi non-uang.
- **Q11** hosting/infrastruktur.
- **Q13** sistem ini menggantikan atau menyuplai aplikasi akuntansi.
- **Q14** pemisahan akun Bendahara vs Staf Keuangan.
- **Q15** kebijakan Dana Abadi dan hasil investasi.
- **Q16** pembebanan overhead ke proyek.
- **Q17** Auditor cukup paket ekspor atau akun baca.
- **Q18** format mutasi bank untuk rekonsiliasi.
- **Q1/Q2/Q3/Q9/Q10/Q12/Q19** perlu konfirmasi yayasan.

## Urutan yang disarankan

1. Putuskan **Q11, Q13, Q14** dan pilih stack backend/database.
2. Bangun Fase 1 sebagai vertical slice: auth + user/role + donatur + donasi + proyek + penerima manfaat + audit log.
3. Ganti mock store dengan API; terapkan RBAC dan otorisasi objek di server.
4. Lanjut alokasi dana, persetujuan, anggaran, realisasi, buku dana, rekonsiliasi, tutup periode.
5. Terakhir laporan/dokumentasi, Auditor, ekspor audit, lalu volunteer.
