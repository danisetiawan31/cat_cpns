# DESIGN

Acuan tampilan untuk web latihan tes CAT (saat ini SKB). Semua isi di sini berstatus **[usulan]** sampai kamu setujui, kecuali bagian 1 yang berasal dari tujuan web.

> **Aturan di file ini boleh diubah hanya bila ada manfaat yang jelas. Alasan perubahan wajib dicatat di bagian 9.**

## 1. Tujuan web

Web ini dipakai siapa saja yang ingin berlatih soal tes CAT (saat ini SKB) dengan santai. Peserta belajar sendiri, sering di HP, dan tidak perlu merasa sedang diuji sungguhan. Karena itu tampilan harus ramah, tenang, dan tidak menekan.

## 2. Prinsip tampilan

- Bersih dan lega: sedikit elemen per layar, ruang kosong cukup.
- Satu aksi utama per layar, tombolnya paling menonjol.
- Bahasa Indonesia sederhana, nada ramah, tanpa istilah teknis yang tidak perlu.
- Jawaban salah ditampilkan sebagai bahan belajar, bukan hukuman: tanpa warna merah mencolok, tanpa kata kasar.
- Timer boleh terlihat tapi tidak membuat panik: tanpa kedip dan tanpa suara.

## 3. Warna dan tipografi

| Peran | Warna |
| --- | --- |
| Latar | #FFFFFF |
| Teks utama | #0A0F1C |
| Utama (tombol, tautan) | #2563EB |
| Aksen hangat | #FCD34D |
| Benar | #15803D |
| Salah (lembut) | #B93A34 |

- Font: Inter (dimuat lewat `next/font`, disajikan dari server sendiri); cadangannya font sistem.
- Ukuran teks dasar 16 px; teks soal 18 px; jarak antarbaris 1,5.

## 4. Komponen utama

Komponen dasar (tombol, kartu, dialog, form, progress) memakai shadcn/ui, lalu disesuaikan dengan warna dan huruf di bagian 3. Komponen di bawah ini adalah hasil yang diharapkan, bukan daftar pustaka.

- **Soal**: teks dan gambar (kalau ada) langsung di halaman, tanpa kartu. Gambar bisa diklik untuk diperbesar.
- **Opsi jawaban**: baris lebar penuh, huruf opsi di kiri; opsi terpilih diberi warna utama. Soal bergambar menampilkan opsi dua kolom.
- **Timer**: kecil, di pojok atas layar tryout; berubah warna aksen saat 5 menit terakhir.
- **Daftar nomor soal**: grid berwarna (dijawab, ragu-ragu, belum) dengan ringkasan jumlahnya.
- **Tombol**: satu gaya utama dan satu gaya sekunder; tombol ajakan di beranda memakai gradasi.
- **Halaman hasil**: skor di atas, lalu jumlah benar, salah, dan belum dijawab.

## 5. Layar

Beranda berwarna (gradasi, ikon); layar soal bersih supaya fokus ke soal. Acuan gambar ada di `docs/mockups/`.

1. **Beranda** (`web-v2-1-beranda.png`): pembuka, ringkasan angka tes, kartu topik beserta jumlah soalnya, penjelasan dua mode.
2. **Pilih jumlah** (Latihan): 10, 20, atau semua soal.
3. **Layar soal** (`web-v3-*.png`): bar atas berisi tombol keluar, judul, nomor soal, dan garis kemajuan; soal di kiri; daftar nomor di kanan. Panel kanan bisa digeser (5 sampai 10 nomor per baris, lihat `acuan-panel-digeser.png`) dan ditutup; ukurannya diingat di browser.
4. **Hasil latihan**: skor, lalu tombol ulangi, lihat jawaban dan pembahasan, atau pilih topik lain.
5. **Tryout**: pembuka berisi aturan singkat, lalu layar soal yang sama dengan sisa waktu di pojok kanan atas, tanpa memilih topik. Hasilnya: nilai, jumlah benar, salah, dan kosong, rincian per topik, lalu pembahasan. Di pembahasan, daftar nomor berwarna benar, salah, atau kosong.
6. **Catatan salah** (belum dibuat): soal yang pernah salah, dari data di browser.
7. **Admin**: daftar soal, impor JSON, verifikasi. Di laptop menu ada di samping; impor dan form soal tersusun dua kolom. Acuan: `web-v3.figcraft`, page Admin.

## 6. Responsif

Dirancang untuk website dulu, tetap bisa dipakai di HP. Di laptop konten ada di kolom tengah selebar nyaman dibaca. Di layar sempit:

- Beranda menjadi satu kolom.
- Daftar nomor soal tertutup; dibuka lewat tombol dan tampil menimpa soal, tanpa fitur geser.
- Di bawah soal, "Sebelumnya" dan "Ragu-ragu" sejajar, tombol utama selebar layar di bawahnya.

## 7. Aksesibilitas

- Kontras teks terhadap latar minimal 4,5 : 1.
- Area sentuh tombol minimal 44 × 44 px.
- Benar dan salah tidak hanya dibedakan dengan warna; selalu ada ikon atau kata.
- Bisa dipakai dengan keyboard (Tab, Enter) di laptop.

## 8. Yang dihindari

- Animasi berlebihan, pop-up, dan iklan.
- Tampilan yang menyerupai situs resmi BKN atau SSCASN, supaya tidak membingungkan peserta.

## 9. Catatan perubahan

Isi baris baru setiap kali aturan di atas diubah.

| Tanggal | Aturan yang diubah | Alasan dan manfaatnya |
| --- | --- | --- |
| 2026-12-11 | Bagian 1: pengguna web | Pemilik proyek menetapkan web terbuka untuk umum, bukan hanya penulis dan teman-temannya. |
| 2026-12-11 | Bagian 3: warna menjadi biru, huruf menjadi Inter | Pemilik proyek memilih biru karena terasa lebih segar. Inter lebih rapi dan sama di semua perangkat. |
| 2026-12-11 | Bagian 5: susunan layar admin | Mengikuti mockup yang disetujui, memanfaatkan lebar layar laptop. |
| 2026-12-11 | Bagian 3: warna salah menjadi #B93A34 | Sedikit lebih gelap supaya teksnya tetap kontras di latar lembut. |
| 2026-12-11 | Bagian 4 dan 5: layar peserta, daftar nomor soal bisa digeser | Mengikuti mockup yang disetujui; pemilik proyek memilih layar soal yang bersih dan daftar nomor yang muat untuk 90 soal lebih. |
| 2026-12-11 | Bagian 6: website dulu, bukan HP dulu | Pemilik proyek mengutamakan tampilan website; HP tetap harus nyaman dipakai. |
| 2026-12-11 | Bagian 5: layar tryout | Tryout sudah dibuat; rincian per topik membantu peserta tahu materi yang perlu diulang. |
