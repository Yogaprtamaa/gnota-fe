# Anti AI-Slop: Aturan Desain UI Website

Instruksi untuk AI coding assistant dan developer saat membuat atau mereview UI.

## Cara pakai
- **DILARANG** = jangan dipakai, kecuali brief atau brand guideline memintanya secara eksplisit.
- Tiap pengecualian wajib punya alasan fungsional. "Biar keren" bukan alasan.
- Jangan mengganti satu default dengan default lain. Keputusan desain berasal dari produk, audiens, dan konten.

## 0. Wajib dijawab sebelum ngoding
1. Produknya apa, penggunanya siapa?
2. Satu tugas utama halaman ini apa?
3. Sudah ada brand (warna, font, logo, foto)?
4. Konten aslinya apa? Kalau belum ada, tandai placeholder dengan jelas.

## 1. Warna
| DILARANG | Ganti dengan |
|---|---|
| Gradient ungu-biru / indigo-violet sebagai identitas | Warna brand atau warna dari dunia produknya |
| Gradient text di headline | Teks solid, hierarki lewat ukuran dan weight |
| Background gelap + satu aksen neon (hijau asam, vermilion) | Palet 4-6 token dengan peran jelas |
| Background krem + serif + aksen terracotta | Palet yang dipilih sesuai konteks |
| Blob blur, glow, aurora, mesh gradient sebagai dekorasi | Ruang kosong atau visual produk asli |
| Glassmorphism di mana-mana | Permukaan solid; blur hanya jika menunjukkan lapisan |

## 2. Tipografi
| DILARANG | Ganti dengan |
|---|---|
| Inter / Geist / Space Grotesk karena kebiasaan | Font yang dipilih dengan alasan, maksimal 2 keluarga |
| Satu kata di headline diberi warna atau italic | Headline utuh dan konsisten |
| Eyebrow ALL-CAPS berjarak lebar di atas tiap heading | Langsung heading |
| Font monospace untuk label biasa | Monospace hanya untuk kode atau data yang perlu sejajar |
| Teks abu-abu pucat | Kontras minimal 4.5:1 (teks besar 3:1) |

## 3. Layout dan komponen
| DILARANG | Ganti dengan |
|---|---|
| Template: hero tengah > 3 kartu fitur > testimoni > pricing > CTA | Urutan mengikuti pertanyaan pengguna |
| Badge pil "✨ Baru" di atas headline | Hapus, atau tautkan ke pengumuman nyata |
| Grid 3 kartu identik ikon + judul + deskripsi | List, tabel, screenshot, atau ukuran sesuai prioritas |
| Kartu di dalam kartu | Kelompokkan dengan spasi dan garis pemisah |
| Semua elemen `rounded-2xl` + shadow lembut | Radius dan elevasi mengikuti hierarki |
| Garis aksen tebal di sisi kiri kartu | Hierarki lewat judul dan posisi |
| Nomor 01 / 02 / 03 pada konten yang bukan urutan | Nomor hanya untuk langkah berurutan |
| Semua teks rata tengah | Rata kiri untuk paragraf dan list |
| Bento grid tanpa beda prioritas | Ukuran blok mencerminkan kepentingan |

## 4. Ikon dan gambar
- DILARANG emoji sebagai ikon UI. Pakai satu set ikon yang konsisten.
- DILARANG ikon sparkles / roket / petir sebagai hiasan.
- DILARANG ikon dalam kotak berwarna di tiap kartu.
- DILARANG ilustrasi 3D generik, avatar palsu, atau mockup dashboard karangan. Pakai screenshot dan foto asli.

## 5. Animasi
- DILARANG fade-up di setiap section.
- DILARANG hover naik / scale pada elemen yang tidak bisa diklik.
- DILARANG angka count-up, typewriter, dan marquee logo tanpa fungsi.
- Animasi hanya untuk menjelaskan perubahan state. Hormati `prefers-reduced-motion`.

## 6. Copywriting
| DILARANG | Ganti dengan |
|---|---|
| "Supercharge / Unleash / Elevate / Revolutionize" | Sebutkan apa yang dilakukan produk |
| "Solusi all-in-one yang seamless" | Fitur dan hasil yang konkret |
| "Bukan sekadar X, tapi Y" | Langsung nyatakan Y |
| Trio slogan "Cepat. Aman. Mudah." | Satu klaim yang bisa dibuktikan |
| "Get Started" di semua tombol | Kata kerja spesifik: "Buat invoice" |
| Panah → di setiap tombol dan link | Label yang sudah jelas |
| Meta dirangkai titik tengah "A · B · C" | Kalimat atau struktur data yang tepat |
| Statistik, testimoni, logo klien karangan | Data asli, atau hapus section-nya |

## 7. Wajib ada (yang sering dilupakan AI)
- [ ] State loading, kosong, error, sukses, disabled
- [ ] Focus keyboard terlihat, HTML semantik, label pada input
- [ ] Responsif mulai lebar 320px, target sentuh minimal 44px
- [ ] Design token untuk warna, spasi, radius, tipografi (tanpa hex acak)
- [ ] Diuji dengan konten panjang dan data kosong
- [ ] Gambar dioptimasi, dimensi ditetapkan, tidak ada layout shift

## 8. Review akhir
1. Kalau logo dan nama diganti, apakah halaman ini masih cocok untuk produk lain? Jika ya, desainnya generik.
2. Apakah tiap dekorasi punya fungsi? Jika tidak, hapus.
3. Adakah satu elemen yang khas untuk produk ini?
4. Adakah klaim atau data yang dikarang?

