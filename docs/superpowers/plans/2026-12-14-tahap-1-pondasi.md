# Tahap 1: Pondasi SKD/SKB

> **Untuk agen pengerja:** kerjakan tugas berurutan (superpowers:executing-plans). Uji ditulis dan dilihat gagal lebih dulu.

**Tujuan:** kode tidak lagi terkunci ke SKB, materi beralih ke Pranata Komputer, dan pemilih SKD/SKB tampil dengan SKD bertanda "Segera".

**Spec:** `docs/superpowers/specs/2026-12-14-skd-skb-design.md` (tahap 1).

**Melengkapi:** `docs/superpowers/plans/2026-12-14-prakom.md`, disebut "rencana Prakom" di bawah.

## Titik rollback

| Lapisan | Kembali dengan |
| --- | --- |
| Kode | `git switch fix/alur-admin-latihan`. Semua pekerjaan tahap ini ada di branch `feat/skd-skb` |
| Database lokal | Tidak ikut git. Di branch lama jalankan `npm run db:reset` (akun admin lokal dibuat lagi sesuai README), lalu pulihkan soal dari cadangan bila perlu |
| Database cloud | Tidak disentuh sampai Tugas 8 |

## Batasan global

- Commit di `feat/skd-skb` setelah tiap tugas lolos uji. Tanpa push sebelum diminta. Penulis commit hanya pemilik proyek.
- Perubahan skema hanya lewat migrasi baru.
- Baca panduan di `node_modules/next/dist/docs/` sebelum membuat rute dinamis.
- Kunci jawaban tidak dikirim ke browser sebelum waktunya.

## Perhatian saat review

1. Tryout yang tersimpan dari versi lama diabaikan tanpa error.
2. `/tryout/skd` dan `/tryout/xyz` tampil sebagai "Segera" atau "tidak ditemukan", bukan error.
3. Soal impor selalu masuk ke jenis tes milik topiknya.
4. Bank soal kosong (keadaan cloud): beranda, `/latihan`, `/tryout` tetap wajar.
5. `SUBJECT` dipecah dengan `" · "` di layar tryout; label beranda yang memuat SKD harus terpisah dari itu.

---

### Tugas 1: Cadangan data lokal

- [ ] `npm run db:start`, lalu (Bash):

```bash
docker exec supabase_db_cat_cpns pg_dump -U postgres --data-only \
  -t public.questions -t public.topics -t public.sources postgres > belajar/cadangan-db-sebelum-tahap-1.sql
```

`belajar/` tidak masuk git. Akun admin sengaja tidak ikut.

### Tugas 2: Materi dan database

- [ ] Rencana Prakom, Tugas 1.
- [ ] Tambahan di migrasi yang sama, setelah penghapusan topik:

```sql
alter table public.topics add constraint topics_code_key unique (code);
```

- [ ] Tambahan uji di `supabase/tests/01_questions.test.sql`: kode topik yang sama di jenis tes lain ditolak (`23505`).

### Tugas 3: Teks Pranata Komputer

- [ ] Rencana Prakom, Tugas 2, dengan satu perbedaan: `SUBJECT` tetap `"SKB · Pranata Komputer"` (dipakai layar tryout), sedangkan label beranda di `hero.tsx` menjadi `"SKD · SKB Pranata Komputer"`.

### Tugas 4: Lepas kunci SKB di lapisan data

**File:** `src/lib/config.ts`, `src/lib/practice/data.ts`, `src/lib/tryout/data.ts`, `src/app/tryout/actions.ts`, `src/lib/questions/{context,import}.ts` dan ujinya, `src/app/admin/(panel)/{page.tsx,soal/actions.ts,soal/load-choices.ts,impor/actions.ts,impor/page.tsx}`

**Antarmuka:**

- `config.ts`: `DEFAULT_TEST_TYPE` diganti `type TestTypeCode = "skd" | "skb"` dan `TEST_TYPES: { code: TestTypeCode; label: string; ready: boolean }[]` (`skd` belum siap).
- `getHomeData(testType)`, `getTryoutInfo(testType)`, `getTryoutPaper(testType)`, `getTryoutLimit(testType)`.
- `getPracticeTopic(code)` mencari topik berdasarkan kode dan mengembalikan `testType`.
- `findAnswer(id)` dan `findAnswers(ids)` tidak lagi menyaring jenis tes.
- `ImportContext.topics: Map<string, TestTypeCode>` menggantikan `topicCodes`; baris yang disimpan mengambil `test_type_code` dari topiknya.

- [ ] Ubah `import.test.ts`: soal bertopik SKD mendapat `test_type_code` `"skd"`. Lihat gagal.
- [ ] Kerjakan antarmuka di atas. Halaman admin menampilkan topik semua jenis tes, dikelompokkan.
- [ ] `npm test`, `npm run lint`, `npx tsc --noEmit`.

### Tugas 5: Mockup pemilih (berhenti, minta persetujuan)

- [ ] Frame baru di canvas desain: beranda (label), `/latihan` (kelompok SKD "Segera" dan SKB), `/tryout` (pilih SKD atau SKB). Lanjut hanya setelah disetujui.

### Tugas 6: Halaman pemilih

**File:** `src/app/tryout/page.tsx` (jadi pemilih), `src/app/tryout/[tes]/page.tsx` (baru), `attempt-store.ts`, `history-store.ts`, `tryout-app.tsx` dan komponen tryout, `resume-banner.tsx`, `weak-topic-card.tsx`, `use-last-tryout.ts`, `src/app/latihan/page.tsx`

**Antarmuka:**

- Kunci penyimpanan `latihan-cat:tryout:<tes>` dan `latihan-cat:tryout-history:<tes>`.
- `Attempt.version` menjadi `2`; simpanan versi 1 diabaikan.
- Beranda membaca tryout `skb` (satu-satunya yang siap di tahap ini).

- [ ] Uji `parseAttempt`: versi 1 menghasilkan `null`. Lihat gagal.
- [ ] Pindahkan tryout ke `/tryout/skb`; `/tryout/skd` menampilkan "Segera"; kode lain "tidak ditemukan".
- [ ] `/latihan` menampilkan dua kelompok sesuai mockup.
- [ ] `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run build`.

### Tugas 7: Dokumen dan verifikasi

- [ ] Rencana Prakom, Tugas 3 dan 4.
- [ ] Di Chrome: beranda, `/latihan`, satu latihan, `/tryout` → SKB → hasil → pembahasan, `/tryout/skd`, admin (tambah dan impor).

### Tugas 8: Database cloud (perlu persetujuan)

- [ ] Rencana Prakom, Tugas 5, dengan migrasi dari Tugas 2.
