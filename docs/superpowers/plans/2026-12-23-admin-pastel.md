# Tampilan Admin Pastel: Rencana Pengerjaan

> **Untuk agen pengerja:** kerjakan tugas berurutan (superpowers:executing-plans). Uji logika ditulis dan dilihat gagal lebih dulu. Langkah memakai kotak `- [ ]`.

**Tujuan:** halaman admin (menu, daftar soal, ubah dan tambah soal, impor, masuk) tampil modern, kalem, berwarna pastel, dan lebih mudah dipakai, sesuai lima frame yang disetujui.

**Arsitektur:** perubahan tampilan di `src/app/admin`, ditambah sedikit logika murni di `src/lib/questions` (cari teks, kelompok topik, hitungan gambar). Data tetap dibaca lewat query Supabase dan Server Action yang sudah ada.

**Stack:** Next.js 16 (`cacheComponents` aktif), Tailwind 4, shadcn/Base UI, Supabase, Vitest.

**Spec:** canvas desain https://claude.ai/artifact/JPt39Y7VHaPTcGbNdj1A28, baris "Admin versi 1" (frame bank soal, impor, ubah soal, masuk, konfirmasi). Disetujui 2026-12-23. Angka dan soal di mockup hanya contoh.

**Dasar:** `main`, commit `50784aa`. Titik awal: 233 uji Vitest lolos, lint bersih, build berhasil.

## Keputusan yang perlu diperiksa sebelum mulai

1. **Tanpa migrasi database.** Tidak ada perubahan skema, RLS, atau bucket.
2. **Admin memakai palet pastel V4 lebih dulu**, halaman peserta tidak berubah.
3. **Kunci jawaban dipilih dengan mengklik huruf opsi** (radio), menggantikan daftar pilihan "Kunci jawaban". Nama isian tetap `answer_key`.
4. **Kotak konfirmasi bawaan browser diganti dialog**, dan setelah verifikasi massal muncul pesan berhasil.
5. **Bagian "Lihat format" di halaman impor tetap ada** (di kartu "Minta AI membuatkan soal"), walau di mockup hanya tombol Salin dan Contoh.
6. **Commit per tugas di branch `feat/admin-pastel`**, tanpa push. Menyetujui rencana ini berarti menyetujui commit tersebut. Merge dan push ke `main` (yang memicu deploy) ditanyakan lagi di akhir.

## Batasan global

- Commit tanpa atribusi AI (author hanya pemilik proyek). `git add` hanya file yang diubah. `.env.example` yang belum dilacak jangan ikut.
- Setiap halaman admin dan Server Action yang menyentuh data memanggil `requireAdmin()` lebih dulu.
- TypeScript ketat, tanpa `any`. Tanpa dependensi baru.
- Baca panduan terkait di `node_modules/next/dist/docs/app/` sebelum menulis kode Next.js, terutama `guides/preserving-ui-state.md`, `guides/forms.md`, dan `api-reference/components/form.md`.
- Teks tampilan bahasa Indonesia; teks kontras minimal 4,5 : 1 (teks sekunder di admin memakai `text-slate-600`, bukan `text-muted-foreground`).
- Area sentuh minimal 44 px di HP; di laptop minimal 32 px.
- Warna (tint / tinta): biru `#E6EEFD`/`#1E3A8A`, lavender `#EDE9FB`/`#4C3D9A`, persik `#FDEBDD`/`#9A4A14`, mint `#DFF3E8`/`#1F6B45`, mentega `#FBF1CF`/`#7A5A0A`, langit `#E0F2FE`/`#075985`, merah muda `#FDECEB`/`#9F2F29`. Latar halaman `#F6F7FB`, garis `#E7EAF3`.
- Warna kelompok: TWK biru, TIU lavender, TKP persik, SKB langit. Draf mentega, terverifikasi mint (selalu dengan kata, bukan warna saja).
- Uji di browser hanya terhadap Supabase **lokal**. Sebelum menyimpan, memverifikasi, atau menghapus apa pun, pastikan daftar berisi soal "[Contoh]" dari `seed.sql`; bila tidak, berhenti. `.env.local` tidak dibuka.

## Perhatian saat review

1. Menekan Enter di form soal menyimpan sebagai draf, tidak memverifikasi; saat gambar masih diunggah Enter tidak mengirim apa pun. (Tugas 5.)
2. Soal figural (opsi tanpa teks) tampil dengan gambarnya di daftar dan di form, dan di pratinjau impor jumlah gambarnya terhitung. (Tugas 3, 5, dan 6.)
3. Cari teks berisi `%`, `_`, `*`, atau sangat panjang tidak membuat error, dan filternya masih ada setelah membuka lalu menyimpan satu soal. (Uji di Tugas 2.)
4. "Batal" di dialog tidak mengubah apa pun; setelah aksi selesai dialog tertutup; klik dua kali tidak menjalankan aksi dua kali. (Tugas 4.)
5. Menjatuhkan file yang salah ke kotak impor memberi pesan dan tidak menghapus isian yang sudah ada. (Tugas 6.)

---

### Tugas 1: Warna, tombol, dan kerangka admin

**File:** ubah `src/app/globals.css`, `src/components/card.ts`, `src/components/ui/button.tsx`, `src/app/admin/(panel)/{layout.tsx,admin-nav.tsx,loading.tsx}`, `src/app/admin/sign-out-button.tsx`; buat `src/app/admin/(panel)/bits.tsx` dan `src/lib/questions/admin-list.ts` (baru berisi tipe `Tone`).

**Menghasilkan:**
- Token Tailwind: `page`, `line`, `tint-{blue,lavender,peach,mint,butter,sky,rose}`, `ink-{…sama}`.
- `adminCard: string` di `components/card.ts` (radius 22, garis `line`, bayangan `0 18px 36px -28px rgb(37 99 235 / 0.3)`).
- Varian tombol baru `tonal` (tint biru) dan `danger-soft` (merah muda). Varian lama tidak diubah.
- `bits.tsx`: `TopicTile({ code, tone }: { code: string; tone: Tone })` dan `StatusChip({ verified }: { verified: boolean })`; `Tone = "twk" | "tiu" | "tkp" | "skb"` di `lib/questions/admin-list.ts`.

- [ ] **1.** `git checkout -b feat/admin-pastel`.
- [ ] **2.** Tambahkan token, `adminCard`, dan dua varian tombol.
- [ ] **3.** Kerangka: menu samping putih selebar 236 px berisi logo, keping "Ruang admin", "Bank soal" (dengan jumlah draf bila lebih dari 0), "Impor soal", lalu di bawah "Lihat situs" (ke `/`) dan "Keluar", semuanya berikon. Isi halaman berlatar `page` dengan dua cahaya pudar (biru kanan atas, persik kiri atas). Jumlah draf dibaca di `AdminGate` setelah `requireAdmin()` (`count: "exact", head: true`). Di HP menu tetap di atas.
- [ ] **4.** `npm run lint && npm run build`. Harapan: tanpa error.
- [ ] **5.** Commit: `feat(admin): kerangka dan warna pastel`.

### Tugas 2: Logika daftar soal

**File:** ubah `src/lib/questions/{list.ts,list.test.ts,context.ts}`; ubah `admin-list.ts`; buat `admin-list.test.ts`. Uji kelompok topik dan hitungan gambar masuk `admin-list.test.ts`, sisanya `list.test.ts`.

**Menghasilkan:**
- `ListFilter = { topic: string; status: "" | "draft" | "verified"; q: string }`; `listFilter` menerima `q` (dipangkas, paling banyak 100 karakter); `listHref` membawanya.
- `searchPattern(q: string): string` di `list.ts`, pola untuk `.ilike("body", …)`. `*` diganti `_` karena PostgREST menganggap `*` sama dengan `%`.
- `topicGroup(topic: { test_type_code: string; section_code: string | null }): { tone: Tone; label: string }` dan `imageCount(imageUrl: string | null, options: readonly OptionInput[]): number` di `admin-list.ts`.
- `TopicChoice` bertambah `section_code: string | null`.
- `loadFilledTopics(supabase): Promise<number>` di `context.ts`: jumlah topik yang punya soal terverifikasi, dibaca bertahap per 1000 seperti `loadImportContext`.

- [ ] **1. Tulis uji** (uji filter lama ditambah `q: ""`):

```ts
test("cari teks ikut dibawa dan dibatasi", () => {
  expect(listFilter({ q: "  deret  " }).q).toBe("deret");
  expect(listFilter({ q: ["a"] }).q).toBe("");
  expect(listFilter({ q: "x".repeat(300) }).q).toHaveLength(100);
  expect(listHref({ topic: "", status: "draft", q: "a b" })).toBe("/admin?status=draft&q=a+b");
});

test("karakter khusus dicari apa adanya", () => {
  expect(searchPattern("50%")).toBe("%50\\%%");
  expect(searchPattern("a_b")).toBe("%a\\_b%");
  expect(searchPattern("c\\d")).toBe("%c\\\\d%");
  expect(searchPattern("2*3")).toBe("%2_3%");
});

test("kelompok topik menentukan warna dan label", () => {
  expect(topicGroup({ test_type_code: "skd", section_code: "TIU" })).toEqual({ tone: "tiu", label: "TIU" });
  expect(topicGroup({ test_type_code: "skb", section_code: null })).toEqual({ tone: "skb", label: "SKB" });
});

test("gambar soal dan opsi dihitung", () => {
  expect(imageCount(null, [{ text: "a" }])).toBe(0);
  expect(imageCount("u", [{ text: "", image_url: "a" }, { text: "b" }])).toBe(2);
});
```

- [ ] **2.** `npm test -- list` . Harapan: gagal karena fungsinya belum ada.
- [ ] **3.** Tulis fungsinya.
- [ ] **4.** `npm test`. Harapan: semua lolos.
- [ ] **5.** Commit: `feat(admin): cari teks dan hitungan untuk daftar soal`.

### Tugas 3: Halaman bank soal

**File:** ubah `src/app/admin/(panel)/{page.tsx,question-list.tsx}`, `src/components/quiz/zoomable-image.tsx`.

**Memakai:** semua dari Tugas 1 dan 2, `getTopicInfo(code, name).title`, `ExplanationText` (`compact`), `ZoomableImage`.

**Menghasilkan:** `ListedQuestion` bertambah `imageUrl: string | null`, `options: OptionInput[]`, `topicTitle: string`, `tone: Tone`, `groupLabel: string`, `images: number`. `ZoomableImage` menerima `loading?: "lazy"`.

- [ ] **1. Data** (`page.tsx`): query daftar ikut mengambil `image_url`, dan disaring `q` dengan `searchPattern`. Hitungan tab (semua, draf) mengikuti filter topik dan cari; hitungan kartu ringkasan (tersimpan, terverifikasi, draf) untuk seluruh bank; ditambah `loadFilledTopics`. Batas 200 soal tetap.
- [ ] **2. Atas halaman:** judul "Bank soal" dengan tombol "Impor soal" (`outline`) dan "Tambah soal" (`tonal`); empat kartu ringkasan (biru, mint, mentega, lavender "dari N topik terisi", N = semua topik); pesan `saved` dan `imported` bergaya mint.
- [ ] **3. Filter:** tab Semua, Draf, Terverifikasi berupa tautan `listHref({ ...filter, status })` dengan `aria-current`; `Form` berisi pilihan topik, isian "Cari teks soal" (`name="q"`, dikirim dengan Enter), dan `status` tersembunyi. `key` Form memuat ketiga filter.
- [ ] **4. Spanduk draf** (bila ada draf tampil): "N draf ada di daftar ini. Buka tiap soal untuk memeriksanya, lalu verifikasi sekaligus." beserta tombol "Verifikasi N yang tampil". Keterangan draf yang belum tampil tetap ada.
- [ ] **5. Kartu soal** (tetap `<details>`): tertutup berisi kotak kode, judul topik, "N gambar", teks satu baris, keping status. Terbuka: kepala berwarna kelompok, teks penuh, gambar soal (`ZoomableImage`, `lazy`), opsi (grid 2 kolom di HP dan 5 di laptop bila ada opsi bergambar, selain itu baris), kunci bertanda mint "✓ Kunci", pembahasan (`ExplanationText`), sumber, lalu "Verifikasi soal ini" (utama, hanya draf), "Ubah", dan "Hapus" (`danger-soft`, di kanan). Semua `<img>` memakai `loading="lazy"`.
- [ ] **6.** Daftar kosong: bila ada filter, "Tidak ada soal yang cocok." dengan tautan "Hapus filter"; bila bank kosong, ajakan impor seperti sekarang.
- [ ] **7. Cek di browser** (`preview_start` "web", masuk sebagai admin lokal): tambah satu soal bergambar lewat form, buka kartunya, coba tab, topik, dan cari (`%`, `_`). Harapan: gambar tampil, hitungan cocok, tidak ada error di console dan log server.
- [ ] **8.** `npm test && npm run lint`, lalu commit: `feat(admin): bank soal pastel dengan gambar dan cari teks`.

### Tugas 4: Dialog konfirmasi dan pesan berhasil

**File:** buat `src/app/admin/(panel)/confirm-button.tsx`; ubah `question-actions.ts`, `question-list.tsx`, `page.tsx`.

**Menghasilkan:**
- `ConfirmButton({ trigger, triggerVariant, title, description, confirmLabel, confirmVariant, action }: { trigger: ReactNode; triggerVariant: "outline" | "danger-soft"; title: string; description: string; confirmLabel: string; confirmVariant: "default" | "danger-soft"; action: () => Promise<void> })`: `Dialog` terkendali berisi `<form action={action}>`, tombol kirim memakai `useFormStatus`, dan `open` dikembalikan ke `false` di cleanup `useLayoutEffect` (lihat panduan Next.js tentang dialog).
- `verifyListed(back: ListFilter, ids: string[])`: jumlah yang benar-benar berubah diambil dari `.select("id")`, lalu `redirect(listHref(listFilter(back), "/admin", { verified: String(count) }))`. Pemeriksaan id dan cicilan 100 tetap.

- [ ] **1.** Tulis `ConfirmButton`; pakai untuk verifikasi massal (`key={ids.join(",")}` supaya tertutup setelah berhasil) dan hapus. Hapus `confirmFirst` dan `window.confirm`.
- [ ] **2.** Teks: "Verifikasi N soal?" / "N draf yang tampil akan langsung terlihat oleh peserta." / "Verifikasi N soal"; "Hapus soal ini?" / "Soal {kode} {judul} akan dihapus dan tidak bisa dikembalikan." / "Hapus soal".
- [ ] **3.** Halaman membaca `verified` dan menampilkan "N soal terverifikasi. Peserta sudah bisa melihatnya." (mint, `role="status"`).
- [ ] **4. Cek di browser:** Batal tidak mengubah apa pun; verifikasi massal dan hapus satu soal contoh berjalan; dialog tertutup; fokus kembali wajar dengan keyboard (Tab, Esc).
- [ ] **5.** `npm test && npm run lint`, lalu commit: `feat(admin): dialog konfirmasi menggantikan kotak bawaan`.

### Tugas 5: Form ubah dan tambah soal

**File:** ubah `src/app/admin/(panel)/soal/{question-form.tsx,image-field.tsx,[id]/page.tsx,baru/page.tsx}`.

**Memakai:** `adminCard`, `TopicTile`, `StatusChip`, `topicGroup`. Props `QuestionForm` dan `questionFromForm` tidak berubah.

- [ ] **1. Kepala halaman:** tautan "Bank soal" (`listHref(filter)`), lalu judul; pada ubah soal disertai kotak kode topik dan keping status.
- [ ] **2. Susunan:** kiri tiga kartu (Pertanyaan, Pilihan jawaban, Pembahasan), kanan lengket 300 px berisi kartu Topik, Sumber, Rincian; catatan mentega bila terverifikasi; kartu tombol. Di HP satu kolom.
- [ ] **3. Opsi:** tiap baris diawali radio `name="answer_key"` (`required`, `defaultChecked`) yang tampil sebagai bulatan huruf; baris terpilih mint dan bertanda "Kunci" lewat CSS (`has-checked:`), tanpa state React. Gambar opsi memakai tombol ikon berlabel `aria-label`; bila sudah ada gambar tampil kecil dengan "Ganti" dan "Hapus".
- [ ] **4. Tombol:** tampil berurutan "Simpan dan verifikasi" (utama), "Simpan" (`tonal`), "Batal". Sebagai tombol pertama di DOM, tambahkan tombol kirim tersembunyi (`sr-only`, `tabIndex={-1}`, `aria-hidden`, tanpa `name`, `disabled={saving}`), supaya Enter tetap berarti "Simpan".
- [ ] **5. Cek di browser:** (a) Enter di isian opsi menyimpan sebagai draf; (b) "Simpan dan verifikasi" memverifikasi; (c) pesan error dari server tampil dan isian tidak hilang; (d) setelah tersimpan, "Tambah soal" kosong lagi termasuk kuncinya; (e) kunci bisa dipilih dengan tombol panah.
- [ ] **6.** `npm test && npm run lint`, lalu commit: `feat(admin): form soal dengan kunci di huruf opsi`.

### Tugas 6: Halaman impor

**File:** buat `src/app/admin/(panel)/impor/file-drop.tsx`; ubah `impor/{page.tsx,import-form.tsx,copy-button.tsx}`.

**Menghasilkan:** `FileDrop({ id, label, hint, accept, multiple, disabled, tone, onFiles }: { …; tone: "blue" | "lavender"; onFiles: (files: File[]) => void })`: seluruh kotak adalah `label` untuk `input` `sr-only` (cincin fokus lewat `peer-focus-visible`), menerima tarik lepas. `ImportForm` menerima `topicNames: Record<string, string>`. `CopyButton` berlabel "Salin".

- [ ] **1.** Kolom kiri: kartu "1 File soal" (`FileDrop`, nama dan ukuran file setelah dipilih, `<details>` "Atau tempel isi JSON" berisi textarea dan tombol "Periksa"), kartu "2 Gambar soal" (`FileDrop`, jumlah terpilih, 7 gambar kecil pertama dan "+N"), kartu persik "Minta AI membuatkan soal" (Salin, Contoh, dan `<details>` "Lihat format" berisi penjelasan dan contoh yang ada sekarang).
- [ ] **2.** Gambar kecil: komponen `Thumb({ file })` yang membuat object URL di ref callback (dibungkus `useCallback`) dan melepasnya di fungsi cleanup.
- [ ] **3.** File yang dijatuhkan diperiksa: file soal harus berakhiran `.json` ("Pilih file .json."); gambar tetap lewat `checkImageFile`. Ditolak berarti isian lama tidak diubah.
- [ ] **4.** Kolom kanan "3 Periksa dan simpan": kotak "soal siap" (mint) dan "dilewati" (persik), tombol "Simpan N soal sebagai draf" (utama), kalimat "Peserta belum melihat draf sampai kamu verifikasi.", keterangan gambar yang ada sekarang, lalu baris soal: yang dilewati di atas (persik, dengan alasan), sisanya berikut kode dan nama topik serta jumlah gambar. Nomor mengikuti urutan di file.
- [ ] **5. Cek di browser:** impor file contoh berteks; impor satu soal figural (banyak file sekaligus lewat Chrome, karena browser pane hanya mengunggah satu); jatuhkan file `.txt`; ulangi file yang sama. Harapan: tersimpan sekali, ulangan "Soal ini sudah ada".
- [ ] **6.** `npm test && npm run lint`, lalu commit: `feat(admin): impor tiga langkah dengan tarik lepas`.

### Tugas 7: Halaman masuk

**File:** ubah `src/app/admin/login/{page.tsx,login-form.tsx}`.

- [ ] **1.** Kartu 420 px di latar `page` dengan cahaya biru dan persik: logo, "Masuk admin", "Khusus pengelola bank soal. Peserta tidak perlu akun.", isian, pesan error berikon (merah muda, `role="alert"`), tombol "Masuk", tautan "Kembali ke beranda".
- [ ] **2.** Tombol lihat password: `type="button"`, `aria-label` "Tampilkan password" atau "Sembunyikan password", `aria-pressed`.
- [ ] **3. Cek di browser:** password salah menampilkan pesan dan email tetap ada; password benar masuk; tombol lihat tidak mengirim form.
- [ ] **4.** `npm run lint`, lalu commit: `feat(admin): halaman masuk pastel`.

### Tugas 8: Aturan desain dan pemeriksaan akhir

**File:** ubah `DESIGN.md`.

- [ ] **1.** Catat palet pastel admin (bagian 3), komponen admin (bagian 4 dan 5 butir 8, acuan canvas "Admin versi 1"), dan satu baris di bagian 9: pemilik proyek menyetujui desain admin 2026-12-23 supaya lebih nyaman dan gambar soal bisa diperiksa dari daftar.
- [ ] **2.** `npm test && npm run lint && npm run build`. Harapan: semua lolos.
- [ ] **3.** Bandingkan tiap halaman dengan framenya di lebar laptop; periksa sekali di lebar HP (menu, daftar, form). Perbaiki selisih yang nyata.
- [ ] **4.** Commit: `docs(design): tampilan admin pastel`, lalu tanyakan soal merge dan push ke `main`.

## Di luar rencana ini

- Halaman `/admin/bukan-admin`, halaman peserta, dan palet V4 untuk peserta.
- Halaman berikutnya untuk daftar di atas 200 soal.
- Memilih gambar impor secara bertahap (pilihan baru tetap menggantikan yang lama).

## Rollback

Tidak ada perubahan database, jadi cukup `git revert` commit di branch ini (atau tidak di-merge).
