# Rancangan: gambar di soal

Status: **usulan, belum disetujui, belum ada kode yang diubah.**

## Tujuan

Soal bisa memuat gambar: satu gambar di pertanyaan (diagram, grafik, tabel) dan satu gambar di tiap opsi.
Alasan utama: soal figural TIU (I08 serial gambar, I09 analogi gambar, I10 penalaran matriks) belum bisa diisi,
padahal di CAT BKN asli jumlahnya sekitar sepertiga TIU. Latihan harus mirroring CPNS.

Bukan tujuan: video (CAT BKN tidak memakainya); pustaka atau galeri gambar; hapus otomatis gambar yatim;
alt text per gambar (tetap "Gambar soal N" dan "Gambar opsi A").

## Keadaan sekarang

| Bagian | Keadaan |
| --- | --- |
| Tampilan peserta | Siap. Gambar soal (bisa di-zoom) dan gambar opsi sudah dirender di latihan, tryout, dan pembahasan. |
| Kolom `questions.image_url` | Ada. |
| Gambar per opsi | Dibaca dari `options[].image_url` oleh `src/lib/practice/select.ts`. Belum dijamin skema. |
| Aturan database `private.is_valid_options` | **Menolak opsi tanpa teks.** Opsi hanya-gambar tidak bisa disimpan. |
| Bucket Storage | Belum ada. |
| Validator `src/lib/questions/import.ts` | Tidak mengenal gambar. |
| Form admin dan halaman impor | Tidak ada cara memasukkan gambar. |

## Pendekatan yang dipertimbangkan

1. **Unggah lewat Server Action.** Paling sederhana, tapi Server Action menolak kiriman di atas 1 MB
   dan Vercel membatasi badan permintaan 4,5 MB. Ditolak.
2. **Browser mengunggah langsung dengan sesi admin** dan kebijakan Storage untuk admin. Perlu klien Supabase di browser
   dan kebijakan `storage.objects`. Lebih banyak bagian yang bisa salah. Ditolak.
3. **URL unggah bertanda tangan (dipilih).** Server Action memeriksa `requireAdmin()`, format, dan ukuran, lalu membuat URL unggah
   sekali pakai dengan service client. Browser mengunggah langsung ke Storage. Tidak ada kebijakan tulis untuk `anon` atau
   `authenticated`, jadi hanya server yang bisa menulis.

## Rancangan

**Bucket `question-images`** dibuat lewat migrasi SQL (`insert into storage.buckets ... on conflict do nothing`),
sehingga lokal dan cloud sama.
- Publik untuk dibaca: peserta tanpa akun, dan gambar bukan rahasia (kunci jawaban tidak ada di gambar).
- Batas 2 MB per berkas. Jenis berkas: PNG, JPEG, WebP, SVG.
- Nama berkas acak (UUID), jadi gambar soal draf tidak bisa ditebak.

**Database** (migrasi baru): `is_valid_options` menerima opsi yang punya teks **atau** `image_url` (string tak kosong).
`body` tetap wajib. pgTAP menguji opsi hanya-gambar diterima dan opsi kosong total ditolak.

**Validator (`import.ts`)**: `QuestionInput` mendapat `image_url` dan `options[].image_url`. Opsi boleh tanpa teks bila punya gambar.
Alamat gambar hanya diterima bila berawalan alamat bucket proyek ini.

**Unggah (admin)**: Server Action `createImageUpload(fileName, size, type)` mengembalikan alamat unggah dan alamat publik.
Peserta tidak pernah melihat tahap ini.

**Form admin**: di bawah Pertanyaan ada "Gambar soal"; di tiap opsi ada tombol "Gambar" dengan pratinjau kecil dan tombol hapus.
Teks opsi boleh kosong bila ada gambar.

**Impor**: JSON mendapat kolom `image` (nama berkas) di soal dan di opsi. Halaman impor menerima JSON **dan** beberapa gambar sekaligus.
Pratinjau mencocokkan nama berkas; soal yang gambarnya tidak ada dilewati dengan alasan jelas. Gambar baru diunggah saat "Simpan",
bukan saat pratinjau. JSON tetap kecil, karena gambar tidak ikut di dalamnya (batas sekitar 900 KB).
Contoh:

```json
{ "topic_code": "I08", "body": "Gambar manakah yang melanjutkan pola?", "image": "i08-01.svg",
  "options": [{ "image": "i08-01-a.svg" }, { "image": "i08-01-b.svg" }, { "image": "i08-01-c.svg" },
              { "image": "i08-01-d.svg" }, { "image": "i08-01-e.svg" }], "answer_key": "C" }
```

**Membuat gambarnya.** Soal figural sederhana (pola bentuk, rotasi, matriks 3×3) bisa dibuat sebagai SVG lewat skrip, dan kuncinya
dihitung dari aturan polanya, jadi tidak salah ketik. SVG aman dipakai di `<img>` (skrip di dalamnya tidak dijalankan).
Foto atau diagram yang rumit tetap perlu berkas dari pemilik proyek.

## Tahap pengerjaan

1. Migrasi bucket dan `is_valid_options` + uji pgTAP. Hanya di database lokal.
2. Validator dan tipe gambar + uji Vitest.
3. Server Action unggah + gambar di form admin.
4. Impor dengan gambar + pembaruan `docs/format-impor-soal.md` dan `docs/soal-rules.md`.
5. Isi I08–I10 (skrip SVG), uji di browser pane, `npm run lint`, `npm test`, `npm run db:test`, `npm run build`.
6. Cloud: jalankan migrasi bucket **sebelum** kode baru di-deploy. Hanya setelah ada izin eksplisit.

## Hal yang perlu dijaga (Review Focus)

- Berkas terlalu besar atau bukan gambar: ditolak server dengan pesan jelas, bukan gagal diam-diam.
- Nama berkas di JSON tidak ada di gambar yang dipilih: soal dilewati, yang lain tetap masuk.
- Unggah berhasil tapi simpan soal gagal: gambar menjadi yatim di bucket (diterima, ukurannya kecil).
- Opsi hanya-gambar di layar HP: lima gambar harus tetap terbaca dan bisa dipilih.
- Soal lama (tanpa gambar) tidak berubah perilakunya.
