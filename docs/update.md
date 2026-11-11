# Update Log — GN-OTA

Riwayat pekerjaan. Entri terbaru di paling atas. Aturan penulisan ada di [`AGENTS.md`](./AGENTS.md).

---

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
