# Panduan Pengembangan Backend Laravel — Sistem Pengelolaan Donasi & Proyek

Dokumen ini menjadi cetak biru lengkap untuk membangun backend REST API menggunakan **Laravel** yang terintegrasi penuh dengan frontend [`gnota-fe`](../README.md) (Next.js 16 App Router + TypeScript).

Seluruh skema data, peran (RBAC), dan alur bisnis di bawah ini diselaraskan langsung dengan implementasi frontend aktual (`types/domain.ts`, `lib/permissions.ts`, `lib/keuangan.ts`, `mocks/*-store.ts`) serta kebutuhan produksi pada [`PRD_Sistem_Internal_Donasi_GN-OTA (2).md`](./PRD_Sistem_Internal_Donasi_GN-OTA%20(2).md).

---

## 1. Ringkasan Arsitektur & Keputusan Teknis

### 1.1 Rekomendasi Stack
| Komponen | Rekomendasi | Alasan |
|---|---|---|
| Framework | **Laravel 12** (PHP 8.3+) | Ekosistem matang (Sanctum, Policies, Queues, Validation, Storage). |
| Database | **PostgreSQL 16** (atau MySQL 8.0+) | Mendukung transaksi ACID, row-level locking (`SELECT ... FOR UPDATE`), JSONB untuk audit diff. |
| Autentikasi | **Laravel Sanctum** | Mendukung SPA Cookie (`HttpOnly`, `Secure`, `SameSite=Lax`) untuk browser Next.js maupun Bearer Token untuk pengujian/API client. |
| Otorisasi | **Laravel Policies + Middleware Role** | Penegakan RBAC & object-level authorization (anti-IDOR) di sisi server. |
| File Storage | **Disk Private (S3 / MinIO / Local Private)** | Berkas bukti transfer, nota realisasi, proposal, dan RAB tidak boleh diakses publik secara langsung; gunakan *Signed URL* berbatas waktu. |
| Queue & Cache | **Redis** (atau Database Queue untuk MVP) | Pengiriman email reset password, notifikasi, dan ekspor laporan besar. |
| Testing | **Pest PHP** (atau PHPUnit) | Pengujian feature test untuk alur keuangan, RBAC, dan integritas data. |

### 1.2 Prinsip Penting Sistem
1. **Multi-Yayasan / Generalisasi (`OrgProfile`)**: Identitas yayasan (nama, singkatan, tagline, domain email) disimpan di database (`org_profiles`), bukan di-hardcode sebagai GN-OTA.
2. **Skema 3 Role Inti (Sesuai Notulen 12 Nov & Frontend Saat Ini)**:
   - `administrator`: kelola pengguna, profil yayasan, data donatur, pencatatan & verifikasi donasi, alokasi dana, verifikasi realisasi, manajemen relawan, audit log.
   - `pengurus`: persetujuan proyek/proposal/RAB/alokasi/realisasi/laporan/penutupan/relawan, penugasan PIC, verifikasi donasi/realisasi, baca keuangan & audit log.
   - `pelaksana`: ajukan proyek + proposal + RAB, perbarui progres, catat realisasi, unggah laporan/dokumen (dibatasi pada proyek yang ditugaskan / dibuatnya).
   > **Catatan Ekstensi PRD v0.2 (Opsional Fase Lanjutan):** Jika yayasan membutuhkan pemisahan penuh sesuai PRD v0.2, sistem dapat dengan mudah diperluas ke 5 role (`administrator`, `keuangan`, `pengurus`, `pelaksana`, `auditor`) dengan memindahkan permission `writeDonasi`, `manageFinance`, `verifyRealisasi` ke role `keuangan` dan menambah role read-only `auditor`.
3. **Ketertelusuran Dana End-to-End**:
   ```
   Donatur ──▶ Donasi ──▶ Alokasi (bisa parsial %) ──▶ AlokasiItem (per pos RAB) ──▶ Realisasi (dengan bukti)
   ```
4. **Standar Data Keuangan & Waktu**:
   - Semua nominal Rupiah disimpan sebagai **`BIGINT UNSIGNED`** (Rupiah bulat) atau **`DECIMAL(18,2)`** — **jangan pernah pakai `FLOAT`/`DOUBLE`**.
   - Timestamp disimpan dalam **UTC** di database, dikonversi ke **WIB (`Asia/Jakarta`)** saat ekspor/tampilan.
   - Transaksi keuangan yang sudah terverifikasi bersifat **immutable** (tidak boleh dihapus; koreksi hanya via status/entri pembalik).
   - **Audit Log** bersifat **append-only** (hanya `INSERT`, tanpa `UPDATE`/`DELETE`).

---

## 2. Alur Kerja Website (End-to-End & Per Modul)

Bagian ini menjelaskan bagaimana pengguna berinteraksi dengan setiap halaman di website `gnota-fe` dan bagaimana backend Laravel memproses setiap langkah, status, dan efek sampingnya.

### 2.1 Gambaran Besar Alur End-to-End

```mermaid
flowchart TD
    A["1. Login & Muat Profil Yayasan (/login)"] --> B["2. Catat Donatur (/donatur/baru)"]
    B --> C["3. Catat Donasi + Bukti (/donasi/baru)"]
    C --> D["4. Verifikasi Donasi (/donasi)"]
    D --> E["5. Buat Proyek + Proposal + RAB + Alokasi Parsial (/proyek/baru)"]
    E --> F["6. Pengurus Tinjau di Antrean Persetujuan (/persetujuan)"]
    F -->|Revisi / Ditolak| E
    F -->|Disetujui| G["7. Pengurus Tugaskan PIC (/proyek/id)"]
    G --> H["8. Pelaksana Update Progres & Catat Realisasi (/proyek/id)"]
    H --> I["9. Verifikasi Realisasi (/keuangan)"]
    I --> J["10. Unggah Laporan Akhir & Ajukan Penutupan (/proyek/id)"]
    J --> K["11. Pengurus Setujui Laporan -> Status Selesai (/persetujuan)"]
    K --> L["12. Laporan Dana Donatur & Audit Log (/laporan, /audit)"]
    G -.-> M["Cabang Relawan: Kebutuhan -> Lowongan -> Form Publik (/relawan/daftar/id) -> Seleksi"]
```

### 2.2 Alur Detail Per Halaman & Modul (FE ↔ BE)

#### A. Autentikasi, Sesi, & Identitas Yayasan (`/login`, `/lupa-password`, `/403`)
1. Saat aplikasi dibuka, frontend memanggil `GET /api/v1/org-profile` agar nama yayasan, singkatan logo, dan tagline tampil dinamis (tidak hardcode GN-OTA).
2. Di halaman `/login`, frontend memanggil `GET /sanctum/csrf-cookie` lalu `POST /api/v1/auth/login` dengan `email` + `password`.
3. Backend memvalidasi kredensial, memastikan `users.aktif === true`, mencatat `last_login_at`, menulis `audit_logs`, lalu mengembalikan sesi/token dan data user + role.
4. Setiap perpindahan route internal di `AppShell`, frontend mengecek `GET /api/v1/auth/me`. Jika `401` → redirect `/login`; jika endpoint mengembalikan `403` → tampilkan pesan batas akses / redirect `/403`.
5. Alur lupa password (`/lupa-password`): user input email → `POST /api/v1/auth/forgot-password` → Laravel kirim email berisi token sekali pakai berbatas waktu → user submit password baru ke `POST /api/v1/auth/reset-password`.

#### B. Dashboard Role-Aware, Notifikasi, & Pencarian Global (`/dashboard`)
1. Frontend memanggil `GET /api/v1/dashboard` dan backend menyusun ringkasan sesuai role user login:
   - **Administrator**: total donasi, donasi menunggu verifikasi, ringkasan saldo per klasifikasi, proyek dengan data belum lengkap (belum ada PIC/deskripsi), CTA utama **Catat donasi**.
   - **Pengurus**: jumlah & daftar antrean persetujuan menunggu, ringkasan proyek & dana, CTA utama **Buka persetujuan**.
   - **Tim Pelaksana**: daftar proyek yang ditugaskan kepadanya (`pic_id = auth.id`), status progres & serapan, CTA utama **Ajukan proyek & RAB**.
2. Ikon lonceng di topbar memanggil `GET /api/v1/notifications` untuk menampilkan persetujuan menunggu, donasi `tercatat`, dan realisasi `diusulkan`.
3. Kolom pencarian global topbar memanggil `GET /api/v1/search?q=...` untuk melompat langsung ke detail proyek atau donatur sesuai kewenangan.

#### C. Donatur & Rating Keaktifan (`/donatur`, `/donatur/baru`, `/donatur/[id]`)
1. Administrator menambah atau mengubah donatur (`perorangan` / `lembaga`, kontak, alamat, catatan, opsi `anonim`).
2. Jika `anonim = true`, data asli tetap tersimpan terenkripsi di database, tetapi di semua tampilan dan ekspor non-admin backend otomatis mengubah nama menjadi `"Hamba Allah"` dan menyamarkan kontak.
3. Panel **Histori Event & Rating Donatur** memanggil `GET /api/v1/donatur/ratings`: backend menghitung frekuensi donasi, total nominal valid, peringkat (**Rate A / B / C**), dan daftar proyek yang pernah didanai.
4. Penghapusan donatur (`DELETE /api/v1/donatur/{id}`) ditolak (`409 Conflict`) bila donatur sudah memiliki minimal satu catatan donasi.

#### D. Pencatatan & Verifikasi Donasi (`/donasi`, `/donasi/baru`)
1. Administrator mengisi form `/donasi/baru`: pilih donatur, nominal, tanggal, metode (`transfer`/`tunai`/`lainnya`), klasifikasi dana (`terikat`/`tidak_terikat`/`dana_abadi`), unggah bukti transfer wajib, catatan arahan, dan (opsional) proyek tujuan.
2. Saat `donaturId + tanggal + nominal` terisi, FE dapat memanggil `GET /api/v1/donasi/check-duplicate` untuk menampilkan peringatan dini jika ada donasi identik.
3. Jika klasifikasi = `dana_abadi`, pilihan proyek dinonaktifkan di FE dan ditolak di BE.
4. Setelah disimpan (`POST /api/v1/donasi`), donasi berstatus `tercatat` dan belum masuk hitungan saldo siap alokasi.
5. Di daftar `/donasi`, Administrator atau Pengurus mengklik **Verifikasi** (`POST /api/v1/donasi/{id}/verify`):
   - **Terverifikasi**: donasi masuk Catatan Keuangan (Buku Dana) dan saldonya siap dialokasikan ke proyek. Data menjadi **immutable** (tidak bisa dihapus).
   - **Dikembalikan**: wajib mengisi alasan; donasi tidak masuk saldo dan tidak bisa dialokasikan.

#### E. Pembuatan Proyek, Proposal, RAB, & Siklus Pelaksanaan (`/proyek`, `/proyek/baru`, `/proyek/[id]`, `/proyek/[id]/ubah`)
1. **Pembuatan Proyek Terpadu (`/proyek/baru`)** oleh Administrator atau Tim Pelaksana terdiri dari 4 bagian dalam 1 submit (`POST /api/v1/proyek`):
   - *Bagian 1 — Informasi Proyek*: judul, tujuan, lokasi, deskripsi, pagu anggaran, target mulai/selesai, PIC awal (opsional).
   - *Bagian 2 — Space Proposal*: ringkasan proposal dan unggah berkas proposal.
   - *Bagian 3 — Penyusunan RAB Awal*: daftar item anggaran (`kategori`, `uraian`, `volume`, `satuan`, `hargaSatuan`) + lampiran file RAB.
   - *Bagian 4 — Penugasan Sumber Dana Parsial*: memilih donasi terverifikasi yang masih punya sisa saldo, menentukan porsi persen (`30%`/`50%`/`70%`/`100%` atau manual), lalu menautkannya ke pos RAB tertentu.
   - Jika opsi **Ajukan langsung** dicentang → status proyek menjadi `diajukan` dan otomatis masuk antrean `/persetujuan`. Jika tidak → tersimpan sebagai `draft`.
2. **Edit Proyek (`/proyek/[id]/ubah`)**:
   - Jika proyek masih `draft` / `perlu_revisi` → perubahan langsung tersimpan.
   - Jika proyek sudah `disetujui` / `berjalan` → perubahan disimpan sebagai pengajuan revisi (`approvals` tipe `perubahan_proyek`) dan status proyek pindah ke `perlu_revisi` sampai disetujui Pengurus.
3. **Halaman Detail Proyek (`/proyek/[id]`)** memuat aksi header (Ajukan, Tinjau, Tugaskan PIC, Ajukan Penutupan) dan tab operasional:
   - **Tab Ringkasan**: informasi proyek, metrik anggaran/serapan, serta panel **Space Proposal & RAB**.
   - **Tab Anggaran (RAB)**: daftar pos RAB dengan kolom sumber dana terhubung, realisasi per pos, dan **Gap Pendanaan** (`Total RAB - Komitmen Dana`). Tersedia aksi **Tautkan dana** (alokasi langsung dari master donasi) dan tombol shortcut **Realisasi** per baris RAB yang otomatis mengisi pos RAB & sumber dana di modal realisasi.
   - **Tab Donasi**: daftar donasi yang terhubung ke proyek (`Donatur → Alokasi → Item RAB`) beserta master donasi yang masih punya sisa saldo.
   - **Tab Realisasi**: daftar pengeluaran proyek dan modal pencatatan realisasi baru (`POST /api/v1/proyek/{id}/realisasi`) dengan validasi `nominal <= sisa alokasi_item` dan unggah nota wajib.
   - **Tab Progres**: timeline pembaruan progres (`persen`, status `berjalan`/`ditunda`/`laporan_diajukan`, catatan, kendala).
   - **Tab Laporan & Dokumen**: unggah dokumen (`proposal`, `rab`, `bukti`, `laporan`, `dokumentasi`, `lainnya`). Unggah laporan akhir mendorong status ke `laporan_diajukan` dan membuat antrean persetujuan `laporan`.
   - **Tab Penerima Manfaat**: CRUD daftar penerima manfaat proyek.

#### F. Antrean Persetujuan Pengurus (`/persetujuan`)
1. Semua permintaan yang butuh keputusan Pengurus terkumpul di `/persetujuan` (tab **Menunggu** dan **Riwayat**): `proyek`, `perubahan_proyek`, `anggaran`, `alokasi`, `realisasi`, `laporan`, `penutupan`, `relawan`.
2. Pengurus membuka modal **Tinjau** lalu memilih `Setujui`, `Tolak`, atau `Minta Revisi` (catatan wajib saat Tolak/Revisi) → `POST /api/v1/approvals/{id}/decide`.
3. Backend memastikan `pemutus_id !== pemohon_id`, membekukan keputusan (immutable), menjalankan efek samping ke tabel terkait secara atomik, menulis `audit_logs`, dan mengirim notifikasi ke pemohon.

#### G. Catatan Keuangan, Alokasi Parsial, & Verifikasi Realisasi (`/keuangan`)
Halaman `/keuangan` (akses Administrator & Pengurus) memiliki 3 tab ringkas:
1. **Catatan Historis**: menampilkan arus dana masuk (donasi terverifikasi) dan dana keluar (realisasi disetujui/dibukukan) lengkap dengan pencarian, filter jenis/klasifikasi, ringkasan saldo per klasifikasi (`terikat`, `tidak_terikat`, `dana_abadi`), dan ekspor CSV.
2. **Alokasi Dana**: menampilkan seluruh alokasi dan menyediakan modal buat alokasi baru (`POST /api/v1/alokasi`) dengan dukungan alokasi parsial (%) serta pemetaan ke pos RAB (`alokasi_items`), lalu masuk antrean persetujuan Pengurus.
3. **Verifikasi Realisasi**: menampilkan realisasi berstatus `diusulkan` yang dicatat Pelaksana; Administrator/Pengurus memeriksa bukti lalu memutus (`diverifikasi`/`disetujui`/`perlu_perbaikan`/`ditolak`) dengan syarat `verifikator_id !== pencatat_id`.

#### H. Laporan & Riwayat Aktivitas (`/laporan`, `/audit`)
1. **`/laporan` (Tab Laporan Proyek)**: rekap seluruh proyek (status, PIC, anggaran, serapan, progres, dokumen laporan) + verifikasi dokumen laporan + ekspor CSV.
2. **`/laporan` (Tab Dana Donatur)**: menampilkan ketertelusuran penuh per donasi (`Donasi → Alokasi → Item RAB → Realisasi`), ringkasan Total Donasi / Teralokasi / Terealisasi / Sisa, pencarian, dan ekspor CSV.
3. **`/audit`**: log kronologis append-only seluruh aksi krusial (siapa, role, kapan, entitas, detail) dengan filter role, pencarian, dan ekspor CSV (hanya Administrator & Pengurus).

#### I. Modul Relawan Internal & Formulir Publik (`/relawan`, `/relawan/daftar/[id]`)
1. Administrator/Pengurus mengajukan kebutuhan relawan untuk proyek aktif (`POST /api/v1/relawan/requests`) atau membuat lowongan cepat (`POST /api/v1/relawan/postings`).
2. Persetujuan Pengurus atas kebutuhan relawan otomatis membuka lowongan berstatus `dibuka` dan menghasilkan tautan publik `/relawan/daftar/[id]`.
3. Pihak eksternal (calon relawan) membuka tautan publik **tanpa login** → frontend memuat detail lowongan terbatas dari `GET /api/v1/public/relawan/postings/{id}` → calon relawan mengisi nama, kontak, keahlian, ketersediaan, dan persetujuan data pribadi → `POST /api/v1/public/relawan/postings/{id}/apply`.
4. Pelamar masuk ke tab **Daftar Pendaftar** di `/relawan` dengan status `baru`; Administrator/Pengurus meninjau lalu menetapkan `diterima` atau `ditolak`, serta dapat menutup/membuka kembali lowongan kapan saja.

#### J. Manajemen Pengguna & Profil Yayasan (`/pengguna`)
1. Hanya Administrator yang dapat mengubah **Profil Yayasan** (manual atau lewat preset) melalui `PUT /api/v1/org-profile`. Perubahan langsung berlaku ke seluruh tampilan website.
2. Administrator menambah akun baru (tidak ada registrasi mandiri publik), mengubah role (`administrator`/`pengurus`/`pelaksana`), dan mengaktifkan/menonaktifkan akun dengan guard: tidak boleh menonaktifkan diri sendiri dan minimal harus tersisa 1 Administrator aktif.

### 2.3 Diagram State Machine Status Inti

#### Siklus Status Proyek (`ProjectStatus`)
```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> diajukan: Ajukan proyek
    diajukan --> dalam_verifikasi: Ditinjau Pengurus
    diajukan --> disetujui: Disetujui Pengurus
    dalam_verifikasi --> disetujui: Disetujui
    dalam_verifikasi --> perlu_revisi: Minta revisi
    dalam_verifikasi --> ditolak: Ditolak
    diajukan --> perlu_revisi: Minta revisi
    diajukan --> ditolak: Ditolak
    perlu_revisi --> diajukan: Ajukan ulang
    disetujui --> ditugaskan: Pengurus tunjuk PIC
    disetujui --> perlu_revisi: Edit pasca-persetujuan
    ditugaskan --> berjalan: Mulai pelaksanaan
    berjalan --> ditunda: Ditunda sementara
    ditunda --> berjalan: Dilanjutkan
    berjalan --> laporan_diajukan: Unggah laporan akhir
    laporan_diajukan --> berjalan: Laporan diminta revisi
    laporan_diajukan --> selesai: Laporan & penutupan disetujui
    disetujui --> dibatalkan: Dibatalkan Pengurus
    berjalan --> dibatalkan: Dibatalkan Pengurus
    selesai --> [*]
```

#### Siklus Status Donasi & Realisasi
```mermaid
flowchart LR
    subgraph Donasi
        D1["tercatat"] -->|Verifikasi| D2["terverifikasi"]
        D1 -->|Kembalikan + alasan| D6["dikembalikan"]
        D2 -->|Alokasi < 100%| D3["teralokasi_sebagian"]
        D2 -->|Alokasi = 100%| D4["teralokasi_penuh"]
        D3 -->|Alokasi = 100%| D4
        D4 -->|Realisasi = 100%| D5["habis_terpakai"]
    end

    subgraph Realisasi
        R1["diusulkan (Pelaksana)"] -->|Cek bukti| R2["diverifikasi"]
        R1 -->|Perlu revisi| R5["perlu_perbaikan"]
        R1 -->|Tolak| R6["ditolak"]
        R5 -->|Perbaiki & kirim ulang| R1
        R2 -->|Setuju| R3["disetujui"]
        R3 --> R4["dibukukan / terkunci"]
    end
```

---

## 3. Setup Proyek & Struktur Folder

### 3.1 Inisialisasi Laravel
```bash
composer create-project laravel/laravel gnota-be
cd gnota-be
php artisan install:api
php artisan config:publish cors
```

Konfigurasi `.env` penting:
```env
APP_NAME="Sistem Donasi Yayasan"
APP_TIMEZONE=UTC
APP_LOCALE=id

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=gnota_db
DB_USERNAME=postgres
DB_PASSWORD=secret

FRONTEND_URL=http://localhost:3000
SANCTUM_STATEFUL_DOMAINS=localhost:3000,127.0.0.1:3000
SESSION_DOMAIN=localhost
SESSION_DRIVER=database
FILESYSTEM_DISK=private
```

Pastikan di `config/cors.php`:
- `'paths' => ['api/*', 'sanctum/csrf-cookie']`
- `'allowed_origins' => [env('FRONTEND_URL', 'http://localhost:3000')]`
- `'supports_credentials' => true`

### 3.2 Struktur Folder yang Disarankan
```text
app/
├── Enums/
│   ├── Role.php
│   ├── DonorType.php
│   ├── FundClass.php
│   ├── PaymentMethod.php
│   ├── ProjectStatus.php
│   ├── DonationStatus.php
│   ├── RealizationStatus.php
│   ├── ApprovalType.php
│   ├── ApprovalStatus.php
│   └── DocumentType.php
├── Http/
│   ├── Controllers/Api/V1/
│   │   ├── AuthController.php
│   │   ├── OrgProfileController.php
│   │   ├── DashboardController.php
│   │   ├── NotificationController.php
│   │   ├── UserController.php
│   │   ├── DonaturController.php
│   │   ├── DonasiController.php
│   │   ├── ProyekController.php
│   │   ├── PenerimaManfaatController.php
│   │   ├── AnggaranItemController.php
│   │   ├── AlokasiController.php
│   │   ├── RealisasiController.php
│   │   ├── ProgresUpdateController.php
│   │   ├── DokumenProyekController.php
│   │   ├── KeuanganController.php
│   │   ├── ApprovalController.php
│   │   ├── LaporanController.php
│   │   ├── AuditLogController.php
│   │   ├── RelawanController.php
│   │   └── PublicRelawanController.php
│   ├── Middleware/
│   │   └── EnsureUserActive.php
│   ├── Requests/          # FormRequest terpisah per endpoint
│   └── Resources/         # JsonResource (output camelCase sesuai FE)
├── Models/
├── Policies/              # RBAC + Object-level authorization
├── Services/
│   ├── AuditLogger.php
│   ├── DonasiService.php
│   ├── ProyekService.php
│   ├── AlokasiService.php
│   ├── RealisasiService.php
│   ├── ApprovalService.php
│   ├── KeuanganService.php
│   └── FileStorageService.php
```

> **Tip Integrasi FE:** Frontend `gnota-fe` menggunakan properti `camelCase` (`donaturId`, `targetSelesai`, `hargaSatuan`, `persenDariDonasi`, dll. di `types/domain.ts`). Gunakan Laravel `JsonResource` untuk memetakan kolom `snake_case` database ke JSON `camelCase` agar migrasi frontend dari `mocks/*` ke API berjalan mulus tanpa ubah banyak komponen UI.

---

## 4. Konvensi Response API

### Sukses (Single Resource)
```json
{
  "data": { ... },
  "message": "Donasi berhasil dicatat."
}
```

### Sukses (List + Pagination)
```json
{
  "data": [ ... ],
  "meta": {
    "currentPage": 1,
    "perPage": 10,
    "total": 42,
    "lastPage": 5
  }
}
```

### Error Validasi (`422 Unprocessable Entity`)
```json
{
  "message": "Data tidak valid.",
  "errors": {
    "nominal": ["Nominal melebihi sisa dana donasi yang tersedia."]
  }
}
```

### Status HTTP Standar
- `200 OK` / `201 Created` / `204 No Content`
- `401 Unauthorized` (belum login / sesi kedaluwarsa)
- `403 Forbidden` (role tidak berwenang atau melanggar object-level policy)
- `404 Not Found`
- `409 Conflict` (melanggar transisi state machine / duplikasi bukti / tidak bisa hapus karena berelasi)
- `422 Unprocessable Entity` (gagal validasi bisnis/input)
- `429 Too Many Requests` (rate limit login / form publik relawan)

---

## 5. Skema Database (Migrations)

Disarankan memakai **ULID** atau **UUID** sebagai primary key (Laravel `HasUlids`), agar tidak rawan enumerasi ID (IDOR) dan cocok dengan tipe `id: string` di frontend.

### 5.1 `org_profiles`
Menyimpan identitas yayasan (fitur Profil Yayasan di `/pengguna`).
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | ulid PK | |
| `slug` | string unique | `gnota`, `custom`, dll. |
| `nama` | string(150) | Nama yayasan/organisasi |
| `singkatan` | string(10) | Maks. 4 huruf untuk badge logo |
| `tagline` | string(150) | |
| `deskripsi` | text nullable | |
| `domain_email` | string(100) | |
| `is_active` | boolean default true | |
| `timestamps` | | |

### 5.2 `users`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | ulid PK | |
| `nama` | string(150) | |
| `email` | string(150) unique | |
| `password` | string | Hash Argon2id / Bcrypt |
| `role` | string(30) index | `administrator`, `pengurus`, `pelaksana` |
| `aktif` | boolean default true | User nonaktif langsung ditolak login & middleware |
| `last_login_at` | timestamp nullable | |
| `two_factor_secret` | text nullable | Opsional P1 (2FA Admin/Pengurus) |
| `remember_token` | string nullable | |
| `timestamps` | | |
| `softDeletes` | | Tidak hapus permanen |

### 5.3 `donaturs`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | ulid PK | |
| `nama` | string(150) | |
| `tipe` | string(20) | `perorangan`, `lembaga` |
| `kontak` | text | **Terenkripsi** (`cast: encrypted`) untuk kepatuhan UU PDP |
| `anonim` | boolean default false | Jika true, tampil `"Hamba Allah"` & kontak dimasking untuk non-admin |
| `alamat` | text nullable | |
| `catatan` | text nullable | |
| `timestamps` | | |
| `softDeletes` | | Dilarang hapus jika masih punya relasi `donasis` |

### 5.4 `donasis`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | ulid PK | |
| `kode` | string(30) unique | Contoh: `DON-2026-0001` (berurutan tanpa celah) |
| `donatur_id` | ulid FK → `donaturs.id` | `restrictOnDelete()` |
| `nominal` | bigint unsigned | Dalam Rupiah |
| `tanggal` | date index | |
| `metode` | string(20) | `transfer`, `tunai`, `lainnya` |
| `klasifikasi` | string(30) index | `terikat`, `tidak_terikat`, `dana_abadi` |
| `status` | string(30) index | `tercatat`, `terverifikasi`, `teralokasi_sebagian`, `teralokasi_penuh`, `habis_terpakai`, `dana_umum`, `dikembalikan` |
| `catatan` | text nullable | Arahan penggunaan dari donatur |
| `bukti_no` | string(60) unique nullable | Nomor bukti unik |
| `bukti_nama` | string(255) | Nama file asli |
| `bukti_path` | string(255) | Path pada disk `private` |
| `bukti_hash` | string(64) nullable | SHA-256 berkas |
| `created_by` | ulid FK → `users.id` | Pencatat |
| `verified_by` | ulid nullable FK → `users.id` | Verifikator |
| `verified_at` | timestamp nullable | |
| `alasan_pengembalian` | text nullable | Wajib jika status `dikembalikan` |
| `timestamps` | | Tidak ada `softDeletes` untuk transaksi terverifikasi (immutable) |

**Tabel pivot opsional `donasi_proyek`** (arahan proyek awal saat pencatatan donasi):
- `donasi_id` (FK), `proyek_id` (FK), primary composite `(donasi_id, proyek_id)`.

### 5.5 `proyeks`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | ulid PK | |
| `kode` | string(30) unique | Contoh: `PRJ-2026-001` |
| `judul` | string(200) | |
| `tujuan` | text | |
| `deskripsi` | text nullable | |
| `lokasi` | string(200) | |
| `status` | string(30) index | `draft`, `diajukan`, `dalam_verifikasi`, `disetujui`, `ditolak`, `perlu_revisi`, `ditugaskan`, `berjalan`, `laporan_diajukan`, `selesai`, `dibatalkan`, `ditunda` |
| `anggaran` | bigint unsigned | Pagu anggaran proyek |
| `target_mulai` | date nullable | |
| `target_selesai` | date | |
| `pic_id` | ulid nullable FK → `users.id` | Penanggung jawab (role `pelaksana`) |
| `created_by` | ulid FK → `users.id` | Pembuat proyek |
| `progress` | unsignedTinyInteger default 0 | 0–100 |
| `proposal_ringkasan` | text nullable | Space Proposal |
| `proposal_file_nama` | string(255) nullable | |
| `proposal_file_path` | string(255) nullable | |
| `revisi_ke` | unsignedSmallInteger default 1 | Bertambah saat perubahan pasca-persetujuan |
| `timestamps` | | |
| `softDeletes` | | Pengarsipan (FR-PR-05) |

### 5.6 `penerima_manfaats`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | ulid PK | |
| `proyek_id` | ulid FK → `proyeks.id` | |
| `nama` | string(150) | |
| `kategori` | string(100) | Mis. Siswa SD, Sekolah, Komunitas |
| `lokasi` | string(200) | |
| `kontak` | text nullable | Terenkripsi (`cast: encrypted`) |
| `catatan` | text nullable | |
| `timestamps` | | |

### 5.7 `anggaran_items` (RAB Proyek)
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | ulid PK | |
| `proyek_id` | ulid FK → `proyeks.id` | |
| `kategori` | string(100) | Mis. Program, Operasional, Logistik |
| `uraian` | string(255) | |
| `volume` | decimal(12,2) | |
| `satuan` | string(50) | paket, unit, orang, bulan, dll. |
| `harga_satuan` | bigint unsigned | |
| `total` | bigint unsigned | Dihitung di server: `round(volume * harga_satuan)` |
| `timestamps` | | |

### 5.8 `alokasis` & `alokasi_items` (Jembatan Ketertelusuran Dana)
**Tabel `alokasis`** (many-to-many Donasi ↔ Proyek, mendukung alokasi parsial %):
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | ulid PK | |
| `donasi_id` | ulid FK → `donasis.id` | |
| `proyek_id` | ulid FK → `proyeks.id` | |
| `nominal` | bigint unsigned | Nominal dialokasikan |
| `persen_dari_donasi` | decimal(5,2) nullable | Persentase dari total nominal donasi (mis. 30.00) |
| `catatan` | text nullable | Catatan alokasi parsial |
| `tanggal` | date | |
| `status` | string(20) index | `diusulkan`, `disetujui`, `ditolak` |
| `dibuat_oleh` | ulid FK → `users.id` | |
| `diputuskan_oleh` | ulid nullable FK → `users.id` | |
| `diputuskan_pada` | timestamp nullable | |
| `timestamps` | | |

**Tabel `alokasi_items`** (tautan Alokasi → Pos RAB spesifik):
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | ulid PK | |
| `alokasi_id` | ulid FK → `alokasis.id` | `cascadeOnDelete()` |
| `anggaran_item_id` | ulid FK → `anggaran_items.id` | |
| `nominal` | bigint unsigned | |
| `timestamps` | | |

### 5.9 `realisasis`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | ulid PK | |
| `kode` | string(30) unique | Contoh: `RLZ-2026-0001` |
| `proyek_id` | ulid FK → `proyeks.id` | |
| `anggaran_item_id` | ulid nullable FK → `anggaran_items.id` | |
| `alokasi_item_id` | ulid nullable FK → `alokasi_items.id` | Kunci telusur balik hingga Donatur |
| `tanggal` | date index | |
| `nominal` | bigint unsigned | |
| `kategori` | string(100) | |
| `penerima` | string(150) | Penerima pembayaran / vendor |
| `uraian` | text | |
| `bukti_no` | string(60) unique nullable | |
| `bukti_nama` | string(255) | Wajib diunggah |
| `bukti_path` | string(255) | Path pada disk `private` |
| `bukti_hash` | string(64) nullable | SHA-256 |
| `status` | string(30) index | `diusulkan`, `diverifikasi`, `disetujui`, `dibukukan`, `terkunci`, `perlu_perbaikan`, `ditolak` |
| `pencatat_id` | ulid FK → `users.id` | |
| `verifikator_id` | ulid nullable FK → `users.id` | Wajib `!= pencatat_id` (maker-checker) |
| `catatan_verifikasi` | text nullable | |
| `verified_at` | timestamp nullable | |
| `timestamps` | | |

### 5.10 `approvals` (Antrean & Riwayat Persetujuan — Immutable)
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | ulid PK | |
| `tipe` | string(30) index | `proyek`, `perubahan_proyek`, `anggaran`, `alokasi`, `realisasi`, `laporan`, `penutupan`, `relawan` |
| `objek_id` | ulid index | ID entitas target (`proyeks`, `alokasis`, `realisasis`, `volunteer_requests`, dll.) |
| `judul` | string(200) | |
| `ringkasan` | text | |
| `payload_perubahan` | jsonb nullable | Snapshot perubahan (untuk `perubahan_proyek`) |
| `pemohon_id` | ulid FK → `users.id` | |
| `status` | string(20) index | `menunggu`, `disetujui`, `ditolak`, `revisi` |
| `catatan` | text nullable | Wajib saat `ditolak` atau `revisi` |
| `pemutus_id` | ulid nullable FK → `users.id` | Wajib `!= pemohon_id` |
| `waktu_diajukan` | timestamp | |
| `waktu_keputusan` | timestamp nullable | Setelah terisi, baris tidak boleh diubah lagi |
| `timestamps` | | |

### 5.11 `progres_updates` & `dokumen_proyeks`
**`progres_updates`**:
- `id` (ulid), `proyek_id` (FK), `persen` (0–100), `status` (ProjectStatus), `catatan` (text), `kendala` (text nullable), `tanggal` (date), `pembuat_id` (FK → `users.id`), `timestamps`.

**`dokumen_proyeks`**:
- `id` (ulid), `proyek_id` (FK), `jenis` (`proposal`, `rab`, `bukti`, `laporan`, `dokumentasi`, `lainnya`), `nama` (string), `path` (string private), `mime_type` (string), `ukuran_bytes` (bigint), `sha256_hash` (string 64), `diunggah_oleh` (FK → `users.id`), `tanggal` (date), `status` (`menunggu`, `diterima`, `ditolak`), `verified_by` (FK nullable), `timestamps`.

### 5.12 Modul Relawan (`volunteer_requests`, `volunteer_postings`, `volunteer_applicants`)
- **`volunteer_requests`**: `id`, `proyek_id` (FK), `posisi`, `jumlah` (unsignedInt), `keahlian`, `mulai` (date), `selesai` (date), `status` (`diusulkan`, `disetujui`, `ditolak`), `created_by` (FK), `timestamps`.
- **`volunteer_postings`**: `id`, `request_id` (FK nullable, mendukung pembuatan lowongan cepat), `proyek_id` (FK), `judul`, `deskripsi`, `lokasi`, `status` (`dibuka`, `ditutup`), `timestamps`.
- **`volunteer_applicants`**: `id`, `posting_id` (FK), `nama`, `kontak` (encrypted), `keahlian`, `ketersediaan`, `status` (`baru`, `diterima`, `ditolak`), `persetujuan_pdp` (boolean), `ip_address` (string nullable), `reviewed_by` (FK nullable), `timestamps`.

### 5.13 `audit_logs` (Append-Only)
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | ulid PK | |
| `waktu` | timestamp index | Default `CURRENT_TIMESTAMP` |
| `actor_id` | ulid nullable FK → `users.id` | |
| `aktor_nama` | string(150) | Denormalisasi agar historis tetap utuh |
| `role` | string(30) index | |
| `aksi` | string(150) | Contoh: `"Memverifikasi donasi"`, `"Keputusan disetujui"` |
| `entitas` | string(50) index | `Donasi`, `Proyek`, `Alokasi`, `Realisasi`, `Approval`, `Pengguna`, `Yayasan`, `Relawan` |
| `entitas_id` | string(64) index | |
| `detail` | text | Ringkasan bahasa manusia |
| `before_json` | jsonb nullable | Nilai sebelum perubahan |
| `after_json` | jsonb nullable | Nilai sesudah perubahan |
| `ip_address` | string(45) nullable | |
| `user_agent` | text nullable | |

> **Proteksi Database:** Di model `AuditLog`, set `public $timestamps = false;` dan lempar exception pada event `updating` serta `deleting` agar tidak bisa dimodifikasi secara tidak sengaja dari kode aplikasi.

### 5.14 Tabel Opsional (PRD Fase Lanjutan)
Jika yayasan mengaktifkan fitur akuntansi/enterprise di fase berikutnya:
- `periode_fiskals` (`label`, `mulai`, `selesai`, `status`: `terbuka`/`tertutup`, `ditutup_oleh`, `ditutup_pada`)
- `baris_banks` (`tanggal`, `nominal`, `keterangan`, `status`: `belum`/`cocok`/`selisih`, `donasi_id`)
- `approval_thresholds` (`jenis_transaksi`, `nominal_minimum`, `jumlah_penyetuju`)
- `volunteer_placements` & `volunteer_attendances`

---

## 6. Matriks Hak Akses (RBAC) & Policy Server-Side

Terapkan aturan ini melalui **Laravel Policies** dan **Middleware**, selaras dengan `lib/permissions.ts`:

| Kemampuan | `administrator` | `pengurus` | `pelaksana` | Aturan Tambahan / Object-Level |
|---|---|---|---|---|
| Kelola pengguna & role | ✅ | ❌ | ❌ | Tidak boleh nonaktifkan diri sendiri; minimal 1 admin aktif |
| Kelola profil yayasan | ✅ | ❌ | ❌ | Baca boleh semua user login |
| CRUD Donatur | ✅ | Baca | ❌ | Hapus ditolak (409) jika sudah ada donasi terkait |
| Catat Donasi | ✅ | ❌ | ❌ | Bukti transaksi wajib; `dana_abadi` dilarang pilih proyek |
| Verifikasi / Kembalikan Donasi | ✅ | ✅ | ❌ | Idealnya `verified_by != created_by` (maker-checker) |
| Buat & Ubah Proyek / Proposal / RAB | ✅ | ❌ | ✅ | Pelaksana hanya boleh ubah proyek miliknya (`pic_id` / `created_by`) |
| Setujui / Tolak / Revisi (Antrean) | ❌ | ✅ | ❌ | `pemutus_id != pemohon_id` (separation of duties) |
| Tugaskan PIC Proyek | ❌ | ✅ | ❌ | PIC harus user aktif ber-role `pelaksana` |
| Update Progres & Unggah Laporan | ✅ | ❌ | ✅ | Pelaksana hanya pada proyek yang ditugaskan (`pic_id = auth.id`) |
| Catat Realisasi | ✅ | ❌ | ✅ | Pelaksana hanya proyek sendiri; nominal ≤ sisa `alokasi_item` |
| Verifikasi Realisasi | ✅ | ✅ | ❌ | `verifikator_id != pencatat_id` |
| Baca Catatan Keuangan & Alokasi | ✅ | ✅ | ❌ | Kelola alokasi dana hanya `administrator` |
| Baca & Ekspor Audit Log | ✅ | ✅ | ❌ | Read-only untuk keduanya |
| Kelola Relawan (kebutuhan/lowongan/seleksi) | ✅ | ✅ | Baca | Formulir publik `/public/relawan/*` tanpa login |

---

## 7. Aturan Bisnis Kritis (Service Layer)

Seluruh logika inti wajib hidup di `app/Services/*` dan dibungkus `DB::transaction()` agar aman dari race condition.

### 7.1 Perhitungan Saldo & Ketertelusuran (`KeuanganService` / `AlokasiService`)
1. **Status Realisasi Terhitung:** `['diverifikasi', 'disetujui', 'dibukukan', 'terkunci']`.
2. **Sisa Dana Donasi (`donasiSisa`):**
   - Hanya donasi dengan status bukan `tercatat` & bukan `dikembalikan`, dan `klasifikasi != 'dana_abadi'` yang boleh dialokasikan.
   - `teralokasi = SUM(alokasis.nominal)` di mana `donasi_id = X` dan `status IN ('diusulkan', 'disetujui')`.
   - `sisa = MAX(donasi.nominal - teralokasi, 0)`.
   - Gunakan `Donasi::whereKey($id)->lockForUpdate()->first()` sebelum membuat alokasi baru agar dua request bersamaan tidak menyebabkan over-allocation!
   - Setelah alokasi disetujui/dibuat, perbarui status donasi secara otomatis (`teralokasi_sebagian` jika `0 < teralokasi < nominal`, `teralokasi_penuh` jika `teralokasi == nominal`, `habis_terpakai` jika seluruh dana sudah terealisasi).
3. **Alokasi Parsial & Tautan ke Pos RAB (`AlokasiItem`):**
   - Jika `persenDariDonasi` diisi, hitung `nominal = round(donasi.nominal * persen / 100)` dan pastikan `nominal <= sisa`.
   - Jika ditautkan ke `anggaran_item_id`, pastikan `anggaran_item.proyek_id === alokasi.proyek_id`.
4. **Validasi Realisasi (`RealisasiService`):**
   - Jika memakai `alokasi_item_id`: hitung `terpakai = SUM(realisasis.nominal)` pada `alokasi_item_id` dengan status terhitung; tolak (`422`) jika `nominal > (alokasi_item.nominal - terpakai)`.
   - Jika total realisasi proyek mendekati/melebihi `proyek.anggaran`, kirim flag peringatan / wajibkan approval Pengurus.
   - Bukti nota/kuitansi wajib diunggah.

### 7.2 Pembuatan Proyek Terpadu (`ProyekService::create`)
Sesuai form 4 bagian di `/proyek/baru`, endpoint `POST /api/v1/proyek` menerima payload gabungan dalam **1 transaksi atomik**:
1. Data dasar proyek (`judul`, `tujuan`, `deskripsi`, `lokasi`, `anggaran`, `targetMulai`, `targetSelesai`, `picId`).
2. Space Proposal (`proposalRingkasan`, file proposal opsional → simpan juga ke `dokumen_proyeks` jenis `proposal`).
3. Daftar item RAB awal (`rabItems[]` → simpan ke `anggaran_items` + lampiran file RAB opsional ke `dokumen_proyeks` jenis `rab`). Nilai `anggaran` proyek minimal `max(input_anggaran, sum(rabItems.total))`.
4. Penugasan Sumber Dana awal (`fundAssignments[]`: `{ donasiId, nominal, persenDariDonasi, rabTempIndex, catatan }` → buat `alokasis` + `alokasi_items` + antrean approval `alokasi` jika perlu).
5. Jika flag `ajukan = true`: set status proyek menjadi `diajukan` dan otomatis buat record `approvals` bertipe `proyek`. Jika `false`, simpan sebagai `draft`.

### 7.3 Perubahan Proyek Pasca-Persetujuan
- Jika proyek sudah berstatus `disetujui` / `ditugaskan` / `berjalan`, dan ada perubahan pada `tujuan`, `anggaran`, atau `target_selesai`:
  - Simpan usulan perubahan di `approvals` (`tipe = 'perubahan_proyek'`, `payload_perubahan = {...}`).
  - Ubah status proyek menjadi `perlu_revisi` (atau tahan penerapan sampai disetujui Pengurus).

### 7.4 Efek Samping Keputusan Approval (`ApprovalService::decide`)
Saat Pengurus memutus sebuah `Approval` (`APPROVED` → `disetujui`, `REJECTED` → `ditolak`, `REVISION` → `revisi`):
- Validasi: `approval.status === 'menunggu'`, `auth.id !== approval.pemohon_id`, dan `catatan` wajib diisi jika `REJECTED` atau `REVISION`.
- Update efek samping berdasarkan `approval.tipe` dalam transaksi yang sama:
  - `proyek` / `perubahan_proyek`: update `proyeks.status` (`disetujui` / `ditolak` / `perlu_revisi`); jika `perubahan_proyek` disetujui, terapkan `payload_perubahan` & naikkan `revisi_ke`.
  - `alokasi`: update `alokasis.status` (`disetujui` / `ditolak`) & hitung ulang status `donasis`.
  - `realisasi`: update `realisasis.status` (`disetujui` / `ditolak` / `perlu_perbaikan`).
  - `laporan`: update `proyeks.status` (`selesai` jika disetujui, kembali ke `berjalan` jika ditolak/revisi).
  - `penutupan`: validasi laporan akhir sudah diverifikasi sebelum mengizinkan `selesai`.
  - `relawan`: update `volunteer_requests.status`; jika disetujui, otomatis buat `volunteer_postings` berstatus `dibuka`.
- Catat ke `audit_logs` dan kirim notifikasi in-app ke pemohon.

### 7.5 Histori Event & Rating Donatur (`/donatur`)
Sesuai komponen `DonaturRiwayatRating`, hitung secara dinamis di backend:
- `frekuensiDonasi`: jumlah donasi valid (bukan `dikembalikan`).
- `totalDonasi`: total nominal donasi valid.
- `rate`: aturan peringkat yang dapat dikonfigurasi (misalnya di `config/gnota.php`):
  - **Rate A**: `frekuensi >= 4` atau `totalDonasi >= 25_000_000`
  - **Rate B**: `frekuensi >= 2` atau `totalDonasi >= 5_000_000`
  - **Rate C**: lainnya
- `riwayatEvent`: daftar proyek yang didanai donatur tersebut (via `donasis → alokasis → proyeks`).

---

## 8. Spesifikasi Endpoint REST API (`/api/v1`)

### 8.1 Autentikasi & Profil Yayasan
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| `GET` | `/sanctum/csrf-cookie` | Publik | Inisialisasi CSRF cookie untuk SPA Next.js |
| `POST` | `/api/v1/auth/login` | Publik (rate limit 5/mnt) | Email + password, cek `aktif = true`, catat `last_login_at` & audit log |
| `POST` | `/api/v1/auth/logout` | Auth | Cabut sesi/token |
| `GET` | `/api/v1/auth/me` | Auth | Profil user login + daftar permissions |
| `POST` | `/api/v1/auth/forgot-password` | Publik (rate limit) | Kirim tautan reset password sekali pakai |
| `POST` | `/api/v1/auth/reset-password` | Publik | Reset password dengan token valid |
| `GET` | `/api/v1/org-profile` | Publik / Auth | Identitas yayasan aktif (dipakai juga di halaman login & form publik) |
| `PUT` | `/api/v1/org-profile` | `administrator` | Ubah nama, singkatan, tagline, domain email, deskripsi |

### 8.2 Dashboard & Notifikasi
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| `GET` | `/api/v1/dashboard` | Auth | Ringkasan role-aware: KPI donasi, breakdown proyek, grafik donasi bulanan, ringkasan dana per klasifikasi, antrean menunggu, proyek PIC (`pelaksana`), data belum lengkap (`administrator`) |
| `GET` | `/api/v1/notifications` | Auth | Daftar notifikasi in-app (persetujuan menunggu, donasi/realisasi menunggu verifikasi, hasil keputusan) |
| `PATCH` | `/api/v1/notifications/{id}/read` | Auth | Tandai notifikasi sudah dibaca |
| `POST` | `/api/v1/notifications/read-all` | Auth | Tandai semua dibaca |
| `GET` | `/api/v1/search?q=` | Auth | Pencarian global topbar (proyek + donatur sesuai hak akses) |

### 8.3 Pengguna (`/pengguna`)
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| `GET` | `/api/v1/users` | `administrator`, `pengurus` | Filter `q`, `role`, `aktif` (dipakai juga dropdown PIC) |
| `POST` | `/api/v1/users` | `administrator` | Buat user baru + kirim email set password / password awal |
| `PATCH` | `/api/v1/users/{id}` | `administrator` | Ubah nama, role, atau status `aktif` (guard self-disable & last admin) |

### 8.4 Donatur (`/donatur`)
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| `GET` | `/api/v1/donatur` | `administrator`, `pengurus` | Filter `q`, `tipe`, `anonim`, pagination |
| `GET` | `/api/v1/donatur/ratings` | `administrator`, `pengurus` | Daftar rating A/B/C, frekuensi, total donasi, dan riwayat event proyek (`?rate=A\|B\|C`) |
| `GET` | `/api/v1/donatur/{id}` | `administrator`, `pengurus` | Detail donatur + riwayat donasi |
| `POST` | `/api/v1/donatur` | `administrator` | Tambah donatur |
| `PUT` | `/api/v1/donatur/{id}` | `administrator` | Ubah donatur |
| `DELETE` | `/api/v1/donatur/{id}` | `administrator` | Soft delete; tolak `409` jika punya donasi |

### 8.5 Donasi (`/donasi`)
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| `GET` | `/api/v1/donasi` | `administrator`, `pengurus` | Filter `q`, `status`, `klasifikasi`, `available_only=1`; sertakan `sisaDana` & `sisaPersen` |
| `POST` | `/api/v1/donasi` | `administrator` | Multipart form-data (wajib file bukti); cek duplikat (`donatur_id + tanggal + nominal`); tolak `dana_abadi` jika ada `proyekIds` |
| `GET` | `/api/v1/donasi/check-duplicate` | `administrator` | Cek indikasi duplikat sebelum submit (`donaturId`, `tanggal`, `nominal`) |
| `POST` | `/api/v1/donasi/{id}/verify` | `administrator`, `pengurus` | Keputusan `terverifikasi` atau `dikembalikan` (alasan wajib saat dikembalikan) |
| `GET` | `/api/v1/donasi/export` | `administrator`, `pengurus` | Stream CSV daftar donasi sesuai filter |

### 8.6 Proyek, Proposal, RAB, Progres, Dokumen, & Penerima (`/proyek`)
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| `GET` | `/api/v1/proyek` | Auth | Filter `q`, `status`, `picId`; `pelaksana` bisa filter proyek sendiri |
| `POST` | `/api/v1/proyek` | `administrator`, `pelaksana` | Multipart/JSON: info proyek + proposal + RAB awal + penugasan dana parsial |
| `GET` | `/api/v1/proyek/{id}` | Auth (Policy) | Detail proyek lengkap (atau tab dimuat terpisah) + ringkasan RAB, komitmen, gap pendanaan, serapan |
| `PUT` | `/api/v1/proyek/{id}` | `administrator`, `pelaksana` (own) | Jika sudah disetujui, buat approval `perubahan_proyek` |
| `POST` | `/api/v1/proyek/{id}/submit` | `administrator`, `pelaksana` (own) | Ajukan proyek `draft`/`perlu_revisi` → `diajukan` + buat approval |
| `POST` | `/api/v1/proyek/{id}/assign-pic` | `pengurus` | Tetapkan `picId` dan ubah status → `ditugaskan` |
| `POST` | `/api/v1/proyek/{id}/close-request` | `administrator`, `pelaksana` (own) | Ajukan penutupan proyek (`approval` tipe `penutupan`) |
| `DELETE` | `/api/v1/proyek/{id}` | `administrator` | Arsipkan proyek (soft delete) |
| `GET` / `POST` | `/api/v1/proyek/{id}/penerima` | Policy | Daftar / tambah penerima manfaat |
| `PUT` / `DELETE` | `/api/v1/penerima/{id}` | Policy | Ubah / hapus penerima manfaat |
| `GET` / `POST` | `/api/v1/proyek/{id}/anggaran` | Policy | Daftar RAB (beserta sumber dana, realisasi per pos, gap) / tambah pos RAB |
| `PUT` / `DELETE` | `/api/v1/anggaran/{id}` | Policy | Ubah / hapus pos RAB (selama belum ada realisasi) |
| `GET` / `POST` | `/api/v1/proyek/{id}/progres` | Policy | Riwayat & tambah update progres (`persen`, `status`, `catatan`, `kendala`) |
| `GET` / `POST` | `/api/v1/proyek/{id}/dokumen` | Policy | Daftar & unggah dokumen (`proposal`, `rab`, `bukti`, `laporan`, `dokumentasi`, `lainnya`) |
| `PATCH` | `/api/v1/dokumen/{id}/verify` | `pengurus` | Terima / tolak dokumen laporan |
| `GET` | `/api/v1/dokumen/{id}/download` | Policy | Generate Signed URL atau stream file dari disk private |

### 8.7 Keuangan, Alokasi Parsial, & Realisasi (`/keuangan`)
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| `GET` | `/api/v1/keuangan/summary` | `administrator`, `pengurus` | Ringkasan masuk, keluar, saldo per klasifikasi (`terikat`, `tidak_terikat`, `dana_abadi`) |
| `GET` | `/api/v1/keuangan/ledger` | `administrator`, `pengurus` | Catatan historis (Buku Dana) dengan filter `q`, `tipe`, `klasifikasi`, `from`, `to` |
| `GET` | `/api/v1/keuangan/ledger/export` | `administrator`, `pengurus` | Ekspor CSV catatan historis |
| `GET` | `/api/v1/alokasi` | `administrator`, `pengurus` | Daftar alokasi beserta `alokasiItems`, donatur, dan proyek |
| `POST` | `/api/v1/alokasi` | `administrator` | Buat alokasi (mendukung parsial `%` + tautan ke `anggaranItemId`) + buat approval `alokasi` |
| `GET` | `/api/v1/realisasi` | Auth (Policy) | Daftar realisasi (filter `proyekId`, `status`) |
| `POST` | `/api/v1/proyek/{id}/realisasi` | `administrator`, `pelaksana` (own) | Multipart: catat realisasi + unggah bukti + tautkan `anggaranItemId` & `alokasiItemId` |
| `POST` | `/api/v1/realisasi/{id}/verify` | `administrator`, `pengurus` | Verifikasi (`diverifikasi` / `disetujui` / `perlu_perbaikan` / `ditolak`), wajib `verifikator != pencatat` |

### 8.8 Persetujuan (`/persetujuan`)
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| `GET` | `/api/v1/approvals` | Auth | Filter `status` (`menunggu` / riwayat), `tipe`, `q` |
| `POST` | `/api/v1/approvals/{id}/decide` | `pengurus` | Body: `{ decision: "APPROVED"|"REJECTED"|"REVISION", catatan }` |
| `GET` | `/api/v1/approvals/export` | `administrator`, `pengurus` | Ekspor CSV riwayat persetujuan |

### 8.9 Laporan & Audit (`/laporan`, `/audit`)
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| `GET` | `/api/v1/laporan/proyek` | Auth | Ringkasan proyek, serapan, progres, jumlah dokumen laporan |
| `GET` | `/api/v1/laporan/dana-donatur` | `administrator`, `pengurus` | Rekap penuh `Donasi → Alokasi → Item RAB → Realisasi` + filter `q` |
| `GET` | `/api/v1/laporan/dana-donatur/export` | `administrator`, `pengurus` | Ekspor CSV laporan ketertelusuran dana donatur |
| `GET` | `/api/v1/audit-logs` | `administrator`, `pengurus` | Filter `q`, `role`, `entitas`, `from`, `to`, pagination |
| `GET` | `/api/v1/audit-logs/export` | `administrator`, `pengurus` | Ekspor CSV audit trail |

### 8.10 Relawan (`/relawan` & Formulir Publik)
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| `GET` / `POST` | `/api/v1/relawan/requests` | Auth / `admin, pengurus` | Daftar & ajukan kebutuhan relawan |
| `POST` | `/api/v1/relawan/requests/{id}/decide` | `pengurus`, `administrator` | Setujui (otomatis buka lowongan) atau tolak |
| `GET` / `POST` | `/api/v1/relawan/postings` | Auth / `admin, pengurus` | Daftar & buat lowongan (termasuk buat cepat) |
| `PATCH` | `/api/v1/relawan/postings/{id}/status` | `administrator`, `pengurus` | Buka / tutup lowongan |
| `GET` | `/api/v1/relawan/applicants` | Auth | Daftar pelamar (`?postingId=`, `?status=`) |
| `PATCH` | `/api/v1/relawan/applicants/{id}/status` | `administrator`, `pengurus` | Terima / tolak pelamar |
| `GET` | `/api/v1/public/relawan/postings/{id}` | **Publik** (throttle) | Detail lowongan terbuka untuk `/relawan/daftar/[id]` (jangan bocorkan data internal/anggaran proyek) |
| `POST` | `/api/v1/public/relawan/postings/{id}/apply` | **Publik** (throttle 5/10mnt) | Pendaftaran pelamar eksternal; tolak jika lowongan `ditutup` |

---

## 9. Upload Berkas, Keamanan, & Kepatuhan

1. **Validasi Upload (`FileStorageService`):**
   - Bukti donasi & realisasi: `mimes:pdf,jpg,jpeg,png|max:5120` (5 MB).
   - Proposal, RAB, & Laporan proyek: `mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png|max:10240` (10 MB).
   - Simpan nama file teracak (`Str::ulid() . '.' . $ext`) di disk `private` (di luar `public/`), simpan nama asli di DB, dan hitung `hash_file('sha256', ...)`.
   - Sediakan endpoint unduh yang mengecek Policy user lalu mengembalikan `Storage::disk('private')->temporaryUrl(...)` (S3/MinIO) atau `Storage::disk('private')->download(...)` (local).
2. **Privasi (UU PDP):**
   - Gunakan cast `'kontak' => 'encrypted'` pada model `Donatur`, `PenerimaManfaat`, dan `VolunteerApplicant`.
   - Di `DonaturResource`: bila `$this->anonim === true` dan user bukan `administrator`, kembalikan `nama: "Hamba Allah"` dan `kontak: "Disamarkan"`.
3. **Ekspor CSV Skala Besar:**
   - Gunakan `response()->streamDownload(...)` dengan `fputcsv()` dan chunk query (`->cursor()`) agar stabil hingga 100.000+ baris.
   - Sanitasi formula Excel/CSV injection (awalan `=`, `+`, `-`, `@` diberi prefiks `'` pada nilai string).
4. **Keamanan HTTP:**
   - Wajib HTTPS di production, `SESSION_SECURE_COOKIE=true`, `SESSION_HTTP_ONLY=true`.
   - Rate limiter khusus di `AppServiceProvider`: `login` (5/menit per email+IP), `public-volunteer` (5/10 menit per IP), `api` (120/menit per user).

---

## 10. Panduan Integrasi dengan Frontend (`gnota-fe`)

Frontend saat ini menyimpan seluruh data sementara di folder `mocks/*-store.ts`. Saat backend Laravel siap, lakukan penggantian bertahap:

1. Tambah `.env.local` di `gnota-fe`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```
2. Buat client fetch tunggal di `gnota-fe` (mis. `lib/api.ts`) yang otomatis mengirim `credentials: "include"` (untuk Sanctum cookie) serta header `Accept: application/json` dan `X-XSRF-TOKEN`.
3. Pemetaan penggantian store:

| Mock Store di `gnota-fe` | Endpoint Laravel Pengganti |
|---|---|
| `components/layout/auth-context.tsx` + `role-context.tsx` | `/sanctum/csrf-cookie`, `/api/v1/auth/login`, `/logout`, `/me` |
| `components/layout/org-context.tsx` | `GET/PUT /api/v1/org-profile` |
| `mocks/users-store.ts` | `/api/v1/users` |
| `mocks/donatur-store.ts` + `donatur-riwayat-rating.tsx` | `/api/v1/donatur`, `/api/v1/donatur/ratings` |
| `mocks/donasi-store.ts` | `/api/v1/donasi`, `/verify`, `/export` |
| `mocks/proyek-store.ts` + `penerima` + `anggaran` + `progres` + `dokumen` | `/api/v1/proyek/*` |
| `mocks/alokasi-store.ts` + `alokasi-item-store.ts` + `realisasi-store.ts` | `/api/v1/keuangan/*`, `/api/v1/alokasi`, `/api/v1/realisasi` |
| `mocks/approval-store.ts` | `/api/v1/approvals` |
| `mocks/audit-store.ts` | `/api/v1/audit-logs` |
| `mocks/relawan-store.ts` | `/api/v1/relawan/*` & `/api/v1/public/relawan/*` |
| `lib/notifikasi.ts` | `/api/v1/notifications` |

4. Setelah autentikasi nyata aktif, **hapus role switcher demo** di topbar dan arahkan pelanggaran akses `403` ke halaman `/403`.

---

## 11. Urutan Implementasi & Checklist Pengujian Wajib

### Tahap 1 — Fondasi & Auth (Minggu 1–2)
- [ ] Setup Laravel 12, PostgreSQL, Sanctum, CORS, Disk `private`, dan seeder 3 akun awal + 3 preset `org_profiles`.
- [ ] Implementasi Auth (`/login`, `/logout`, `/me`, `/forgot-password`, `/reset-password`) + middleware `EnsureUserActive`.
- [ ] CRUD `users`, `org_profiles`, `donaturs` (termasuk enkripsi kontak & guard hapus), dan `audit_logs` append-only.

### Tahap 2 — Inti Donasi, Proyek, & Alur Dana (Minggu 3–5)
- [ ] Modul `donasis` (upload bukti private, cek duplikat, verifikasi, larangan alokasi `dana_abadi`).
- [ ] Modul `proyeks` (create atomik: info + proposal + RAB + penugasan dana parsial, penerima manfaat, progres, dokumen).
- [ ] Modul `alokasis` + `alokasi_items` (row-level locking sisa saldo) + `realisasis` (validasi sisa per alokasi item + maker-checker).
- [ ] Modul `approvals` lengkap dengan efek samping state machine + notifikasi in-app.

### Tahap 3 — Dashboard, Laporan, Relawan, & Hardening (Minggu 6–7)
- [ ] Agregasi `/dashboard`, `/keuangan/ledger`, `/laporan/proyek`, `/laporan/dana-donatur`, `/donatur/ratings`, dan semua ekspor CSV.
- [ ] Modul `relawan` internal + endpoint publik dengan rate limit & proteksi spam.
- [ ] Feature test penuh, audit keamanan (IDOR, mass assignment, file upload), backup database harian.

### Checklist Feature Test Wajib (Pest / PHPUnit)
1. **RBAC & IDOR**: `pelaksana` proyek A mencoba update progres/realisasi proyek B → harus `403 Forbidden`.
2. **Separation of Duties**: Pembuat proyek/pengajuan mencoba memutus approval-nya sendiri → harus `403`/`422`.
3. **Maker-Checker Realisasi**: Pencatat realisasi mencoba memverifikasi realisasinya sendiri → harus ditolak.
4. **Over-Allocation**: Donasi Rp10.000.000 dialokasikan Rp12.000.000 (atau 2 request paralel Rp6.000.000) → sistem menolak dan sisa saldo tetap akurat.
5. **Dana Abadi**: Donasi berklasifikasi `dana_abadi` tidak bisa ditautkan ke proyek maupun dialokasikan.
6. **Immutability**: Donasi `terverifikasi` tidak dapat dihapus; `audit_logs` tidak dapat di-update/delete; `approvals` yang sudah diputus tidak dapat diubah ulang.
7. **Donatur Anonim**: Donatur `anonim = true` tampil `"Hamba Allah"` dan kontak tersamarkan pada response non-admin.
8. **Perubahan Pasca-Persetujuan**: Edit proyek berstatus `disetujui` otomatis menghasilkan approval `perubahan_proyek`.
9. **Publik Relawan**: Akses endpoint internal tanpa login → `401`; daftar ke lowongan `ditutup` → `409`/`422`; data anggaran proyek tidak bocor di response lowongan publik.
