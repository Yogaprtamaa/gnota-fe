# PRD — Sistem Internal Donasi Berbasis Proyek GN-OTA

*Versi 0.2 (Draft) · 10 November 2026 · Sumber: Dokumen Rancangan Sistem Internal Donasi Berbasis Proyek GN-OTA*

## 1. Ringkasan

**Produk:** Platform web internal GN-OTA untuk mengelola donasi yang diarahkan ke proyek tertentu, dari pencatatan donasi sampai penutupan proyek, dengan jejak audit penuh.

**Masalah:** Pencatatan donatur, donasi, proyek, anggaran, dan laporan tersebar sehingga sulit ditelusuri dan sulit dipertanggungjawabkan.

**Solusi:** Satu sistem terpusat dengan workflow persetujuan berjenjang, pemisahan peran (administrasi, keputusan, pelaksanaan), pelacakan dana per proyek, dan arsip dokumentasi.

**Prinsip utama:** Seluruh keputusan proyek berada di bawah kewenangan yayasan. Donatur hanya memberi arahan; verifikasi, penetapan penerima manfaat, penunjukan pelaksana, dan pengawasan dilakukan yayasan.

**Prinsip pengendalian keuangan (baru di v0.2):** Pengelolaan dana dipegang role Keuangan yang terpisah dari Administrator dan Tim Pelaksana. Pencatat, pemverifikasi, penyetuju, dan pengguna dana adalah pihak berbeda, sehingga setiap rupiah dapat ditelusuri dan diaudit.

## 2. Tujuan dan Metrik Keberhasilan

| Tujuan | Metrik | Target (6 bulan setelah rilis) |
|---|---|---|
| Sentralisasi data | Donasi baru tercatat di sistem | 100% |
| Keterlacakan dana | Donasi yang terhubung ke proyek/alokasi, dan pengeluaran dengan bukti | 100% / ≥ 95% |
| Proses persetujuan terstruktur | Median waktu dari proyek diajukan sampai keputusan | ≤ 7 hari kerja (disepakati dengan pengurus) |
| Akuntabilitas | Proyek selesai dengan laporan akhir terverifikasi | 100% |
| Efisiensi pelaporan | Waktu menyusun laporan dana per proyek | Berkurang ≥ 50% dibanding manual |
| Adopsi | Pengguna internal aktif bulanan | ≥ 90% dari akun terdaftar |

## 3. Scope

**In scope:** autentikasi dan hak akses internal; manajemen donatur dan donasi; pencatatan arahan/permintaan proyek; manajemen dan persetujuan proyek; anggaran, alokasi, dan realisasi dana; penugasan pelaksana; monitoring progres; laporan dan dokumentasi; manajemen volunteer.

**Out of scope:** halaman donasi publik; registrasi donatur mandiri; payment gateway publik; dashboard donatur; aplikasi mobile untuk masyarakat umum.

**Catatan:** Formulir pendaftaran volunteer bersifat eksternal (calon volunteer bukan pengguna internal). Lihat Bagian 12, butir Q3.

**Batas modul keuangan:** Sistem ini mencatat dan mengendalikan dana per proyek dan per klasifikasi (terikat, tidak terikat, dana abadi), dan menghasilkan data serta ekspor untuk audit. Pembukuan formal (neraca, laporan aktivitas dan perubahan aset bersih, arus kas, penyusutan aset tetap, imbalan kerja) tetap di aplikasi akuntansi yayasan, kecuali diputuskan lain di Q13.

## 4. Pengguna dan Peran

| Role | Deskripsi | Pengguna utama |
|---|---|---|
| **Administrator** | Mengelola akun dan hak akses (role Keuangan dan Auditor perlu persetujuan Pengurus), data donatur, arahan donatur, data proyek, arsip dokumen non-keuangan, dan laporan administratif. **Tidak** mencatat, mengalokasikan, atau memverifikasi dana. | Staf administrasi yayasan |
| **Pengurus Yayasan** | Memverifikasi kelayakan, menentukan penerima manfaat, menyetujui/menolak proyek dan anggaran, menunjuk penanggung jawab, menyetujui transaksi keuangan di atas ambang, menyetujui penutupan periode, mengawasi, mengevaluasi, menyetujui penutupan proyek. | Pengurus/pengambil keputusan |
| **Tim Pelaksana Proyek** | Menyusun rencana kerja dan timeline, melaksanakan proyek, memperbarui progres, mengusulkan realisasi dana beserta bukti (diverifikasi Keuangan), mengunggah dokumentasi, menyusun laporan akhir, mengoordinasikan volunteer. | PIC dan tim lapangan |
| **Keuangan** (baru) | Mencatat penerimaan donasi dan bukti bank; mengklasifikasikan dana (terikat, tidak terikat, dana abadi); mengusulkan alokasi ke proyek; memverifikasi realisasi dan bukti; merekonsiliasi bank; menutup periode; menyiapkan paket audit dan laporan dana. Tidak membuat, menyetujui, atau melaksanakan proyek. | Bendahara / Staf Keuangan (Q14) |
| **Auditor** (baru, hanya baca) | Meninjau data dan bukti keuangan per periode untuk audit internal atau eksternal. Akses baca saja, berbatas waktu, semua aksesnya tercatat. | Auditor internal / KAP (Q17) |
| **Calon Volunteer / Volunteer** (non-user internal) | Mendaftar dan membantu proyek. Tidak memiliki wewenang administratif atau persetujuan. | Pihak eksternal |

**Prinsip pemisahan tugas (v0.2):**

- Pencatat dana (Keuangan), penyetuju (Pengurus), dan pengguna dana (Tim Pelaksana) adalah pihak berbeda.
- Pembuat proyek (Administrator) tidak menyetujui proyek yang sama (Pengurus).
- Pengusul realisasi (Tim Pelaksana) tidak memverifikasi realisasinya sendiri (Keuangan).
- Pembuat transaksi keuangan tidak memverifikasi atau menyetujui transaksinya sendiri (maker-checker).
- Satu akun satu role; Keuangan tidak merangkap Administrator atau Tim Pelaksana.

## 5. Alur Kerja End-to-End

1. **Input donatur dan arahan** (Administrator): data donatur dan arahan penggunaan dana.
2. **Pencatatan penerimaan donasi** (Keuangan): nominal, tanggal, bukti bank, klasifikasi dana (terikat, tidak terikat, dana abadi), rekonsiliasi dengan mutasi rekening.
3. **Pencatatan permintaan proyek** (Administrator): tujuan, kebutuhan awal, deskripsi, estimasi anggaran.
4. **Analisis dan verifikasi** (Pengurus): kelayakan, kebutuhan, lokasi, penerima manfaat, manfaat, anggaran.
5. **Persetujuan proyek dan anggaran** (Pengurus): setujui/tolak, tetapkan anggaran dan status.
6. **Alokasi dana ke proyek** (Keuangan mengusulkan, Pengurus menyetujui).
7. **Penunjukan pelaksana** (Pengurus): tetapkan tim, tanggung jawab, target waktu.
8. **Pelaksanaan** (Tim Pelaksana): progres, koordinasi volunteer, usulan realisasi dana dengan bukti.
9. **Verifikasi realisasi** (Keuangan; Pengurus untuk transaksi di atas ambang).
10. **Monitoring dan evaluasi** (Pengurus, didukung Administrator dan Keuangan).
11. **Pelaporan dan penutupan proyek**: Tim menyerahkan laporan akhir; Keuangan melakukan rekonsiliasi akhir dan menangani sisa dana; Administrator mengarsipkan dokumen; Pengurus memverifikasi dan menyetujui penutupan.
12. **Tutup periode dan audit** (Keuangan, Pengurus, Auditor): tutup periode fiskal, kunci data, siapkan paket audit.

### 5.1 Status Proyek (state machine)

`Draft` → `Diajukan` → `Dalam Verifikasi` → `Disetujui` / `Ditolak` / `Perlu Revisi` → `Ditugaskan` → `Berjalan` → `Laporan Diajukan` → `Selesai` (atau `Dibatalkan`/`Ditunda` dari status mana pun setelah `Disetujui`, dengan persetujuan Pengurus).

Setiap transisi wajib: dilakukan oleh role yang berwenang, dicatat di audit trail, dan memiliki alasan untuk penolakan/pembatalan.

### 5.2 Status Donasi

`Tercatat` (Keuangan) → `Terverifikasi` (cocok dengan mutasi bank; disetujui Pengurus di atas ambang) → `Teralokasi Sebagian` / `Teralokasi Penuh` → `Habis Terpakai`. Cabang: `Dana Umum (Tidak Teralokasi)`, `Dikembalikan`. Setiap donasi membawa klasifikasi dana: `Terikat`, `Tidak Terikat`, atau `Dana Abadi`.

### 5.3 Status Realisasi Dana

`Diusulkan` (Tim Pelaksana) → `Diverifikasi` (Keuangan; bukti lengkap) → `Disetujui` (Pengurus, bila di atas ambang) → `Dibukukan` → `Terkunci` (periode fiskal ditutup). Cabang: `Perlu Perbaikan`, `Ditolak`. Koreksi atas periode terkunci hanya lewat entri pembalik di periode berjalan dengan persetujuan Pengurus.

## 6. Kebutuhan Fungsional

Prioritas: **P0** wajib rilis, **P1** penting, **P2** bisa ditunda.

### 6.1 Autentikasi dan User Management (Fase 1)

| ID | Kebutuhan | Prio |
|---|---|---|
| FR-UM-01 | Login dengan email + password; password di-hash (argon2/bcrypt); kebijakan password minimal. | P0 |
| FR-UM-02 | Administrator membuat, menonaktifkan, dan mengatur role akun. Pemberian role Keuangan dan Auditor memerlukan persetujuan Pengurus; satu akun satu role. Tidak ada registrasi mandiri. | P0 |
| FR-UM-03 | RBAC diterapkan di server untuk setiap endpoint dan aksi (bukan hanya menyembunyikan menu). | P0 |
| FR-UM-04 | Reset password lewat tautan sekali pakai berbatas waktu. | P0 |
| FR-UM-05 | Autentikasi dua faktor (2FA) untuk Administrator dan Pengurus. | P1 |
| FR-UM-06 | Sesi kedaluwarsa otomatis; log aktivitas login. | P1 |
| FR-UM-07 | Penugasan Tim Pelaksana ke proyek membatasi akses data hanya pada proyek tersebut (object-level authorization). | P0 |

### 6.2 Dashboard (Fase 1)

| ID | Kebutuhan | Prio |
|---|---|---|
| FR-DB-01 | Ringkasan: jumlah proyek per status, total donasi tercatat, proyek berjalan, menunggu persetujuan, selesai. | P0 |
| FR-DB-02 | Konten dashboard menyesuaikan role (Pengurus: antrean persetujuan; Pelaksana: proyek saya; Admin: data belum lengkap). | P1 |
| FR-DB-03 | Indikator dana: total diterima, teralokasi, terealisasi, saldo. | P1 |

### 6.3 Donor dan Donation Management (Fase 1)

| ID | Kebutuhan | Prio |
|---|---|---|
| FR-DN-01 | CRUD donatur: nama/organisasi, kontak, tipe (perorangan/lembaga), opsi anonim. | P0 |
| FR-DN-02 | Pencatatan donasi oleh role Keuangan: donatur, nominal, tanggal, metode, unggah bukti penerimaan (bukti bank). | P0 |
| FR-DN-03 | Pencatatan arahan donatur (teks bebas + kategori) dan **sifat dana**: *terikat* (restricted) atau *tidak terikat* (unrestricted). | P0 |
| FR-DN-04 | Satu donasi dapat dialokasikan ke satu atau lebih proyek; satu proyek dapat didanai banyak donasi (many-to-many via tabel alokasi). | P0 |
| FR-DN-05 | Deteksi duplikasi (donatur + nominal + tanggal sama) dengan peringatan. | P1 |
| FR-DN-06 | Donasi yang sudah diverifikasi tidak dapat dihapus; koreksi lewat entri koreksi/pembalikan. | P0 |
| FR-DN-07 | Ekspor daftar donasi (CSV/XLSX) sesuai kewenangan. | P1 |

### 6.4 Project dan Beneficiary Management (Fase 1–2)

| ID | Kebutuhan | Prio |
|---|---|---|
| FR-PR-01 | Administrator membuat proyek: judul, tujuan, deskripsi, lokasi, estimasi anggaran, target waktu, tautan ke donasi/arahan. | P0 |
| FR-PR-02 | Validasi kelengkapan sebelum diajukan: tujuan, penerima manfaat, lokasi, target waktu, anggaran. | P0 |
| FR-PR-03 | Pengurus memverifikasi dan memberi keputusan (setuju, tolak, revisi) beserta catatan wajib. | P0 |
| FR-PR-04 | Perubahan tujuan, anggaran, atau penerima manfaat setelah disetujui memerlukan persetujuan ulang dan tercatat sebagai versi/revisi. | P0 |
| FR-PR-05 | Pengarsipan proyek (soft delete); tidak ada hapus permanen. | P0 |
| FR-PR-06 | CRUD penerima manfaat: nama/lembaga, lokasi, kebutuhan, kontak; relasi ke proyek. | P0 |
| FR-PR-07 | Pencarian dan filter proyek (status, tahun, lokasi, PIC, donatur). | P1 |

### 6.5 Approval Management (Fase 2)

| ID | Kebutuhan | Prio |
|---|---|---|
| FR-AP-01 | Antrean persetujuan untuk Pengurus: proyek, perubahan anggaran, penutupan, kebutuhan volunteer. | P0 |
| FR-AP-02 | Setiap keputusan mencatat siapa, kapan, keputusan, alasan; tidak dapat diubah (immutable). | P0 |
| FR-AP-03 | Mekanisme persetujuan: minimal 1 Pengurus; ambang nominal untuk persetujuan 2 Pengurus (dapat dikonfigurasi). | P1 |
| FR-AP-04 | Pemisah tugas: pembuat proyek tidak boleh menyetujui proyek yang sama. | P0 |
| FR-AP-05 | Notifikasi (email/in-app) saat ada permintaan persetujuan atau keputusan. | P1 |

### 6.6 Budget dan Fund Allocation (Fase 2)

| ID | Kebutuhan | Prio |
|---|---|---|
| FR-BF-01 | Rencana anggaran per proyek berbentuk item (kategori, uraian, jumlah, harga satuan, total). | P0 |
| FR-BF-02 | Alokasi dana dari donasi ke proyek diusulkan Keuangan dan disetujui Pengurus; sistem menolak alokasi yang melebihi sisa saldo donasi atau yang tidak sesuai klasifikasi dan arahan dana. | P0 |
| FR-BF-03 | Pencatatan realisasi: tanggal, nominal, kategori, penerima pembayaran, **bukti wajib** (nota/kuitansi). | P0 |
| FR-BF-04 | Verifikasi realisasi oleh role Keuangan (bukan pencatatnya) sebelum dihitung final; di atas ambang nominal perlu persetujuan Pengurus. | P0 |
| FR-BF-05 | Peringatan bila realisasi mendekati/melebihi anggaran; melebihi anggaran memerlukan persetujuan Pengurus. | P0 |
| FR-BF-06 | Laporan rekonsiliasi per proyek: dana masuk, dialokasikan, terealisasi, sisa. | P0 |
| FR-BF-07 | Penanganan sisa dana saat proyek ditutup (kembali ke dana umum atau realokasi) sesuai aturan yayasan. | P1 |

### 6.7 Project Assignment dan Progress Monitoring (Fase 2)

| ID | Kebutuhan | Prio |
|---|---|---|
| FR-PA-01 | Pengurus menunjuk PIC dan anggota tim, menetapkan tanggung jawab dan target waktu. | P0 |
| FR-PA-02 | Tim Pelaksana menyusun rencana kerja: milestone/tugas dengan tanggal. | P0 |
| FR-PA-03 | Update progres: persentase, status, kendala, catatan; riwayat update tersimpan. | P0 |
| FR-PA-04 | Penanda keterlambatan otomatis terhadap timeline. | P1 |
| FR-PA-05 | Tim hanya dapat mengubah progres dan realisasi proyek yang ditugaskan kepadanya. | P0 |

### 6.8 Reporting dan Documentation (Fase 2)

| ID | Kebutuhan | Prio |
|---|---|---|
| FR-RP-01 | Unggah dokumentasi (foto, dokumen) dengan validasi tipe dan ukuran, pemindaian malware, penyimpanan terpisah dari web root. | P0 |
| FR-RP-02 | Laporan akhir proyek: ringkasan hasil, realisasi dana, dokumentasi, evaluasi. | P0 |
| FR-RP-03 | Pengurus memverifikasi laporan akhir sebelum status `Selesai`. | P0 |
| FR-RP-04 | Ekspor laporan ke PDF/XLSX: laporan proyek, laporan dana, rekap donasi per periode. | P1 |

### 6.9 Volunteer Management (Fase 3)

| ID | Kebutuhan | Prio |
|---|---|---|
| FR-VL-01 | Pengajuan kebutuhan volunteer (posisi, jumlah, keahlian, periode) oleh Pengurus/Tim Pelaksana, lalu persetujuan Pengurus. | P0 |
| FR-VL-02 | Administrator membuka lowongan dari kebutuhan yang disetujui. | P0 |
| FR-VL-03 | Formulir pendaftaran eksternal (tautan unik per lowongan) dengan proteksi spam/CAPTCHA dan persetujuan pemrosesan data pribadi. | P0 |
| FR-VL-04 | Pengurus meninjau pendaftar dan menetapkan diterima/ditolak. | P0 |
| FR-VL-05 | Tim Pelaksana menempatkan volunteer, mengatur jadwal, mencatat kehadiran. | P1 |
| FR-VL-06 | Evaluasi kontribusi volunteer dan arsip hasil. | P1 |
| FR-VL-07 | Volunteer tidak memiliki akun internal; tidak ada akses ke persetujuan, dana, atau user management. | P0 |

### 6.10 Finance Control dan Akses Auditor (Fase 1–2)

| ID | Kebutuhan | Prio |
|---|---|---|
| FR-FN-01 | Role Keuangan terpisah. Hanya role ini yang dapat membuat atau mengubah catatan penerimaan donasi, klasifikasi dana, alokasi, verifikasi realisasi, dan rekonsiliasi. Administrator dan Tim Pelaksana tidak memiliki akses tulis ke data dana. | P0 |
| FR-FN-02 | Maker-checker: pembuat transaksi tidak dapat memverifikasi atau menyetujui transaksinya sendiri; di atas ambang nominal (dapat dikonfigurasi) diperlukan persetujuan Pengurus. | P0 |
| FR-FN-03 | Klasifikasi dana wajib pada setiap donasi dan alokasi: Terikat (mis. sumbangan anak asuh, sumbangan gedung, dana proyek), Tidak Terikat (mis. sumbangan operasional, hasil investasi), atau Dana Abadi, mengikuti pengelompokan pada laporan aktivitas yayasan. | P0 |
| FR-FN-04 | Buku dana per klasifikasi dan per proyek: saldo awal, penerimaan, alokasi, realisasi, saldo akhir. Append-only; koreksi hanya lewat entri pembalik. | P0 |
| FR-FN-05 | Dana Abadi: pokok tidak dapat dialokasikan atau direalisasikan ke proyek; pemakaian hasil investasi mengikuti kebijakan yayasan (Q15). | P0 |
| FR-FN-06 | Periode fiskal 1 Juli–30 Juni (sesuai laporan keuangan teraudit). Penutupan bulanan dan tahunan; periode tertutup terkunci, koreksi lewat entri pembalik di periode berjalan dengan persetujuan Pengurus. | P0 |
| FR-FN-07 | Rekonsiliasi bank: pencocokan penerimaan donasi dengan mutasi rekening; selisih ditandai dan harus dijelaskan sebelum periode ditutup. | P0 |
| FR-FN-08 | Bukti transaksi wajib, nomor bukti unik dan berurutan; bukti tidak dapat dihapus setelah transaksi diverifikasi. | P0 |
| FR-FN-09 | Pemetaan kategori beban ke pos laporan aktivitas (beban penyaluran bantuan, beban penyaluran barang, beban umum dan administrasi) agar data dapat diekspor sesuai format pembukuan. | P1 |
| FR-FN-10 | Ekspor paket audit per periode fiskal: daftar donasi, alokasi, realisasi, rekonsiliasi, bukti, dan audit log (XLSX/CSV + berkas bukti). | P1 |
| FR-FN-11 | Role Auditor: hanya baca, berbatas waktu dan periode, data pribadi dimasking, semua akses tercatat. | P1 |
| FR-FN-12 | Laporan keuangan formal (neraca, laporan aktivitas dan perubahan aset bersih, arus kas) tidak dibuat di sistem ini; sistem hanya menyuplai data. Keputusan final ada di Q13. | P2 |

## 7. Matriks Hak Akses (RBAC)

C = create, R = read, U = update, A = approve, V = verifikasi (bukan oleh pembuat), — = tidak ada akses. "Proyek sendiri" = hanya proyek yang ditugaskan.

| Objek | Administrator | Pengurus Yayasan | Tim Pelaksana | Keuangan | Auditor |
|---|---|---|---|---|---|
| Akun dan role | C R U (role Keuangan dan Auditor atas persetujuan Pengurus) | R A | — | — | — |
| Donatur | C R U | R | — | R (data minimum) | — |
| Arahan donatur | C R U | R | — | R | — |
| Penerimaan donasi | R | R A (di atas ambang) | — | C R U (sebelum verifikasi) | R |
| Klasifikasi dana | R | R A (perubahan) | — | C | R |
| Proyek | C R U | R A | R (proyek sendiri) | R | R |
| Penerima manfaat | C R U | R U A | R (proyek sendiri) | — | — |
| Anggaran | C R U (draft) | R A | R (proyek sendiri) | R | R |
| Alokasi dana | R | R A | R (proyek sendiri) | C R U (usulan) | R |
| Realisasi dana | R | R A (di atas ambang) | C R U (usulan, proyek sendiri) | R V | R |
| Rekonsiliasi dan buku dana | — | R | — | C R U | R |
| Tutup periode dan kunci data | — | A | — | C (usulan) | R |
| Penugasan | R | C R U | R | — | — |
| Progres | R | R | C R U (proyek sendiri) | — | — |
| Dokumentasi dan laporan | C R (arsip non-keuangan) | R A | C R U (proyek sendiri) | R | R |
| Volunteer | C (lowongan) R | R A | R U (penempatan, kehadiran) | — | — |
| Paket ekspor audit | — | R | — | C R | R |
| Audit log | R | R | — | R (transaksi keuangan) | R |

*Catatan: Administrator tidak memiliki akses tulis ke data dana. Perubahan role dan data keuangan sensitif tercatat di audit log dan memerlukan persetujuan Pengurus. Auditor hanya baca dan berbatas waktu.*

## 8. Aturan Bisnis

- **BR-01** Proyek harus dicatat Administrator dan diverifikasi Pengurus sebelum dilaksanakan.
- **BR-02** Proyek wajib memiliki tujuan, penerima manfaat, lokasi, target waktu, anggaran, dan penanggung jawab.
- **BR-03** Donasi dan penggunaannya harus dapat ditelusuri ke proyek terkait (donasi → alokasi → realisasi → bukti).
- **BR-04** Perubahan tujuan, anggaran, atau penerima manfaat memerlukan persetujuan Pengurus dan tercatat.
- **BR-05** Tim Pelaksana hanya memperbarui progres dan realisasi proyek yang ditugaskan.
- **BR-06** Laporan akhir diverifikasi sebelum proyek berstatus selesai.
- **BR-07** Data pribadi donatur, penerima manfaat, dan volunteer hanya dapat diakses pihak berwenang.
- **BR-08** Volunteer tidak dapat menyetujui proyek, mengubah alokasi dana, atau mengelola akun.
- **BR-09** Total alokasi dari sebuah donasi tidak boleh melebihi nominal donasi; total realisasi proyek tidak boleh melebihi dana teralokasi tanpa persetujuan.
- **BR-10** Data keuangan yang sudah final tidak dihapus; koreksi dilakukan dengan entri pembalikan.
- **BR-11** Hanya role Keuangan yang membuat atau mengubah catatan penerimaan donasi, alokasi, dan verifikasi realisasi. Administrator hanya mengelola data donatur, proyek, dan arsip non-keuangan.
- **BR-12** Maker-checker: pembuat transaksi keuangan tidak boleh memverifikasi atau menyetujui transaksinya sendiri.
- **BR-13** Transaksi di atas ambang nominal (ditetapkan Pengurus) memerlukan persetujuan Pengurus selain verifikasi Keuangan.
- **BR-14** Setiap donasi dan alokasi wajib memiliki klasifikasi dana (Terikat, Tidak Terikat, Dana Abadi). Perubahan klasifikasi setelah verifikasi memerlukan alasan tertulis dan persetujuan Pengurus.
- **BR-15** Dana terikat hanya direalisasikan sesuai tujuan arahan; perubahan tujuan memerlukan persetujuan Pengurus (dan persetujuan donatur sesuai kebijakan di Q1).
- **BR-16** Periode fiskal 1 Juli–30 Juni; periode yang sudah ditutup terkunci dan hanya dikoreksi lewat entri pembalik di periode berjalan.
- **BR-17** Satu akun satu role; Keuangan tidak merangkap Administrator atau Tim Pelaksana.
- **BR-18** Auditor hanya baca, akses berbatas waktu dan periode, semua aksesnya tercatat.

## 9. Kebutuhan Non-Fungsional

**Keamanan**
- RBAC server-side dan otorisasi tingkat objek; uji khusus terhadap IDOR.
- HTTPS wajib, cookie `HttpOnly`/`Secure`/`SameSite`, proteksi CSRF, rate limiting pada login dan formulir publik.
- Validasi input di server, parameterized query, enkode output (anti-XSS).
- Enkripsi data saat transit dan saat disimpan; enkripsi tambahan pada kolom sensitif (kontak, identitas).
- Penyimpanan berkas di object storage privat dengan akses lewat tautan bertanda tangan berbatas waktu.
- Secret di environment/secret manager, bukan di repositori.

**Privasi dan kepatuhan**
- Pemrosesan data pribadi mengikuti UU Pelindungan Data Pribadi (UU PDP): dasar pemrosesan, persetujuan, retensi, dan hak subjek data. Konfirmasi detail dengan penasihat hukum yayasan.
- Minimisasi data: hanya kumpulkan data yang diperlukan.
- Masking data sensitif di tampilan dan ekspor kecuali untuk role berwenang.

**Audit dan integritas**
- Audit trail append-only untuk semua perubahan data donasi, anggaran, persetujuan, dan akun (siapa, kapan, nilai sebelum/sesudah).
- Soft delete untuk entitas utama; transaksi basis data untuk operasi keuangan.
- Penguncian periode fiskal di level basis data; transaksi pada periode terkunci ditolak.
- Nomor bukti berurutan tanpa celah; pembatalan lewat entri pembalik, bukan penghapusan.
- Akses Auditor dan ekspor paket audit dicatat di audit log.
- Ekspor paket audit disertai hash berkas agar keutuhannya dapat diverifikasi.

**Kinerja dan ketersediaan**
- Halaman utama dimuat ≤ 2 detik (p95) untuk hingga 50 pengguna bersamaan dan 100 ribu baris data.
- Ketersediaan target ≥ 99% pada jam kerja.
- Backup harian terenkripsi, retensi minimal 30 hari, uji pemulihan berkala; RPO ≤ 24 jam, RTO ≤ 8 jam.

**Kegunaan dan lainnya**
- Responsif (desktop dan mobile browser) karena Tim Pelaksana bekerja di lapangan; antarmuka berbahasa Indonesia.
- Aksesibilitas dasar (kontras, navigasi keyboard).
- Observabilitas: logging terstruktur, pemantauan error, health check.
- Zona waktu WIB (disimpan UTC); mata uang IDR dengan tipe numerik desimal (bukan float).

## 10. Model Data (Entitas Utama)

| Entitas | Atribut kunci | Relasi |
|---|---|---|
| User | id, nama, email, role, status, 2FA | menghasilkan AuditLog |
| Donor | id, nama, tipe, kontak, anonim | 1—N Donation |
| Donation | id, donor_id, nominal, tanggal, bukti, arahan, sifat_dana, status | 1—N Allocation |
| Project | id, judul, tujuan, lokasi, target_mulai/selesai, status, anggaran_disetujui, pembuat | N—M Beneficiary; 1—N Allocation, BudgetItem, Assignment, ProgressUpdate, Report |
| Beneficiary | id, nama, lokasi, kebutuhan, kontak | N—M Project |
| Allocation | id, donation_id, project_id, nominal, tanggal, disetujui_oleh | menghubungkan Donation dan Project |
| BudgetItem | id, project_id, kategori, uraian, jumlah, harga_satuan | 1—N Expense |
| Expense | id, project_id, budget_item_id, nominal, tanggal, bukti, status_verifikasi, pencatat | — |
| Assignment | id, project_id, user_id, peran_dalam_proyek, periode | — |
| ProgressUpdate | id, project_id, persen, status, kendala, tanggal, pembuat | — |
| Approval | id, tipe_objek, objek_id, keputusan, alasan, pemutus, waktu | immutable |
| Document | id, project_id, jenis, path, hash, pengunggah | — |
| VolunteerRequest | id, project_id, posisi, jumlah, keahlian, periode, status | 1—N VolunteerPosting |
| VolunteerApplicant | id, posting_id, data_pribadi, keahlian, ketersediaan, status | 1—0..1 VolunteerPlacement |
| VolunteerPlacement | id, applicant_id, project_id, jadwal, evaluasi | 1—N Attendance |
| AuditLog | id, aktor, aksi, entitas, sebelum, sesudah, waktu, IP | append-only |

**Tambahan entitas keuangan (v0.2):**

| Entitas | Atribut kunci | Relasi |
|---|---|---|
| FundClass | id, nama (Terikat, Tidak Terikat, Dana Abadi), kebijakan pemakaian | 1—N Donation, Allocation, LedgerEntry |
| LedgerEntry | id, fund_class_id, project_id (opsional), jenis (penerimaan, alokasi, realisasi, koreksi), nominal, tanggal, period_id, bukti_no, dibuat_oleh, diverifikasi_oleh, disetujui_oleh, reverses_id | append-only; dibuat_oleh berbeda dari diverifikasi_oleh |
| FiscalPeriod | id, tahun_fiskal, bulan, status (terbuka, ditutup), ditutup_oleh, waktu | 1—N LedgerEntry |
| BankStatementLine | id, tanggal, nominal, keterangan, matched_donation_id, status_rekonsiliasi | N—1 Donation |
| ApprovalThreshold | id, jenis_transaksi, nominal_minimum, jumlah_penyetuju | konfigurasi |
| AuditorGrant | id, user_id, periode_mulai, periode_selesai, lingkup, diberikan_oleh, disetujui_oleh | 1—1 User (role Auditor) |

Atribut tambahan pada entitas yang ada: `Donation.fund_class_id`, `Allocation.fund_class_id`, dan `Expense.diverifikasi_oleh` (wajib berbeda dari pencatat).

## 11. Rencana Rilis

| Fase | Cakupan | Kriteria selesai |
|---|---|---|
| **Fase 1 — Fondasi** | Login, RBAC (termasuk role Keuangan), dashboard dasar, donatur, pencatatan donasi oleh Keuangan dengan klasifikasi dana, alokasi dasar, pembuatan proyek, penerima manfaat, audit log | Keuangan mencatat donasi dan Administrator mencatat proyek end-to-end; Administrator tidak dapat menulis data dana; uji otorisasi lulus |
| **Fase 2 — Kontrol Proyek dan Keuangan** | Verifikasi dan persetujuan, anggaran, realisasi dengan maker-checker, buku dana, rekonsiliasi bank, penutupan periode, penugasan, monitoring, laporan, dokumentasi, notifikasi, role Auditor dan ekspor paket audit | Satu proyek pilot berjalan dari donasi sampai penutupan; satu periode ditutup dan paket audit berhasil dihasilkan |
| **Fase 3 — Manpower** | Kebutuhan volunteer, lowongan, formulir pendaftaran eksternal, seleksi, penempatan, kehadiran, evaluasi | Satu rekrutmen volunteer selesai end-to-end |

Setiap fase diakhiri UAT dengan pengguna asli, migrasi data awal (jika ada), dan pelatihan singkat.

## 12. Pertanyaan Terbuka (Perlu Keputusan Sebelum Pengembangan)

| # | Pertanyaan | Dampak |
|---|---|---|
| Q1 | **Dana terikat vs tidak terikat:** jika donatur mengarahkan dana ke "lab komputer" tetapi yayasan menolak proyek atau dana tersisa, apa kebijakannya (realokasi, minta izin donatur, kembalikan)? Laporan keuangan teraudit yayasan sudah memisahkan pendapatan terikat dan tidak terikat, jadi klasifikasi dana wajib ada; kebijakan sisa dana tetap perlu diputuskan. | Logika alokasi dan status donasi |
| Q2 | Satu donasi bisa dipecah ke banyak proyek dan satu proyek didanai banyak donasi? | Skema data (asumsi PRD: ya) |
| Q3 | Dokumen menyatakan "tanpa halaman publik", tetapi calon volunteer mengisi formulir. Apakah formulir eksternal (tanpa login) diizinkan? | Permukaan serangan (attack surface), scope Fase 3 |
| Q4 | Terjawab di v0.2: role Keuangan terpisah ditambahkan (Bagian 4). Masih terbuka: siapa pemegang role dan apakah Bendahara dan Staf Keuangan dipisah menjadi dua akun (lihat Q14). | Pemisahan tugas dan risiko fraud |
| Q5 | Terjawab di v0.2: role Keuangan memverifikasi realisasi dan bukti; Pengurus menyetujui di atas ambang nominal. | FR-BF-04, matriks RBAC |
| Q6 | Berapa ambang nominal untuk persetujuan ganda? Berapa jumlah pengurus yang berwenang? | FR-AP-03 |
| Q7 | Apakah perlu pelaporan ke donatur (laporan PDF yang dikirim manual)? Dashboard donatur out of scope, tetapi laporan per donasi hampir pasti diminta. | Fitur ekspor laporan |
| Q8 | Perlu mencatat donasi non-uang (barang/in-kind) dan nilai wajarnya? | Skema donasi |
| Q9 | Apakah ada data lama (Excel) yang harus dimigrasi? Berapa volume dan kualitasnya? | Jadwal Fase 1 |
| Q10 | Audit eksternal tahunan oleh KAP sudah berjalan (laporan teraudit per 30 Juni 2021, opini wajar, standar SAK Indonesia). Perlu dikonfirmasi: laporan teraudit terbaru, standar yang berlaku sekarang, dan kewajiban pelaporan ke regulator. | Struktur laporan keuangan |
| Q11 | Preferensi hosting (cloud lokal/luar negeri, on-premise) dan siapa yang mengelola infrastruktur? | NFR, biaya, UU PDP |
| Q12 | Data identitas volunteer (KTP, dsb.) perlu disimpan atau cukup kontak? | Privasi dan retensi |

**Pertanyaan tambahan (v0.2):**

| # | Pertanyaan | Dampak |
|---|---|---|
| Q13 | Apakah sistem ini hanya melacak dana dan mengekspor data ke aplikasi akuntansi yang ada (usulan), atau menggantikannya (buku besar, neraca, arus kas, penyusutan, imbalan kerja)? | Scope Fase 2, estimasi usaha |
| Q14 | Siapa pemegang role Keuangan, dan apakah Bendahara dan Staf Keuangan dipisah menjadi dua akun (maker dan checker)? | Maker-checker, matriks RBAC |
| Q15 | Dana Abadi: apakah pokok dikunci permanen dan hanya hasil investasi yang boleh dipakai? Apakah investasi jangka pendek perlu dilacak di sistem? | FR-FN-05, aturan alokasi |
| Q16 | Bagaimana beban umum dan administrasi dibebankan ke proyek (persentase tetap, tanpa overhead, atau dicatat terpisah)? | Struktur anggaran dan pelaporan |
| Q17 | Apakah Auditor eksternal (KAP) mendapat akun baca langsung, atau cukup menerima paket ekspor? | FR-FN-10, FR-FN-11 |
| Q18 | Berapa rekening bank/e-wallet penerimaan donasi, dan apa format mutasinya (CSV, PDF, API)? | Rekonsiliasi (FR-FN-07) |
| Q19 | Bisakah yayasan menyediakan laporan teraudit terbaru dan daftar akun (COA)? Laporan yang dilampirkan per 30 Juni 2021. | Pemetaan akun (FR-FN-09), validasi klasifikasi dana |

## 13. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Single point of failure pada Administrator (menginput donasi dan membuat proyek dan mengelola akun) | Penyalahgunaan atau kesalahan sulit terdeteksi | Audit log immutable, 2FA, pemisahan pembuat dan penyetuju, peninjauan berkala oleh Pengurus |
| Pelaksana mencatat dan memakai dana tanpa verifikasi independen | Risiko fraud dan laporan tidak andal | Verifikasi realisasi oleh pihak berbeda; bukti wajib; Q4 dan Q5 |
| Kebocoran data pribadi | Pelanggaran UU PDP, reputasi | Enkripsi, RBAC ketat, masking, retensi, uji penetrasi dasar |
| Pengguna tidak disiplin mengisi sistem | Data tidak lengkap, sistem tidak dipercaya | UAT, pelatihan, validasi wajib, indikator kelengkapan di dashboard |
| Scope creep (dashboard donatur, payment gateway) | Jadwal molor | Pertahankan batas scope; fitur baru lewat change request |
| Kebijakan dana terikat belum jelas | Konflik dengan donatur, logika sistem berubah | Selesaikan Q1 sebelum desain alokasi |
| Kegagalan backup atau kehilangan berkas bukti | Hilangnya akuntabilitas | Backup terenkripsi, uji pemulihan, penyimpanan berkas redundan |

**Risiko tambahan (v0.2):**

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Role Keuangan dipegang satu orang | Tidak ada checker, maker-checker tidak berjalan | Dua akun (Bendahara dan Staf), persetujuan Pengurus di atas ambang, audit log (Q14) |
| Data sistem tidak cocok dengan pembukuan akuntansi | Selisih saat audit, kepercayaan turun | Pemetaan akun (FR-FN-09), rekonsiliasi bulanan, ekspor per periode |
| Penguncian periode menghambat koreksi yang sah | Pengguna mencari jalan pintas di luar sistem | Entri pembalik di periode berjalan dengan persetujuan Pengurus |
| Akses Auditor menyingkap data pribadi berlebihan | Pelanggaran UU PDP | Masking, lingkup dan masa akses terbatas, semua akses tercatat |

## 14. Kriteria Penerimaan (Contoh Kunci)

- **Alokasi dana:** Diberikan donasi Rp10.000.000, ketika Administrator mengalokasikan Rp12.000.000 ke proyek, maka sistem menolak dengan pesan kesalahan; ketika Rp6.000.000 dialokasikan, maka sisa donasi tampil Rp4.000.000.
- **Pemisahan tugas:** Diberikan Administrator yang membuat Proyek A, ketika akun tersebut mencoba menyetujui Proyek A, maka sistem menolak dan mencatat percobaan.
- **Otorisasi objek:** Diberikan Tim Pelaksana yang ditugaskan hanya ke Proyek A, ketika meminta data atau mengubah realisasi Proyek B (via UI atau API), maka sistem mengembalikan 403 dan mencatatnya.
- **Perubahan setelah persetujuan:** Diberikan proyek berstatus `Disetujui`, ketika Administrator mengubah anggaran, maka status berpindah ke `Perlu Revisi` dan perubahan tidak berlaku sampai Pengurus menyetujui.
- **Penutupan:** Diberikan laporan akhir belum diverifikasi, ketika proyek dicoba ditutup, maka sistem menolak.
- **Audit:** Setiap perubahan nominal donasi atau anggaran menghasilkan entri audit berisi pengguna, waktu, nilai sebelum dan sesudah.
- **Volunteer:** Diberikan pendaftar volunteer, ketika mencoba mengakses URL internal mana pun, maka diarahkan ke halaman login dan tidak ada data internal terpapar.
- **Pemisahan role keuangan:** Diberikan akun Administrator, ketika mencoba mencatat donasi, membuat alokasi, atau memverifikasi realisasi, maka sistem menolak (403) dan mencatatnya.
- **Maker-checker:** Diberikan Keuangan yang mencatat sebuah transaksi, ketika akun yang sama mencoba memverifikasinya, maka sistem menolak.
- **Ambang persetujuan:** Diberikan transaksi di atas ambang, ketika Keuangan memverifikasi, maka status tetap menunggu persetujuan Pengurus.
- **Dana terikat:** Diberikan donasi terikat untuk laboratorium komputer, ketika dialokasikan ke proyek bertujuan lain, maka sistem menolak atau meminta persetujuan Pengurus.
- **Dana Abadi:** Diberikan dana berklasifikasi Dana Abadi, ketika dialokasikan ke proyek, maka sistem menolak.
- **Penguncian periode:** Diberikan periode yang sudah ditutup, ketika ada yang mengubah transaksi di dalamnya, maka sistem menolak dan menawarkan entri pembalik di periode berjalan.
- **Rekonsiliasi:** Diberikan donasi tanpa padanan di mutasi bank, ketika periode hendak ditutup, maka sistem menandai selisih dan menahan penutupan sampai dijelaskan.
- **Auditor:** Diberikan akun Auditor, ketika mencoba mengubah data atau membuka data di luar periode dan lingkupnya, maka sistem menolak dan mencatat akses.
- **Paket audit:** Diberikan satu periode tertutup, ketika Keuangan mengekspor, maka berkas memuat donasi, alokasi, realisasi, rekonsiliasi, bukti, dan audit log dengan saldo yang cocok dengan buku dana.

## 15. Dependensi dan Asumsi

- Pengguna internal berjumlah kecil sampai menengah (perkiraan ≤ 50) dan memiliki akses internet.
- Pembayaran dan penerimaan dana terjadi di luar sistem; sistem hanya mencatat.
- Layanan email transaksional tersedia untuk notifikasi dan reset password.
- Pemilik produk dari pihak yayasan ditetapkan untuk memutuskan pertanyaan terbuka (Bagian 12).
- Tahun buku mengikuti laporan keuangan teraudit: 1 Juli–30 Juni.
- Pembukuan formal tetap di aplikasi akuntansi yayasan sampai Q13 diputuskan.
- Laporan teraudit yang dilampirkan (per 30 Juni 2021, opini wajar) menjadi acuan struktur klasifikasi dana; laporan terbaru perlu diminta (Q19).

## 16. Riwayat Perubahan

| Versi | Tanggal | Perubahan |
|---|---|---|
| 0.2 | 10 November 2026 | Menambah role Keuangan (terpisah) dan Auditor (baca saja); pemisahan tugas dan maker-checker; klasifikasi dana (terikat, tidak terikat, dana abadi); kontrol periode fiskal dan rekonsiliasi; modul 6.10; alur kerja, RBAC, aturan bisnis, model data, rilis, risiko, dan kriteria penerimaan diperbarui; Q4 dan Q5 terjawab, Q13–Q19 ditambahkan. Sumber tambahan: laporan keuangan teraudit per 30 Juni 2021. |
| 0.1 | 10 November 2026 | Draft awal dari dokumen rancangan sistem. |
