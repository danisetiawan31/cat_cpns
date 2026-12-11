# Rancangan: Mode Tryout

Tanggal: 2026-12-11. Status: **disetujui pemilik proyek**.

## 1. Tujuan

Peserta merasakan ujian SKB seperti CAT sungguhan: soal campuran, waktu berjalan, ujian selesai sendiri saat waktu habis, lalu nilai dan pembahasan.

## 2. Cakupan

**Termasuk:** halaman `/tryout` (pembuka, mengerjakan, hasil, pembahasan) dan tombol Tryout di beranda diaktifkan.

**Tidak termasuk:** riwayat banyak tryout, Catatan salah, peringkat, pencegah kecurangan, SKD, perubahan database.

## 3. Alur

1. **Pembuka**: jumlah soal, lama waktu, aturan singkat, tombol "Mulai tryout". Waktu mulai berjalan saat tombol ditekan. Tidak ada pemilihan topik.
2. **Mengerjakan**: satu soal per layar, daftar nomor di kanan (sama seperti Latihan), sisa waktu di pojok kanan atas.
   - Jawaban tersimpan begitu dipilih, dan boleh diganti selama waktu masih ada.
   - Tombol utama "Simpan dan lanjutkan"; bila belum dijawab tulisannya "Lewati".
   - Ada "Sebelumnya" dan "Ragu-ragu". Kunci dan pembahasan tidak ditampilkan.
   - Lima menit terakhir, sisa waktu berubah warna. Tanpa kedip dan suara.
3. **Selesai**, dengan salah satu cara:
   - Peserta menekan "Selesai tryout", lalu mengonfirmasi (disebutkan berapa soal belum dijawab).
   - **Waktu habis**: layar terkunci dan semua jawaban dikirim otomatis, termasuk pilihan di soal yang sedang dibuka. Soal kosong bernilai 0.
4. **Hasil**: nilai (benar × 5), jumlah benar, salah, kosong, dan rincian per topik supaya terlihat materi yang lemah. Tidak ada status lulus atau tidak lulus.
5. **Pembahasan**: soal bisa dibuka satu per satu dengan jawaban benar dan pilihan peserta; daftar nomor berwarna benar, salah, atau kosong.

## 4. Pemilihan soal

- 100 soal diambil acak dan dibagi rata dari 12 topik inti (T01–T12). Topik yang soalnya kurang diisi dari topik inti lain. Topik pembanding (P01–P08) tidak ikut.
- Selama soal terverifikasi belum sampai 100, tryout memakai semua yang ada dan waktunya mengikuti perbandingan (contoh: 20 soal = 18 menit). Halaman pembuka menyebutkannya.
- Bila belum ada soal sama sekali: tampil "Belum ada soal".

Angka 100, 90, dan 5 dibaca dari tabel `test_types`, tidak ditulis di kode.

## 5. Penyimpanan

| Pilihan | Untung rugi | Keputusan |
| --- | --- | --- |
| Soal, jawaban, dan jam selesai disimpan di browser; server hanya memilih soal dan memberi kunci | Tanpa ubah database, sesuai aturan data peserta; orang yang paham teknis bisa mengakali waktunya | **Dipilih** |
| Sesi tryout disimpan di database | Waktu tidak bisa diakali; perlu tabel baru dan menyimpan data peserta | Tidak |
| Tidak disimpan (seperti Latihan) | Paling mudah; halaman ter-refresh menghapus 90 menit kerja | Tidak |

Akibatnya:

- Halaman ter-refresh, tab ditutup, atau tombol "Keluar" ditekan: jawaban tetap ada, waktu tetap berjalan. Membuka `/tryout` lagi melanjutkan.
- Waktu habis saat halaman tertutup: jawaban dikirim begitu halaman dibuka lagi.
- Internet putus saat mengirim: jawaban tetap tersimpan, dikirim ulang saat tersambung atau lewat tombol "Kirim ulang".
- Hanya satu tryout yang disimpan; memulai yang baru menggantikan hasil sebelumnya.

## 6. Keamanan

- Soal dikirim tanpa kunci dan pembahasan. Keduanya baru diminta setelah tryout selesai.
- Karena tidak ada akun, server tidak bisa memastikan tryout sudah selesai. Orang yang paham teknis bisa meminta kunci lebih awal, sama seperti di Latihan. Diterima, karena nilainya hanya untuk diri sendiri.
- Hanya soal berstatus `verified` yang bisa dibaca.

## 7. Berhasil bila

- Peserta mengerjakan tryout dari beranda sampai pembahasan tanpa login.
- Saat waktu habis, ujian selesai sendiri dan nilai tampil.
- Setelah halaman ter-refresh, jawaban dan sisa waktu tetap benar.
- Kunci jawaban tidak ada di data halaman selama mengerjakan.
- Latihan tetap berfungsi.

## Perubahan setelah poles (2026-12-11)

Menggantikan bagian di atas bila berbeda.

- Membuka `/tryout` menampilkan pembuka, bukan hasil lama. Hasil dan pembahasan beralamat `#hasil` dan `#pembahasan`, jadi tombol Back bekerja.
- Lima nilai terakhir disimpan di browser peserta. Soal dan pembahasan tetap hanya untuk satu tryout terakhir.
- Ragu-ragu adalah penanda tambahan: soalnya tetap dihitung dijawab atau belum.
- "Keluar" saat mengerjakan meminta konfirmasi; beranda menampilkan pengingat selama tryout berjalan.
- Bila penilaian gagal terus, tryout bisa dibuang.
- Hasil menampilkan tiga topik terlemah dengan tautan ke Latihan; pembahasan bisa disaring.
