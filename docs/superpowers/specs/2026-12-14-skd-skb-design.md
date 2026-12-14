# Rancangan: SKD dan SKB

Tanggal: 2026-12-14. Status: **disetujui pemilik proyek**.

## 1. Tujuan

Aplikasi menjadi latihan CPNS umum: SKD dan SKB. SKB diisi Pranata Komputer lebih dulu; jabatan lain bisa menyusul. SKD didahulukan karena diujikan 2–21 Februari 2027, sebelum SKB (30 Maret – 6 April 2027).

**Bukan tujuan:** mengisi bank soal, menambah jabatan SKB lain, akun peserta, upload gambar (lihat bagian 8).

## 2. Aturan tes

Dicocokkan dengan teks Kepmenpanrb 674/2026 (bagian F dan G serta lampiran nilai ambang batas).

| | SKD | SKB |
| --- | --- | --- |
| Waktu | 100 menit | 90 menit |
| Jumlah soal | 110: TWK 30, TIU 35, TKP 45 | 100, atau 80 bila materinya dominan hitungan |
| Penilaian | TWK dan TIU: benar 5, salah atau kosong 0. TKP: 1–5 per opsi, kosong 0 | benar 5, salah atau kosong 0 |
| Nilai maksimal | 550 (150, 175, 225) | 500 |
| Ambang batas (kebutuhan umum) | TWK 65, TIU 80, TKP 166 | tidak ada |

100 soal untuk Pranata Komputer adalah perkiraan; dokumen tidak menyebut jabatan mana yang masuk 80 soal.

## 3. Pendekatan

| Pendekatan | Untung rugi | Keputusan |
| --- | --- | --- |
| Jenis tes sebagai data; topik menentukan jenis tesnya; subtes disimpan di tabel baru | Halaman yang ada dipakai ulang; perubahan database hanya menambah | **Dipilih** |
| Halaman terpisah `/skd/…` dan `/skb/…` | Alamat lebih jelas; halaman jadi ganda dan alamat lama berubah | Tidak |
| TWK, TIU, TKP sebagai tiga jenis tes sendiri | Tanpa tabel baru; tryout SKD harus menggabungkan tiga jenis tes, dan waktu serta ambang batas tidak punya tempat | Tidak |

## 4. Halaman

| Alamat | Isi |
| --- | --- |
| `/` | label "SKD · SKB Pranata Komputer"; tombol tryout menuju `/tryout` |
| `/latihan` | dua kelompok: SKD (TWK, TIU, TKP) dan SKB Pranata Komputer |
| `/latihan/<kode topik>` | tetap; jenis tes diketahui dari topiknya |
| `/tryout` | pilih SKD atau SKB |
| `/tryout/skd`, `/tryout/skb` | pembuka, mengerjakan, hasil, pembahasan |
| `/admin` | pilihan topik dikelompokkan per jenis tes; tidak ada pemilih jenis tes terpisah |

Tampilan pemilih SKD/SKB dan beranda dibuat mockup-nya lebih dulu di frame baru.

## 5. Data

Semua perubahan bersifat menambah, kecuali penghapusan topik dan sumber SPBE.

| Perubahan | Tahap |
| --- | --- |
| `topics.code` unik di semua jenis tes, supaya `/latihan/<kode>` tidak bisa rancu | 1 |
| Topik P01–P06 jadi topik inti; T01–T12, P07, P08 dan sumber S2–S5, S8–S10 dihapus | 1 |
| Baris `skd` di `test_types` (100 menit, 110 soal, benar 5) | 2 |
| Tabel `sections` (subtes): jenis tes, kode, nama, urutan, jumlah soal, ambang batas. Dengan RLS dan `grant` | 2 |
| `topics.section_code`, boleh kosong (SKB tidak punya subtes) | 2 |
| `sections.scoring`: `key` (satu kunci) atau `points` (nilai per opsi) | 3 |
| `questions.option_scores`: daftar angka 1–5 sepanjang jumlah opsi, hanya untuk soal TKP | 3 |

Untuk soal TKP, `answer_key` diisi otomatis dengan opsi bernilai tertinggi, supaya aturan database yang ada tetap berlaku.

### Topik SKD

| Subtes | Kode | Topik |
| --- | --- | --- |
| TWK | W01–W08 | Nasionalisme, Integritas, Bela negara, Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika, Bahasa Indonesia |
| TIU | I01–I10 | Silogisme, Penalaran induktif, Analitis, Berhitung, Deret angka, Perbandingan kuantitatif, Soal cerita, Serial gambar, Analogi gambar, Penalaran matriks |
| TKP | K01–K06 | Pelayanan publik, Jejaring kerja, Sosial budaya, Teknologi informasi dan komunikasi, Profesionalisme, Anti radikalisme |

## 6. Perilaku

**Latihan TKP:** setelah menjawab, setiap opsi menampilkan nilainya, tanpa label benar atau salah. Ada keterangan bahwa nilai per opsi adalah penilaian penyusun soal, bukan kunci resmi. Skor latihan adalah jumlah nilai.

**Tryout SKD:**

- Soal diambil per subtes (30, 35, 45), dibagi rata antar topik di subtes itu.
- Bank belum penuh: pakai yang ada, waktunya mengikuti perbandingan (seperti sekarang).
- Hasil menampilkan nilai per subtes. Status memenuhi ambang batas **hanya ditampilkan bila tryoutnya penuh 110 soal**; kalau belum, dibandingkan dengan 65, 80, 166 akan menyesatkan.
- Rincian per topik TKP diukur dari nilai yang diperoleh, bukan jumlah benar.

**Penyimpanan di browser:** tryout berjalan dan riwayat disimpan per jenis tes, supaya tryout SKD tidak menimpa SKB. Simpanan versi lama diabaikan. Kartu "topik terlemah" di beranda memakai tryout yang terakhir selesai.

**Keamanan:** `option_scores` diperlakukan seperti kunci: tidak dikirim sebelum peserta menjawab (latihan) atau sebelum tryout selesai.

**Impor:** format tetap; soal TKP menambah `"option_scores": [5, 3, 4, 1, 2]` dan tidak perlu `answer_key`.

## 7. Tahap

Setiap tahap bisa dipakai sendiri dan punya rencana pengerjaan sendiri. Migrasi ke database cloud selalu ditanyakan dulu.

| Tahap | Isi | Berhasil bila |
| --- | --- | --- |
| 1. Pondasi | Kode tidak lagi terkunci ke SKB; alih materi ke Pranata Komputer (dari `plans/2026-12-14-prakom.md`); pilihan SKD/SKB dengan SKD bertanda "Segera" | Semua yang sekarang jalan tetap jalan, tanpa sebutan SPBE |
| 2. TWK dan TIU | Jenis tes SKD, subtes, topik, sumber Kepmenpanrb 674/2026; latihan per topik; admin dan impor menerima soal TWK dan TIU. Topik TKP (impornya ditolak) dan tryout SKD masih "Segera" | Bisa mengimpor soal TWK/TIU, memverifikasi, dan berlatih |
| 3. TKP dan tryout SKD | Nilai per opsi; tryout SKD dengan ambang batas | Tryout SKD 110 soal dalam 100 menit, hasil per subtes benar |

## 8. Keterbatasan

- **Soal figural belum bisa diisi.** Database dan layar soal sudah bisa menampilkan gambar, tetapi admin dan impor belum bisa memasukkannya. Topik Serial, Analogi, dan Matriks tampil "Segera". Upload gambar adalah pekerjaan terpisah.
- **Tryout SKD penuh butuh minimal 30 TWK, 35 TIU, dan 45 TKP terverifikasi.** Karena soal figural belum bisa diisi, TIU dipenuhi dari verbal dan numerik.
- **Kunci TKP bukan resmi.**

## 9. Pilihan yang saya ambil, silakan diperiksa

1. TWK dipecah menjadi 8 topik (empat konsensus jadi Pancasila, UUD 1945, NKRI, Bhinneka), mengikuti rencana belajar. Akibatnya di tryout, porsi empat konsensus lebih besar.
2. Ambang batas memakai angka kebutuhan umum; kebutuhan khusus tidak disediakan.
3. Upload gambar tidak masuk tiga tahap ini.

## 10. Diserahkan ke pengerjaan

Nama fungsi dan komponen, bentuk migrasi, susunan uji, dan detail tampilan di dalam mockup yang disetujui.
