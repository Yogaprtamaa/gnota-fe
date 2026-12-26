<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Stack

- Next.js (App Router) + TypeScript.
- Tailwind CSS v4 — konfigurasi via `@theme` di `app/globals.css`, bukan `tailwind.config.js`.
- Package manager: **pnpm** (jangan pakai npm/yarn).
- Token warna & arah desain: `docs/color-palette.md`, `docs/design-guidelines.md`.

## Wajib: Update `docs/update.md` Sebelum Push

Setiap kali akan push (atau commit) — dan setiap selesai mengerjakan sesuatu yang signifikan — **wajib menambahkan entri baru di `docs/update.md`**.

Format entri (terbaru di paling atas):

```md
## YYYY-MM-DD — <ringkasan singkat>
- Apa yang dikerjakan
- File yang berubah/ditambah
- Catatan/keputusan penting (kalau ada)
```

Aturan:
- Jangan push tanpa entri `docs/update.md` yang sesuai dengan perubahan.
- Tulis bahasa manusia, bukan daftar commit mentah.
- Satu entri per sesi kerja / per push, bukan per file.

<!-- BEGIN:animejs-editor-rules -->
Before writing animation code, read node_modules/@animatorkit/editor/docs/agents.md and follow its rules.
<!-- END:animejs-editor-rules -->
