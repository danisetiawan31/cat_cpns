# Rancangan: Beranda dan Mode Latihan

Tanggal: 2026-12-11. Tampilan disetujui pemilik proyek lewat mockup di `docs/mockups/`.

## 1. Tujuan

Peserta tanpa akun bisa membuka web, memilih topik, mengerjakan soal, dan langsung membaca pembahasannya. Rasanya santai, bukan ujian.

## 2. Cakupan

**Termasuk:** beranda baru, pilih topik dan jumlah soal, halaman soal latihan, ringkasan skor di akhir, pembaruan `DESIGN.md`.

**Tidak termasuk:** mode Tryout (tahap berikutnya; komponen halaman soal dibuat supaya bisa dipakai ulang), Catatan salah, unggah gambar soal oleh admin, deploy.

## 3. Acuan tampilan

Acuan utama: `docs/mockups/acuan.figcraft`, berisi page **Layar** (semua frame) dan page **Komponen** (warna, huruf, dan komponen yang dipakai ulang; gambarnya di `docs/mockups/acuan-komponen.png`).

| Layar | Gambar |
| --- | --- |
| Beranda | `docs/mockups/web-v2-1-beranda.png` |
| Soal teks | `docs/mockups/web-v3-2-soal-teks.png` (susunan; timer hanya untuk Tryout) |
| Soal bergambar | `docs/mockups/web-v3-3-soal-gambar.png` |
| Setelah menjawab | `docs/mockups/web-v3-4-pembahasan.png` |
| Panel digeser | `docs/mockups/acuan-panel-digeser.png` |

Gaya: beranda berwarna (gradasi, ikon), halaman soal bersih supaya fokus ke soal. Warna utama biru `#2563EB`, huruf Inter. Dirancang untuk website dulu, tetap bisa dipakai di HP.

## 4. Alur

1. **Beranda** (`/`): pembuka, ringkasan angka tes, kartu topik beserta jumlah soal yang tersedia, penjelasan dua mode.
2. **Pilih jumlah** (`/latihan/T01`): 10, 20, atau semua soal. Jumlah yang melebihi soal tersedia tidak ditawarkan.
3. **Mengerjakan** (`/latihan/T01?jumlah=10`): satu soal per layar. Pilih jawaban, tekan "Periksa jawaban", pembahasan muncul. Jawaban yang sudah diperiksa tidak bisa diubah.
4. **Selesai**: jumlah benar dan skor (benar × nilai per jawaban dari tabel `test_types`), tombol ulangi atau pilih topik lain.

Topik tanpa soal terverifikasi tampil dengan tulisan "Belum ada soal" dan tidak bisa diklik. Topik pembanding (P01–P08) tampil hanya bila sudah ada soalnya.

Selama Tryout belum dibuat, tombolnya bertuliskan "Segera hadir". Tautan "Catatan salah" disembunyikan.

## 5. Panel daftar soal

- Di kanan layar soal; kotak nomor berwarna: sudah dijawab, ragu-ragu, belum.
- Garis pembatasnya bisa ditahan dan digeser. Lebar menentukan jumlah nomor per baris: paling sedikit 5, paling banyak 10.
- Bisa ditutup dan dibuka lagi.
- Lebar dan status tutup diingat di browser.
- Bisa diubah lewat keyboard (panah kiri dan kanan saat garis dipilih).
- Di layar sempit (di bawah 768 px) panel tertutup dari awal, muncul menimpa soal saat dibuka, tanpa fitur geser.

Pintasan keyboard: A–E memilih, Enter memeriksa atau lanjut, panah kiri dan kanan pindah soal.

## 6. Data dan keamanan

Peserta tidak punya akses ke database (sudah begitu sejak rancangan database). Server Next.js yang membaca.

| Pilihan | Untung rugi | Keputusan |
| --- | --- | --- |
| Server memakai secret key, kunci jawaban diambil saat peserta memeriksa | Tidak perlu ubah database; secret key harus dijaga di server | **Dipilih** |
| Fungsi database yang boleh dipanggil peserta | Tanpa secret key, tetapi perlu migrasi baru dan membuka pintu publik di database | Tidak |
| Kirim kunci bersama soal | Paling mudah, tetapi melanggar `docs/soal-rules.md` | Tidak |

- Soal yang dikirim ke browser tidak memuat kunci jawaban maupun pembahasan.
- Hanya soal berstatus `verified` yang bisa dibaca atau diperiksa.
- Variabel lingkungan baru: `SUPABASE_SECRET_KEY` (tanpa awalan `NEXT_PUBLIC_`).
- Tidak ada data peserta yang disimpan di database. Kemajuan latihan hilang bila halaman dimuat ulang.

## 7. Berhasil bila

- Peserta menyelesaikan latihan dari beranda sampai skor tanpa login.
- Kunci jawaban tidak ada di data halaman sebelum peserta memeriksa jawaban.
- Soal draf tidak pernah muncul.
- Panel daftar soal bisa digeser dari 5 sampai 10 nomor per baris dan bisa ditutup.
- Halaman admin tetap berfungsi.
