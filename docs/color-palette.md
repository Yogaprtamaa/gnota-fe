# Color Palette GN-OTA — Design Tokens untuk Sistem Internal

*Sumber: screenshot www.gn-ota.or.id (10 November 2026). Nilai diambil dengan sampling piksel, bukan dari CSS.*

> **Catatan akurasi:** Hex di bagian 1 adalah hasil sampling dari screenshot. Warna layar Mac (color profile) bisa menggeser nilai beberapa digit dari CSS aslinya. Sebelum dipakai final, verifikasi lewat DevTools (`:root` / tombol CTA / navbar) atau minta brand guideline ke yayasan.

## 1. Warna Terukur dari Website

| Token | Hex | Terlihat di | Keandalan |
|---|---|---|---|
| `sky` | `#5fb2e4` | Background navbar | Sampel langsung |
| `blue` | `#286caf` | Tombol "PLEASE SUBSCRIBE AND LIKE VIDEO KAMI" | Sampel langsung |
| `navy` | `#184c84` | Huruf "GN" dan "TA" pada logo | Dominan area logo (±4) |
| `deep` | `#104470` | Heading section ("VIDEO") | Dominan area teks (±4) |
| `gold` | `#f8c040` | Menu aktif "AKTIVITAS" | Dominan area teks (±4) |
| `seal-yellow` | `#f4f050` | Emblem kuning pada logo | Dominan area logo (±4) |
| `ink` | `#444444` | Teks body dan footer | Dominan area teks |
| `gray-100` | `#f3f3f3` | Strip tipis di bawah navbar | Sampel langsung |
| `gray-200` | `#e8e8e8` | Background section konten | Sampel langsung |
| `footer-bg` | `#91999d` | Background footer | Sampel langsung |
| `footer-dark` | `#464646` | Ikon sosial dan garis footer | Sampel langsung |
| `white` | `#ffffff` | Teks nav, input, kartu | Sampel langsung |

## 2. Token yang Diusulkan untuk Aplikasi

Turunan (*derived*) dibuat dengan mencampur warna brand dengan putih. Itu usulan gue, **bukan** warna yang ada di website.

### Primary (biru brand)

| Token | Hex | Status | Pemakaian |
|---|---|---|---|
| `primary-50` | `#eef3f9` | Derived | Hover baris tabel, background lembut |
| `primary-100` | `#d8e5f1` | Derived | Badge info, item terpilih |
| `primary-500` | `#286caf` | Brand | Tombol primary, link, fokus |
| `primary-700` | `#184c84` | Brand | Header/sidebar, hover tombol, judul penting |
| `primary-900` | `#104470` | Brand | Heading, teks tegas |

### Sky (biru muda brand)

| Token | Hex | Status | Pemakaian |
|---|---|---|---|
| `sky-50` | `#eff7fc` | Derived | Background halaman alternatif |
| `sky-100` | `#dff0fa` | Derived | Panel info, banner ringan |
| `sky-200` | `#bfe0f4` | Derived | Border aksen, chip |
| `sky-400` | `#5fb2e4` | Brand | Aksen dekoratif, garis, ikon (bukan latar teks putih) |

### Accent

| Token | Hex | Status | Pemakaian |
|---|---|---|---|
| `accent-400` | `#f8c040` | Brand | Status aktif/highlight, CTA sekunder |
| `accent-seal` | `#f4f050` | Brand (logo) | Hanya untuk logo, jangan untuk UI |

### Neutral

| Token | Hex | Pemakaian |
|---|---|---|
| `neutral-0` | `#ffffff` | Kartu, input, tabel |
| `neutral-50` | `#f3f3f3` | Background halaman |
| `neutral-100` | `#e8e8e8` | Section, header tabel, divider tebal |
| `neutral-500` | `#91999d` | Border input, teks placeholder besar, ikon nonaktif |
| `neutral-600` | `#667077` | Teks sekunder (kontras AA di atas putih) |
| `neutral-800` | `#444444` | Teks body |
| `neutral-900` | `#464646` | Ikon sosial, footer gelap |

### Semantic (usulan, tidak ada di website)

Website tidak menampilkan warna status, jadi nilai ini murni usulan dan perlu persetujuan yayasan.

| Token | Hex | Pemakaian |
|---|---|---|
| `success` | `#1e7e4a` | Disetujui, selesai, terverifikasi |
| `warning` | `#b26a00` | Menunggu persetujuan, mendekati batas anggaran |
| `danger` | `#c0392b` | Ditolak, melebihi anggaran, hapus |
| `info` | `#286caf` | Informasi netral (pakai `primary-500`) |

## 3. CSS Variables

```css
:root {
  /* Brand */
  --color-primary-50:  #eef3f9;
  --color-primary-100: #d8e5f1;
  --color-primary-500: #286caf;
  --color-primary-700: #184c84;
  --color-primary-900: #104470;

  --color-sky-50:  #eff7fc;
  --color-sky-100: #dff0fa;
  --color-sky-200: #bfe0f4;
  --color-sky-400: #5fb2e4;

  --color-accent-400: #f8c040;

  /* Neutral */
  --color-neutral-0:   #ffffff;
  --color-neutral-50:  #f3f3f3;
  --color-neutral-100: #e8e8e8;
  --color-neutral-500: #91999d;
  --color-neutral-600: #667077;
  --color-neutral-800: #444444;
  --color-neutral-900: #464646;

  /* Semantic (proposed) */
  --color-success: #1e7e4a;
  --color-warning: #b26a00;
  --color-danger:  #c0392b;
  --color-info:    #286caf;

  /* Aliases */
  --bg-page:     var(--color-neutral-50);
  --bg-surface:  var(--color-neutral-0);
  --text-body:   var(--color-neutral-800);
  --text-heading: var(--color-primary-900);
  --link:        var(--color-primary-500);
  --btn-primary-bg: var(--color-primary-500);
  --btn-primary-bg-hover: var(--color-primary-700);
  --btn-primary-text: #ffffff;
  --focus-ring:  var(--color-sky-400);
}
```

### Tailwind (opsional)

```js
// tailwind.config.js
theme: {
  extend: {
    colors: {
      primary: { 50: "#eef3f9", 100: "#d8e5f1", 500: "#286caf", 700: "#184c84", 900: "#104470" },
      sky:     { 50: "#eff7fc", 100: "#dff0fa", 200: "#bfe0f4", 400: "#5fb2e4" },
      accent:  { 400: "#f8c040" },
      neutral: { 0: "#ffffff", 50: "#f3f3f3", 100: "#e8e8e8", 500: "#91999d", 600: "#667077", 800: "#444444", 900: "#464646" },
    },
  },
}
```

## 4. Cek Kontras (WCAG 2.x)

Minimal: teks normal 4.5:1 (AA), teks besar (≥ 24px, atau ≥ 18.66px tebal) 3:1.

| Teks | Latar | Rasio | Hasil | Konteks |
|---|---|---|---|---|
| #ffffff | #5fb2e4 | 2.34 | Fail | Teks nav di atas navbar asli web |
| #ffffff | #286caf | 5.45 | AA | Teks pada tombol primary |
| #ffffff | #184c84 | 8.73 | AAA | Teks pada sidebar/header gelap |
| #104470 | #ffffff | 10.08 | AAA | Heading di atas putih |
| #104470 | #e8e8e8 | 8.23 | AAA | Heading di atas section abu |
| #444444 | #ffffff | 9.74 | AAA | Body text di atas putih |
| #444444 | #e8e8e8 | 7.95 | AAA | Body text di atas section abu |
| #444444 | #91999d | 3.36 | AA large only | Teks footer asli web |
| #f8c040 | #5fb2e4 | 1.4 | Fail | Link aktif asli web (AKTIVITAS) |
| #f8c040 | #184c84 | 5.24 | AA | Aksen emas di atas navy |
| #286caf | #ffffff | 5.45 | AA | Link/teks biru di atas putih |
| #286caf | #e8e8e8 | 4.45 | AA large only | Link/teks biru di atas abu |
| #184c84 | #dff0fa | 7.47 | AAA | Teks navy di atas sky-100 |
| #104470 | #dff0fa | 8.63 | AAA | Teks deep di atas sky-100 |

### Temuan penting

1. **Putih di atas `sky` (navbar asli web) hanya 2.34:1 dan gagal AA.** Jangan tiru kombinasi ini untuk navigasi di aplikasi. Pakai `primary-700` atau `primary-500` sebagai latar nav.
2. **`gold` di atas `sky` cuma 1.4:1.** Untuk status aktif di menu, pakai `gold` di atas `primary-700` (5.24:1) atau pakai indikator garis bawah.
3. **Teks `ink` di atas footer abu (`#91999d`) cuma 3.36:1.** Cukup untuk teks besar saja. Di aplikasi hindari teks kecil di atas `neutral-500`.
4. **`primary-500` di atas `neutral-100` 4.45:1**, tipis di bawah AA. Untuk link kecil di latar abu, pakai `primary-700`.
5. **`sky-400` bukan latar untuk teks.** Pakai sebagai aksen visual (garis, ikon, fokus), dan `sky-100` untuk panel dengan teks `primary-900`.

## 5. Panduan Pemakaian di Sistem Internal

| Elemen UI | Token |
|---|---|
| Sidebar / top bar | Latar `primary-700`, teks putih, item aktif beraksen `accent-400` |
| Tombol primary | Latar `primary-500`, hover `primary-700`, teks putih |
| Tombol sekunder | Border `primary-500`, teks `primary-500`, latar putih |
| Link | `primary-500` (di latar abu pakai `primary-700`) |
| Heading | `primary-900` |
| Body text | `neutral-800` |
| Background halaman | `neutral-50`, kartu `neutral-0` |
| Header tabel | Latar `neutral-100`, teks `primary-900` |
| Baris terpilih / hover | `primary-50` |
| Focus ring | `sky-400`, tebal 2px, offset 2px |
| Badge status proyek | `success` / `warning` / `danger` / `info` dengan latar tint dan teks gelap |
| Logo | Latar terang: logo berwarna. Latar `primary-700`: logo versi putih |

## 6. Langkah Verifikasi Sebelum Final

- [ ] Cek hex asli lewat DevTools (navbar, tombol, heading, footer).
- [ ] Minta file logo vektor (SVG) dan varian putih/hitam ke yayasan.
- [ ] Konfirmasi font brand (website memakai heading italik tebal; belum teridentifikasi).
- [ ] Setujui warna semantic dengan yayasan.
- [ ] Uji kontras ulang jika ada token yang diubah.
