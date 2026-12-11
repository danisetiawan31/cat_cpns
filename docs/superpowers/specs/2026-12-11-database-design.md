# Rancangan: Database (tahap 1)

Status: **disetujui** (2026-12-11).

## 1. Tujuan

Fondasi data web latihan CAT: tempat menyimpan soal beserta aturan tesnya, sebelum halaman admin, mode Latihan, dan mode Tryout dibangun. Web terbuka untuk siapa saja yang membutuhkan; hanya admin yang bisa mengubah data.

Urutan pengerjaan: **database** → halaman admin → Latihan → Tryout → publish.

## 2. Cakupan

**Termasuk:** Supabase lokal (Docker), tabel, aturan akses, data acuan, soal contoh, uji database.

**Tidak termasuk:** tampilan, halaman login, koneksi dari Next.js, unggah gambar (Storage), project Supabase cloud, SKD.

**Dianggap gagal bila:**

- kunci jawaban bisa dibaca langsung dari browser peserta;
- soal draf bisa muncul untuk peserta;
- menambah jenis tes baru dengan pola pilihan ganda harus mengubah struktur tabel.

## 3. Batasan

Mengikuti `AGENTS.md` dan `docs/soal-rules.md`: skema lewat file migrasi, tidak ada data peserta di database, aturan tes disimpan sebagai konfigurasi, rahasia hanya di variabel lingkungan.

## 4. Pendekatan

| Pendekatan | Untung rugi | Keputusan |
| --- | --- | --- |
| Supabase lokal lewat Docker, cloud menyusul | Aman untuk coba-coba dan reset; Docker harus menyala | **Dipilih** |
| Langsung project cloud | Cepat dimulai; percobaan mengenai database asli, memakai slot gratis terakhir | Tidak |

## 5. Tabel

Penamaan: nama tabel, kolom, dan nilai status memakai bahasa Inggris, `snake_case`, nama tabel jamak. Ini konvensi umum Postgres dan konsisten dengan kode. Isi data (soal, nama topik) dan tampilan web tetap bahasa Indonesia.

| Tabel | Isi | Kolom |
| --- | --- | --- |
| `test_types` | jenis tes dan aturannya | `code`, `name`, `question_count`, `duration_minutes`, `correct_score`, `wrong_score` (juga untuk jawaban kosong) |
| `topics` | daftar topik | `test_type_code`, `code` (T01, P01, ...), `name`, `category` (`core` atau `supplementary`) |
| `sources` | sumber materi | `code` (S1, S2, ...), `name`, `url` |
| `questions` | bank soal | `id`, `test_type_code`, `topic_code`, `difficulty`, `body`, `image_url`, `options`, `answer_key`, `explanation`, `source_code`, `source_detail` (mis. pasal, boleh kosong), `status`, `created_at`, `updated_at` |
| `admins` | akun yang boleh mengelola soal | `user_id` (merujuk ke Supabase Auth), `created_at` |

`options` adalah daftar JSON di baris soal (tiap opsi: `text` dan `image_url` opsional), karena selalu dibaca bersama soalnya dan cocok untuk impor JSON.

## 6. Aturan yang dijaga database

- Opsi berjumlah 4 atau 5.
- Kunci tepat satu dan menunjuk opsi yang ada.
- Topik harus milik jenis tes soal itu.
- `difficulty` hanya `easy`, `medium`, atau `hard` (mudah, sedang, sulit).
- Teks, pembahasan, dan sumber wajib diisi.
- `status` hanya `draft` (draf) atau `verified` (terverifikasi). Soal baru berstatus `draft`.
- Soal `verified` yang isinya diedit otomatis kembali menjadi `draft`. Mengubah status saja tidak memicu ini.

## 7. Akses

Row Level Security aktif di semua tabel.

| Siapa | Boleh |
| --- | --- |
| Peserta (siapa saja, tanpa akun) | Memakai web: latihan, tryout, dan pembahasan. Tidak bisa mengubah apa pun. Tidak ada akses langsung ke database; server Next.js yang membaca, lalu hanya mengirim soal terverifikasi tanpa kunci. |
| Admin (login dan terdaftar di `admins`) | CRUD soal, topik, dan sumber; memverifikasi soal; membaca aturan tes (`test_types`, diubah lewat migrasi). |
| Akun lain | Tidak ada. Pendaftaran akun dimatikan. |

Akun admin pertama dibuat pada tahap halaman admin.

## 8. Data awal

- **Lewat migrasi** (ikut ke cloud): jenis tes SKB (100 soal, 90 menit, benar 5, salah 0), topik T01–T12 dan P01–P08, sumber S1–S11.
- **Lewat seed** (hanya lokal): 5 soal contoh untuk pengujian.

Daftar topik masih sementara; perubahan dilakukan dengan migrasi baru.

## 9. Selesai bila

- `npx supabase db reset` membangun database dari nol tanpa error.
- Uji otomatis (`npx supabase test db`) lulus: peserta tidak bisa membaca soal, soal yang tidak valid ditolak, dan edit pada soal terverifikasi mengembalikannya ke draf.
- `AGENTS.md` mencatat folder `supabase/`, perintah baru, pustaka uji yang dipakai, dan konvensi penamaan database.

## 10. Diserahkan ke pembuat

Tipe data, index, dan susunan file migrasi serta uji.
