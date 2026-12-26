# Design Guidelines GN-OTA — Anti-Slop & Design Direction

Ringkasan praktis dari artikel *"The Problem Has a Name: AI Slop"* + Anthropic frontend-design plugin. Dokumen ini yang dipakai sebagai acuan setiap kali membuat komponen UI. Palet warna ada di [`color-palette.md`](./color-palette.md).

## 1. Prinsip yang Kita Ambil

Empat dimensi dari prompt `<frontend_aesthetics>` Anthropic:

| Dimensi | Aturan | Larangan |
|---|---|---|
| Typography | Font punya karakter, satu variable font untuk heading + system stack untuk body | Inter, Roboto, Arial, system font sebagai heading, Space Grotesk |
| Color & Theme | Satu arah estetika, CSS variables, warna dominan + aksen tajam | Gradien ungu/teal di atas putih, palet rata tanpa hierarki |
| Motion | Satu momen terorkestrasi (page load / aksi utama), CSS-first | Animasi tersebar di semua elemen |
| Backgrounds | Lapisan gradien halus, pola geometris, depth | Background solid polos sebagai default |

**Aturan utama: commit ke satu arah estetika.** Jangan mencampur Swiss Editorial dengan Brutalist dengan Dashboard. Pilih satu, eksekusi penuh.

## 2. Arah Estetika untuk GN-OTA

**Pilihan: Institutional Editorial (Modern Government/Foundation).**

Alasan: GN-OTA adalah yayasan resmi dengan identitas biru-navy-gold yang kuat dan audiens internal (staf, pengurus, verifikator). Bukan startup SaaS, bukan consumer app. Karakternya: kredibel, tenang, rapi, tidak ramai.

| Aspek | Keputusan |
|---|---|
| Mood | Tenang, formal, tapi tidak kaku seperti aplikasi pemerintah era 2010 |
| Density | Sedang — data tabel jelas, whitespace cukup, tidak padat dashboard crypto |
| Warna dominan | `primary-900` / `primary-700` untuk struktur, `neutral-50` untuk kanvas |
| Aksen | `accent-400` hanya untuk item aktif & CTA sekunder di atas navy |
| Tekstur | Pola garis tipis / grid halus pada header & empty state, bukan ilustrasi ramai |
| Ikon | Outline konsisten, 1.5–2px stroke, bukan ikon penuh warna |

**Jangan:** glassmorphism, gradient mesh ungu, kartu bertumpuk dengan shadow besar, hero italic-serif raksasa (fingerprint AI marketing page), emoji sebagai ikon.

## 3. Typography

Pasangan font ditetapkan mengikuti prinsip kontras tipografi (`better-typography`) & arah estetika Institutional Editorial:

| Peran | Font | Catatan |
|---|---|---|
| Heading | **Fraunces** (variable, upright, `opsz` auto) | Serif editorial berkarakter; tidak menggunakan italic sintetis |
| Body & UI | **IBM Plex Sans** (variable, upright) | Netral, tajam, nyaman dibaca di paragraf & tabel |
| Angka/tabel & rekening | `tabular-nums` (+ `slashed-zero` pada rekening/kode) | Wajib pada angka yang berubah, nominal, dan kolom tabel |

Aturan tipografi (`better-typography`):
- Maksimal **2 family** web font (`Fraunces` + `IBM Plex Sans`).
- Skala tipografi dalam `rem` dengan unitless `line-height` (display `1.08`, title `1.15`, heading `1.25–1.3`, body `1.6`, caption `1.4`).
- Letter-spacing berbasis `em`: `h1` `-0.02em`, `h2` `-0.015em`, `h3` `-0.01em`, label uppercase `≤ 14px` `+0.06em`, body `0`.
- Body text minimal `16px` (`1rem`), input mobile minimal `16px` (`text-base sm:text-sm`) agar iOS Safari tidak zoom, caption minimal `13px` (`0.8125rem`).
- Panjang baris paragraf dibatasi `46ch–58ch` (60–75 karakter), `text-wrap: balance` hanya pada heading dan `text-wrap: pretty` pada paragraf.
- Gunakan tanda baca tipografis (`…`, `“…”`, `—`, `·`, non-breaking space pada satuan).

## 4. Motion Budget

**Dua momen animasi saja:**
1. Page load — stagger reveal untuk header + konten utama (150–250ms, ease-out).
2. Aksi utama — feedback tombol submit/approve dan transisi badge status.

Selain itu statis. Tidak ada parallax, tidak ada animasi loop, tidak ada hover bounce.

## 5. Constraint Perangkat & Performa

Target: staf yayasan di **Android mid-range**, layar di bawah cahaya ruangan bervariasi.

- Kontras tinggi, minimal AA (lihat tabel kontras di `color-palette.md`).
- Touch target minimal 44×44px.
- CSS bundle < 20kb; tidak ada font weight berlebihan.
- Tidak ada animasi berat / library animasi besar untuk halaman tabel.
- Uji di viewport 360px lebih dulu, baru desktop.

## 6. Aturan Turunan dari Cek Kontras

Ini yang **wajib** dipatuhi, sudah dihitung:

| Jangan | Pakai ini |
|---|---|
| Putih di atas `sky-400` (2.34:1) | Navbar `primary-700`, teks putih |
| `accent-400` di atas `sky-400` (1.4:1) | `accent-400` di atas `primary-700` (5.24:1) |
| Teks kecil di atas `neutral-500` | Teks body di atas `neutral-0` / `neutral-100` |
| `primary-500` untuk link kecil di `neutral-100` (4.45:1) | `primary-700` untuk link kecil |
| `sky-400` sebagai latar teks | `sky-100` untuk panel, teks `primary-900` |
| `accent-seal` (#f4f050) di UI | Hanya untuk logo |

## 7. Alur Kerja DESIGN.md (Wajib)

Pola yang dipakai: satu file acuan desain, dibaca model sebelum setiap komponen.

1. **Setiap request komponen besar**, sebut eksplisit: *"Menggunakan DESIGN.md dan design guidelines ini, buat komponen X."* — jangan hanya di awal proyek; model drift ke default setelah beberapa komponen.
2. **Cek konsistensi di komponen kelima.** Kalau mulai generik, koreksi dengan kata **"restrained"** — bukan "lebih unik".
3. **Design audit pass** setelah UI lengkap: *"Review UI ini terhadap DESIGN.md. Apa yang masih generik? Apa yang tidak cocok dengan arah estetika?"*
4. **Update dokumen ini** kalau ada keputusan desain baru — bukan dijelaskan ulang di prompt.

## 8. Checklist Sebelum Komponen Dianggap Selesai

- [ ] Tidak memakai Inter / Roboto / Arial / Space Grotesk.
- [ ] Semua warna dari token di `color-palette.md`, tidak ada hex liar.
- [ ] Kontras teks lolos AA (cek untuk teks < 24px).
- [ ] Touch target ≥ 44px, body text ≥ 16px di mobile.
- [ ] Animasi hanya di page load dan aksi utama.
- [ ] Ada state: default, hover, focus, disabled, loading, empty, error.
- [ ] Focus ring `sky-400` 2px, offset 2px, terlihat jelas.
- [ ] Tidak ada emoji sebagai ikon.
- [ ] Angka di tabel pakai tabular figures.

## 9. Yang Tidak Kita Pakai (dari artikel)

| Tool/ide | Keputusan |
|---|---|
| Impeccable (23 command) | Skip — terlalu berat untuk satu proyek internal |
| Taste Skill / soft-skill | Skip — prinsipnya sudah diserap ke dokumen ini |
| UI Design Brain | Opsional, referensi saja kalau butuh pola komponen |
| Frontend-design plugin | Dipakai sebagai acuan prinsip (bagian 1) |
| DESIGN.md pattern | **Dipakai** — dokumen ini + `color-palette.md` |
| Cultural cues / Kente pattern | Skip — konteksnya Afrika Barat, bukan Indonesia. Kalau mau sentuhan lokal, pakai pola geometris netral, bukan motif budaya yang bisa salah konteks |

## 10. Referensi File

| File | Isi |
|---|---|
| `docs/color-palette.md` | Token warna, CSS variables, Tailwind config, cek kontras |
| `docs/design-guidelines.md` | Dokumen ini — arah estetika, typography, motion, checklist |
