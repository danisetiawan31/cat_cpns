# AGENTS.md

Panduan untuk siapa pun (manusia atau AI) yang mengerjakan repo ini. Status: **draf**.

> **Utamakan best practice. Aturan dan konvensi di file ini boleh diperbaiki atau diimprove bila ada manfaat yang jelas. Catat alasan perubahannya.**

## 1. Proyek

Web latihan tes CAT (bank soal dan tryout) untuk seleksi CPNS. Saat ini SKB untuk Pranata Komputer Ahli Pertama dan SKD (latihan TWK dan TIU) bisa dikerjakan; TKP dan tryout SKD tampil bertanda "Segera" (diubah 2026-12-16; sebelumnya SKD seluruhnya "Segera", dan sebelum 2026-12-14 jabatannya Penata Kelola Informatika SPBE). Terbuka untuk siapa saja yang membutuhkan (diubah 2026-12-11; sebelumnya hanya untuk penulis dan teman-temannya). Ada sisi peserta (tanpa akun) dan sisi admin. Hanya admin yang bisa menambah, mengubah, menghapus, dan memverifikasi data.

## 2. Stack

- Next.js (App Router) dan TypeScript
- Supabase: Postgres, Auth (hanya untuk admin), Storage (gambar soal)
- Vercel (paket Hobby)
- UI: Tailwind CSS dan shadcn/ui (komponen disalin ke repo, bukan dependensi tersembunyi). Warna dan huruf mengikuti `DESIGN.md`.

Pustaka lain diputuskan saat dibutuhkan dan dicatat di sini:

- Supabase CLI (dev dependency): database lokal lewat Docker.
- pgTAP (`supabase test db`): uji database.
- `@supabase/supabase-js` dan `@supabase/ssr` (versi dipaku): akses database dan sesi login.
- Vitest: uji kode web (`npm test`).
- KaTeX (versi dipaku, ditambah 2026-12-23): merender rumus LaTeX di soal, opsi, dan pembahasan lewat `MathText`. JavaScript-nya (sekitar 77 KB gzip) baru diunduh bila teksnya berisi rumus.
- Dipasang oleh shadcn/ui: Base UI, `lucide-react` (ikon), `cn` (gabung class, buatan shadcn), `react-resizable-panels` (panel daftar soal yang bisa digeser).

## 3. Struktur folder

```
src/app/     halaman dan layout (App Router); alias impor `@/*` menunjuk ke `src/*`
src/app/latihan/    halaman latihan peserta (pilih topik, pilih jumlah, kerjakan, skor)
src/app/tryout/     pilih jenis tes; `[tes]/` berisi tryout (pembuka, kerjakan berwaktu, hasil, pembahasan)
src/app/admin/      halaman admin; `(panel)/` berisi halaman yang butuh login admin
src/components/ui/  komponen shadcn/ui
src/components/quiz/ komponen layar soal; `home/` komponen beranda; langsung di `components/` potongan lintas halaman
src/lib/     kode bersama: sesi dan hak admin, klien Supabase, pemeriksa soal (`questions/`), logika layar soal (`quiz/`) dan tryout (`tryout/`)
src/proxy.ts mengalihkan `/admin` ke halaman login bila belum masuk
public/      aset statis
belajar/     catatan pribadi persiapan CPNS; isinya tidak masuk git
docs/        aturan soal dan sumber materi
docs/superpowers/   rancangan (specs) dan rencana pengerjaan (plans)
supabase/    konfigurasi lokal (config.jsonc), migrasi, soal contoh (seed.sql), uji database (tests)
```

Folder lain ditambahkan di sini saat dibuat.

## 4. Konvensi kode

- TypeScript mode ketat; tidak memakai `any` tanpa alasan tertulis.
- Rahasia (kunci Supabase, token) hanya di variabel lingkungan; jangan pernah masuk ke repo.
- Kunci jawaban tidak dikirim ke browser peserta sebelum aturan di `docs/soal-rules.md` mengizinkan.
- Data peserta tidak disimpan di database; hanya di browser peserta.
- Aturan tes (jumlah soal, durasi, nilai per jawaban) diambil dari konfigurasi per jenis tes, tidak ditulis langsung di kode, supaya jenis tes lain bisa ditambahkan tanpa mengubah logika.
- Perubahan skema database lewat file migrasi, bukan lewat dashboard.
- Nama tabel, kolom, dan nilai status berbahasa Inggris, `snake_case`, nama tabel jamak (konvensi umum Postgres, konsisten dengan kode). Isi data dan tampilan tetap bahasa Indonesia.
- Setiap tabel baru: aktifkan RLS dan tulis `grant` secara eksplisit di migrasinya.
- Setiap halaman admin dan Server Action yang menyentuh data memanggil `requireAdmin()` lebih dulu. RLS di database tetap pengaman utamanya.
- Setelah skema berubah, perbarui tipe: `npx supabase gen types typescript > src/lib/supabase/database.types.ts`.

## 5. Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | dev server di http://localhost:3000 |
| `npm run build` | build produksi |
| `npm start` | menjalankan hasil build |
| `npm run lint` | lint (ESLint) |
| `npm test` | uji kode web (Vitest) |
| `npm run db:start` | menyalakan Supabase lokal (Docker harus menyala) |
| `npm run db:stop` | mematikan Supabase lokal |
| `npm run db:reset` | membangun ulang database lokal dari migrasi dan seed; data lokal hilang |
| `npm run db:test` | uji database (pgTAP) |

Supabase lokal memakai port 153xx (API 15321, database 15322, Studio http://127.0.0.1:15323), bukan bawaan 543xx, karena Windows memesan rentang tersebut.

Variabel lingkungan ada di `.env.local` (contohnya `.env.example`): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, dan `SUPABASE_SECRET_KEY` (hanya dipakai server, di `src/lib/supabase/service.ts`). Cara menambah admin ada di `README.md`.

## 6. Rujukan

- `docs/soal-rules.md`: aturan soal, mode, status soal, dan daftar topik.
- `DESIGN.md`: aturan tampilan. Aturannya boleh diubah hanya bila ada manfaat yang jelas dan alasannya dicatat di file itu.
- `docs/sumber.md`: sumber materi. Soal sebaiknya merujuk ke salah satu sumber di sini.
- `docs/format-impor-soal.md`: format JSON impor soal, untuk siapa pun yang membuatkan soal.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
