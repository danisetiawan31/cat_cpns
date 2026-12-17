# Tahap 2: Latihan TWK dan TIU (SKD)

> **Untuk agen pengerja:** kerjakan tugas berurutan (superpowers:executing-plans). Uji ditulis dan dilihat gagal lebih dulu. Langkah memakai kotak `- [ ]`.

**Tujuan:** soal TWK dan TIU bisa diimpor, diverifikasi, dan dilatih per topik. Soal TKP ditolak, dan tryout SKD tetap "Segera".

**Arsitektur:** SKD ditambahkan sebagai data: satu baris `test_types`, tabel baru `sections` (subtes), dan `topics.section_code`. Angka SKD yang sekarang ditulis di `src/lib/config.ts` pindah ke database. Halaman yang ada dipakai ulang.

**Stack:** Next.js 16 (`cacheComponents` aktif: data dibaca di dalam `Suspense`), Supabase, Vitest, pgTAP.

**Spec:** `docs/superpowers/specs/2026-12-14-skd-skb-design.md` (tahap 2; bagian 2, 5, 6, 7, 8).

**Dasar:** branch `feat/skd-skb`, commit `34c42f7`. Belum di-merge ke `main`. Titik awal (2026-12-16): 196 uji Vitest lolos, `tsc` dan lint bersih; 40 uji pgTAP lolos saat rencana ditulis (jalankan ulang `npm run db:test` sebelum mulai).

**Sudah masuk sebelum tahap ini** (commit `a3c9372`, `7d75156`, `34c42f7`): tingkat kesulitan dihapus dari impor dan form (`DEFAULT_DIFFICULTY` mengisi kolom database), soal SKD wajib 5 opsi, dan tryout baru dibuka bila soal terverifikasi cukup (`tryoutOffer` mengembalikan `ready`). Tugas 2 dan 7 sudah menyesuaikan diri dengan ini.

## Keputusan yang perlu diperiksa sebelum mulai

1. **`sections.scoring` dibuat sekarang** (di spec: tahap 3). Penolakan TKP jadi mengikuti data (`scoring = 'points'`), bukan kata "TKP" di kode.
2. **Migrasi cloud harus dijalankan sebelum kode baru dipasang di Vercel.** Kode baru membaca `sections` dan `topics.section_code`; tanpa itu beranda, latihan, dan tryout error, termasuk SKB. Migrasinya hanya menambah, jadi aman dipakai kode lama.
3. **Kepmenpanrb 674/2026 menjadi sumber `S12`.** Nomor S2–S10 yang dihapus tidak dipakai ulang.
4. **Tampilan `/latihan` berubah** (panel "Segera" diganti daftar topik), jadi dibuatkan mockup dulu dan berhenti untuk persetujuan (Tugas 4).
5. **Commit per tugas di `feat/skd-skb`**, tanpa ganti branch karena folder ini dipakai bersama sesi lain. Menyetujui rencana ini berarti menyetujui commit tersebut.

## Titik rollback

| Lapisan | Kembali dengan |
| --- | --- |
| Kode | `git revert` commit tahap ini (semuanya setelah `4620a44`) |
| Database lokal | Cadangan dari Tugas 1; atau dari kode lama `npm run db:reset` (akun admin lokal dibuat lagi sesuai README) |
| Database cloud | SQL di bawah; hanya selama belum ada soal SKD |

```sql
delete from public.topics where test_type_code = 'skd';
alter table public.topics drop constraint topics_section_fkey, drop column section_code;
drop table public.sections;
delete from public.test_types where code = 'skd';
delete from public.sources where code = 'S12';
```

## Batasan global

- Commit tanpa atribusi AI (author hanya pemilik proyek). `git add` hanya file yang diubah. Tanpa push dan tanpa PR.
- Perubahan skema hanya lewat migrasi baru; tabel baru memakai RLS dan `grant` eksplisit.
- Nama tabel, kolom, dan nilai berbahasa Inggris; isi data dan tampilan bahasa Indonesia.
- Angka SKD: 110 soal (TWK 30, TIU 35, TKP 45), 100 menit, benar 5, salah atau kosong 0, nilai maksimal 550, ambang batas 65, 80, 166.
- `TEST_TYPES` untuk `skd` tetap `ready: false` (artinya: tryout belum siap).
- Kunci jawaban tidak dikirim ke browser sebelum waktunya.
- Baca panduan terkait di `node_modules/next/dist/docs/` sebelum menulis kode Next.js.
- Di luar tahap ini: nilai per opsi, tryout SKD, upload gambar (I08–I10 tetap kosong), perubahan beranda.

## Perhatian saat review

1. Soal TKP dalam file impor (tanpa `answer_key`) ditolak dengan alasan yang jelas, dan soal lain tetap bisa disimpan. (Uji di Tugas 2.)
2. Urutan subtes selalu TWK, TIU, TKP, bukan urutan abjad kode `I`, `K`, `W`. (Uji di Tugas 3.)
3. Soal SKD terverifikasi tidak ikut angka beranda atau tryout SKB. (Cek di Tugas 7.)
4. Sebagian besar topik SKD masih kosong: kartu dan `/latihan/K01` tampil wajar, bukan error. (Cek di Tugas 7.)
5. Selesai latihan SKD, saran "topik terlemah" tidak menunjuk topik SKB. (Tugas 5, cek di Tugas 7.)

---

### Tugas 1: Migrasi dan database

**File:** buat `supabase/migrations/<waktu>_skd_twk_tiu.sql` (`npx supabase migration new skd_twk_tiu`); ubah `supabase/tests/{01_questions,02_access,03_reference_data}.test.sql`, `supabase/seed.sql`, `src/lib/supabase/database.types.ts`.

**Menghasilkan:** tabel `sections(test_type_code, code, name, position, question_count, passing_score, scoring)`, kolom `topics.section_code`, jenis tes `skd`, sumber `S12`, topik `W01`–`W08`, `I01`–`I10`, `K01`–`K06`.

- [ ] **1. Cadangkan data lokal** (`npm run db:start` dulu; di Bash). `belajar/` tidak masuk git.

```bash
docker exec supabase_db_cat_cpns pg_dump -U postgres --data-only \
  -t public.test_types -t public.topics -t public.sources -t public.questions postgres \
  > belajar/cadangan-db-sebelum-tahap-2.sql
```

- [ ] **2. Tulis uji.**

`03_reference_data.test.sql` (hitungan sumber 4 menjadi 5; sesuaikan `plan()`):

```sql
select results_eq(
  $$ select question_count, duration_minutes, correct_score, wrong_score from public.test_types where code = 'skd' $$,
  $$ values (110, 100, 5, 0) $$, 'aturan SKD');
select results_eq(
  $$ select code, question_count, passing_score, scoring from public.sections where test_type_code = 'skd' order by position $$,
  $$ values ('TWK', 30, 65, 'key'), ('TIU', 35, 80, 'key'), ('TKP', 45, 166, 'points') $$, 'subtes SKD');
select is((select sum(question_count) from public.sections where test_type_code = 'skd'),
  (select question_count::bigint from public.test_types where code = 'skd'), 'jumlah soal subtes pas');
select results_eq(
  $$ select section_code, count(*) from public.topics where test_type_code = 'skd' group by section_code order by section_code $$,
  $$ values ('TIU', 10::bigint), ('TKP', 6::bigint), ('TWK', 8::bigint) $$, 'topik per subtes, tanpa yang kosong');
select is((select count(*) from public.sources where code = 'S12'), 1::bigint, 'sumber SKD');
```

`01_questions.test.sql` (`plan(16)` menjadi `plan(18)`):

```sql
select throws_ok($$ insert into public.topics values ('tst', 'X09', 'Topik', 'core', 'TWK') $$,
  '23503', null, 'subtes milik jenis tes lain ditolak');
select throws_ok($$ insert into public.sections values ('tst', 'S1', 'Subtes', 1, 10, 1, 'lain') $$,
  '23514', null, 'cara penilaian tak dikenal ditolak');
```

`02_access.test.sql` (`plan(20)` menjadi `plan(24)`):

```sql
-- di blok anon
select throws_ok('select * from public.sections', '42501', null, 'peserta tidak bisa membaca subtes');
-- di blok akun biasa
select is((select count(*) from public.sections), 0::bigint, 'bukan admin tidak melihat subtes');
-- di blok admin
select is((select count(*) from public.sections where test_type_code = 'skd'), 3::bigint, 'admin melihat subtes');
select throws_ok($$ insert into public.sections values ('tst', 'S1', 'Subtes', 1, 10, 1, 'key') $$,
  '42501', null, 'subtes tidak bisa ditambah lewat API');
```

- [ ] **3. `npm run db:test`.** Harus gagal: `relation "public.sections" does not exist`.
- [ ] **4. Isi migrasi:**

```sql
-- SKD: jenis tes, subtes, topik, dan sumber. Semua perubahan menambah.
insert into public.test_types (code, name, question_count, duration_minutes, correct_score, wrong_score)
values ('skd', 'Seleksi Kompetensi Dasar', 110, 100, 5, 0);

create table public.sections (
  test_type_code text not null references public.test_types (code),
  code text not null,
  name text not null,
  position integer not null check (position > 0),
  question_count integer not null check (question_count > 0),
  passing_score integer not null check (passing_score > 0),
  -- 'points' = nilai per opsi (TKP); soalnya belum bisa diisi.
  scoring text not null default 'key' check (scoring in ('key', 'points')),
  primary key (test_type_code, code),
  unique (test_type_code, position)
);

alter table public.sections enable row level security;
revoke all on public.sections from anon, authenticated;
grant select on public.sections to authenticated;
grant select, insert, update, delete on public.sections to service_role;
create policy "admin reads sections" on public.sections
  for select to authenticated
  using ((select private.is_admin()));

insert into public.sections (test_type_code, code, name, position, question_count, passing_score, scoring) values
  ('skd', 'TWK', 'Wawasan Kebangsaan', 1, 30, 65, 'key'),
  ('skd', 'TIU', 'Intelegensia Umum', 2, 35, 80, 'key'),
  ('skd', 'TKP', 'Karakteristik Pribadi', 3, 45, 166, 'points');

-- Subtes harus milik jenis tes topik itu; topik tanpa subtes (SKB) dibiarkan kosong.
alter table public.topics add column section_code text;
alter table public.topics add constraint topics_section_fkey
  foreign key (test_type_code, section_code) references public.sections (test_type_code, code);

insert into public.topics (test_type_code, section_code, code, name, category) values
  ('skd', 'TWK', 'W01', 'Nasionalisme', 'core'),
  ('skd', 'TWK', 'W02', 'Integritas', 'core'),
  ('skd', 'TWK', 'W03', 'Bela negara', 'core'),
  ('skd', 'TWK', 'W04', 'Pancasila', 'core'),
  ('skd', 'TWK', 'W05', 'UUD 1945', 'core'),
  ('skd', 'TWK', 'W06', 'NKRI', 'core'),
  ('skd', 'TWK', 'W07', 'Bhinneka Tunggal Ika', 'core'),
  ('skd', 'TWK', 'W08', 'Bahasa Indonesia', 'core'),
  ('skd', 'TIU', 'I01', 'Silogisme', 'core'),
  ('skd', 'TIU', 'I02', 'Penalaran induktif', 'core'),
  ('skd', 'TIU', 'I03', 'Analitis', 'core'),
  ('skd', 'TIU', 'I04', 'Berhitung', 'core'),
  ('skd', 'TIU', 'I05', 'Deret angka', 'core'),
  ('skd', 'TIU', 'I06', 'Perbandingan kuantitatif', 'core'),
  ('skd', 'TIU', 'I07', 'Soal cerita', 'core'),
  ('skd', 'TIU', 'I08', 'Serial gambar', 'core'),
  ('skd', 'TIU', 'I09', 'Analogi gambar', 'core'),
  ('skd', 'TIU', 'I10', 'Penalaran matriks', 'core'),
  ('skd', 'TKP', 'K01', 'Pelayanan publik', 'core'),
  ('skd', 'TKP', 'K02', 'Jejaring kerja', 'core'),
  ('skd', 'TKP', 'K03', 'Sosial budaya', 'core'),
  ('skd', 'TKP', 'K04', 'Teknologi informasi dan komunikasi', 'core'),
  ('skd', 'TKP', 'K05', 'Profesionalisme', 'core'),
  ('skd', 'TKP', 'K06', 'Anti radikalisme', 'core');

insert into public.sources (code, name, url) values
  ('S12', 'Kepmenpanrb 674/2026, Nilai Ambang Batas SKD',
   'https://casn.pertanian.go.id/berkas/01a217a8-9b51-7758-9154-2bc118959bc9/2026kepmenpanrb674.pdf');
```

- [ ] **5. `seed.sql`:** tambah dua soal contoh bersumber `S12` sebelum perintah `update` verifikasi, dengan pola teks yang sama: `'[Contoh] Soal 6: contoh TWK, pilih opsi A.'` (`skd`, `W04`, kunci A) dan `'[Contoh] Soal 7: contoh TIU, pilih opsi B.'` (`skd`, `I05`, kunci B), masing-masing 5 opsi seperti aturan SKD.
- [ ] **6. Terapkan di lokal tanpa reset** (data dan akun admin tetap): `npx supabase migration up`, lalu `npm run db:test`. Semua lolos.
- [ ] **7. Cek seed bisa dijalankan**, tanpa menyimpan hasilnya (Bash):

```bash
{ echo 'begin;'; cat supabase/seed.sql; echo 'rollback;'; } | docker exec -i supabase_db_cat_cpns psql -U postgres -v ON_ERROR_STOP=1
```

- [ ] **8. Perbarui tipe** (di Bash, supaya tidak jadi UTF-16): `npx supabase gen types typescript --local > src/lib/supabase/database.types.ts`, lalu `npx tsc --noEmit`.
- [ ] **9. Commit:** `feat(db): tambah jenis tes SKD, subtes, dan topiknya`

### Tugas 2: Impor dan form menerima TWK dan TIU, menolak TKP

**File:** ubah `src/lib/questions/{import.ts,import.test.ts,context.ts}`, `src/app/admin/(panel)/{page.tsx,question-list.tsx}`, `src/app/admin/(panel)/soal/{load-choices.ts,question-form.tsx}`, `src/app/admin/(panel)/impor/page.tsx`.

**Antarmuka:**

- `ImportContext` mendapat `closedTopics: Set<string>` (kode topik yang subtesnya `scoring = 'points'`).
- `context.ts`: `type TopicChoice = { code: string; name: string; test_type_code: string; closed: boolean }` dan `loadTopicChoices(supabase): Promise<TopicChoice[]>`. Satu-satunya pembaca topik di sisi admin; dipakai `loadImportContext`, daftar soal, form, dan halaman impor. Query: `select("code, name, test_type_code, sections(position, scoring)")`, diurutkan `order("sections(position)")`, `order("category")`, `order("code")`.

- [ ] **1. Ubah `import.test.ts`:** `context.topics` ditambah `["K01", "skd"]`, `context` ditambah `closedTopics: new Set(["K01"])`, lalu:

```ts
const tkp = soal({ topic_code: "k01", answer_key: undefined, option_scores: [5, 4, 3, 2] });

test("topik bernilai per opsi ditolak, walau tanpa kunci", () => {
  expect(run([tkp]).rows[0]).toMatchObject({
    question: null,
    reason: "Topik K01 belum bisa diisi: nilai per opsi menyusul",
  });
});

test("soal yang ditolak itu tidak menghalangi soal lain", () => {
  // Soal SKD wajib 5 opsi.
  const twk = soal({ topic_code: "W01", options: ["a", "b", "c", "d", "e"] });
  expect(run([tkp, twk]).rows.map((r) => r.question !== null)).toEqual([false, true]);
});
```

- [ ] **2. `npm test`.** Harus gagal di dua uji baru.
- [ ] **3. `import.ts`:** pemeriksaan topik dipindah **sebelum** pemeriksaan kunci (soal TKP tidak punya kunci), lalu tolak topik di `closedTopics` dengan pesan di atas.
- [ ] **4. `context.ts`** sesuai antarmuka. Form soal: opsi topik `closed` diberi `disabled`. Halaman impor: daftar kode topik yang disalin untuk AI tidak memuat topik `closed`.
- [ ] **5. `npm test`, `npm run lint`, `npx tsc --noEmit`.**
- [ ] **6. Commit:** `feat(admin): terima soal TWK dan TIU, tolak topik bernilai per opsi`

### Tugas 3: Data latihan per subtes

**File:** ubah `src/lib/practice/{types.ts,data.ts}`, `src/lib/topics.ts`, `src/lib/topics.test.ts`.

**Antarmuka (dipakai Tugas 5):**

- `types.ts`: `Topic` mendapat `sectionCode: string | null`; tambah `Section = { code: string; name: string; questionCount: number; passingScore: number; scoring: "key" | "points" }` dan `TestOutline = { questionCount: number; durationMinutes: number; maxScore: number; sections: Section[] }`.
- `data.ts`: `getTestOutline(testType: TestTypeCode): Promise<TestOutline>` (dibungkus `cache`, subtes urut `position`, `maxScore = questionCount × correct_score`). `getHomeData` dan `getPracticeTopic` mengisi `sectionCode`.
- `topics.ts`: `groupBySection(topics: Topic[], sections: Section[]): { section: Section; topics: Topic[] }[]` (urutan mengikuti `sections`, subtes tanpa topik tidak ikut).

- [ ] **1. Tambah uji di `topics.test.ts`** (helper `topic()` mendapat `sectionCode: null`):

```ts
it("groupBySection mengikuti urutan subtes, bukan abjad kode", () => {
  const section = (code: string) => ({ code, name: code, questionCount: 1, passingScore: 1, scoring: "key" as const });
  const item = (code: string, sectionCode: string) => ({ ...topic(code, "core", 0), sectionCode });
  const groups = groupBySection(
    [item("I01", "TIU"), item("K01", "TKP"), item("W01", "TWK")],
    [section("TWK"), section("TIU"), section("TKP")],
  );
  expect(groups.map((g) => g.topics.map((t) => t.code))).toEqual([["W01"], ["I01"], ["K01"]]);
});

it("punya keterangan untuk semua topik SKD", () => {
  const codes = [
    ...Array.from({ length: 8 }, (_, i) => `W0${i + 1}`),
    ...Array.from({ length: 10 }, (_, i) => `I${String(i + 1).padStart(2, "0")}`),
    ...Array.from({ length: 6 }, (_, i) => `K0${i + 1}`),
  ];
  for (const code of codes) expect(getTopicInfo(code, "").description, code).not.toBe("");
});
```

- [ ] **2. `npm test`.** Harus gagal.
- [ ] **3. Isi `getTopicInfo`** dengan tabel ini (ikon dari `lucide-react`):

| Kode | Judul | Keterangan | Ikon |
| --- | --- | --- | --- |
| W01 | Nasionalisme | Cinta tanah air | Flag |
| W02 | Integritas | Jujur dan bertanggung jawab | ShieldCheck |
| W03 | Bela negara | Peran warga menjaga negara | Shield |
| W04 | Pancasila | Sila dan pengamalannya | Landmark |
| W05 | UUD 1945 | Pembukaan, pasal, amendemen | ScrollText |
| W06 | NKRI | Bentuk negara dan wilayah | Map |
| W07 | Bhinneka Tunggal Ika | Keberagaman dan persatuan | Handshake |
| W08 | Bahasa Indonesia | Penggunaan bahasa yang baik | Languages |
| I01 | Silogisme | Kesimpulan dari premis | Split |
| I02 | Penalaran induktif | Pola dari contoh | Lightbulb |
| I03 | Analitis | Urutan, posisi, dan syarat | ChartNetwork |
| I04 | Berhitung | Operasi hitung, pecahan, persen | Calculator |
| I05 | Deret angka | Melanjutkan pola bilangan | TrendingUp |
| I06 | Perbandingan | Membandingkan dua nilai | ArrowDownUp |
| I07 | Soal cerita | Hitungan dalam cerita | MessageSquareText |
| I08 | Serial gambar | Urutan pola gambar | Shapes |
| I09 | Analogi gambar | Pasangan gambar sepadan | Puzzle |
| I10 | Penalaran matriks | Pola dalam kotak | Grid3x3 |
| K01 | Pelayanan publik | Melayani dengan sigap | HandHelping |
| K02 | Jejaring kerja | Kerja sama dan relasi | Network |
| K03 | Sosial budaya | Hidup di masyarakat majemuk | Globe |
| K04 | Teknologi informasi | Teknologi untuk bekerja | Laptop |
| K05 | Profesionalisme | Bekerja sesuai tanggung jawab | BriefcaseBusiness |
| K06 | Anti radikalisme | Menangkal paham kekerasan | ShieldAlert |

- [ ] **4. Kerjakan antarmuka**, lalu `npm test`, `npm run lint`, `npx tsc --noEmit`.
- [ ] **5. Commit:** `feat(latihan): baca subtes SKD dan keterangan topiknya`

### Tugas 4: Mockup `/latihan` (berhenti, minta persetujuan)

- [ ] Frame baru di canvas desain (frame lama tidak ditimpa), laptop saja: dua kelompok, SKD (subjudul TWK, TIU, TKP) dan SKB Pranata Komputer. TKP bertanda "Segera".
- [ ] Tanyakan urutan kelompok. Usulan: SKD di atas, sesuai spec (diujikan lebih dulu). Lanjut hanya setelah disetujui.

### Tugas 5: Halaman

**File:** buat `src/app/latihan/skd-topics.tsx`; hapus `src/app/latihan/skd-panel.tsx`; ubah `src/app/latihan/page.tsx`, `src/app/latihan/[topik]/{page.tsx,count-picker.tsx,practice-session.tsx,practice-summary.tsx,use-last-tryout.ts}`, `src/components/skd-sections.tsx`, `src/app/tryout/{page.tsx,test-cards.tsx}`, `src/lib/config.ts`.

**Antarmuka:**

- `SkdBar({ sections, onDark, className }: { sections: Section[]; onDark?: boolean; className?: string })`.
- `SkdCard({ outline }: { outline: TestOutline })`; `tryout/page.tsx` membacanya bersamaan dengan `getTryoutInfo`.
- `useLastTryout(testType: TestTypeCode, code: string)`; `testType` diteruskan dari `[topik]/page.tsx` lewat `CountPicker` dan `PracticeSession` → `PracticeSummary`.

- [ ] **1. `/latihan`:** `SkdTopics` (di dalam `Suspense`) membaca `getTestOutline("skd")` dan `getHomeData("skd")`, lalu menampilkan `groupBySection` memakai `PracticeGrid`, sesuai mockup. Keping ringkasan menghitung SKD dan SKB.
- [ ] **2. `/latihan/<kode>`:** `TopicSwitcher` hanya menerima topik se-subtes (`sectionCode` sama; SKB sama-sama `null`).
- [ ] **3. Angka SKD dari database:** `SkdCard` dan `SkdBar` memakai `getTestOutline("skd")`; hapus `SKD_OUTLINE`; perbarui komentar `TEST_TYPES` (`ready` berarti tryout siap).
- [ ] **4. `useLastTryout`** memakai jenis tes topik yang dibuka.
- [ ] **5. `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run build`.** `git grep -n SKD_OUTLINE -- src` tidak ada hasil.
- [ ] **6. Commit:** `feat(latihan): tampilkan topik TWK, TIU, dan TKP`

### Tugas 6: Dokumen

**File:** `docs/soal-rules.md`, `docs/sumber.md`, `DESIGN.md`, `AGENTS.md`, `README.md`.

- [ ] **1. `soal-rules.md`:** SKD bisa dilatih (TWK, TIU), tryout belum; tabel topik SKD W, I, K; format soal menyebut `skd` sudah bisa diisi dan kunci satu opsi berlaku untuk TWK dan TIU; angka SKD disimpan di database, bukan `config.ts`.
- [ ] **2. `sumber.md`:** Kepmenpanrb 674/2026 menjadi `S12` dan masuk daftar sumber database; sumber isi materi TWK dan TIU belum ada selain daftar materinya.
- [ ] **3. `DESIGN.md`:** bagian 5 nomor 2 mengikuti mockup yang disetujui; satu baris alasan di bagian 9.
- [ ] **4. `AGENTS.md` dan `README.md`:** latihan TWK dan TIU sudah ada; tryout SKD masih "Segera".
- [ ] **5. Commit:** `docs: catat latihan TWK dan TIU`

### Tugas 7: Verifikasi di browser (lokal)

Memakai Claude in Chrome. Login admin diketik sendiri oleh pemilik proyek.

- [ ] **1. File uji** `belajar/uji-impor-skd.json`:

```json
[
  { "topic_code": "W04", "body": "[Uji] Sila ke berapa berbunyi Persatuan Indonesia?", "options": ["Pertama", "Kedua", "Ketiga", "Keempat", "Kelima"], "answer_key": "C", "source_code": "S12" },
  { "topic_code": "I05", "body": "[Uji] 2, 4, 8, 16, ... Angka berikutnya?", "options": ["18", "24", "32", "48", "64"], "answer_key": "C" },
  { "topic_code": "W04", "body": "[Uji] Soal SKD 4 opsi harus ditolak.", "options": ["a", "b", "c", "d"], "answer_key": "A" },
  { "topic_code": "K01", "body": "[Uji] Soal TKP harus ditolak.", "options": ["a", "b", "c", "d", "e"], "option_scores": [5, 4, 3, 2, 1] }
]
```

- [ ] **2. Impor:** tampil "2 soal siap, 2 dilewati": alasan untuk K01 ("belum bisa diisi") dan untuk soal W04 4 opsi ("Soal SKD harus 5 opsi (A–E)"). Simpan, lalu verifikasi.
- [ ] **3. Form soal:** topik K01–K06 tidak bisa dipilih; urutan TWK, TIU, TKP.
- [ ] **4. `/latihan`** sesuai mockup. Latih W04 sampai hasil: nilai benar 5; saran topik tidak menunjuk topik SKB; "Latih topik lain" hanya topik TWK.
- [ ] **5. `/latihan/K01`** menampilkan "Belum ada soal". `/tryout` kartu SKD: angka sama dengan sebelumnya (110, 100, 550; 65, 80, 166) dan masih "Segera". `/tryout/skd` tetap "segera hadir".
- [ ] **6. SKB tidak berubah:** angka beranda dan tryout SKB sama seperti sebelum impor.
- [ ] **7. Hapus soal uji** (database lokal saja):

```powershell
docker exec supabase_db_cat_cpns psql -U postgres -c "delete from public.questions where body like '[Uji]%'"
```

### Tugas 8: Database cloud (perlu persetujuan)

Tanyakan dulu. Tanpa persetujuan, berhenti di sini.

- [ ] **1.** Baca keadaan cloud: daftar migrasi cocok sampai `20261214012840`, dan `S12` belum dipakai di `sources`.
- [ ] **2.** Terapkan migrasi Tugas 1; versi di riwayat cloud harus sama dengan nama file.
- [ ] **3.** Periksa: 3 subtes, 24 topik SKD, 5 sumber, dan tidak ada peringatan keamanan baru dari advisor.
- [ ] **4.** Baru setelah itu pemilik proyek boleh merge dan deploy.
