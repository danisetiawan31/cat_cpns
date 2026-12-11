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
| Latar | #FAFAF7 |
| Teks utama | #1F2933 |
| Utama (tombol, tautan) | #2F6F5E |
| Aksen hangat | #F2B84B |
| Benar | #2E9E6B |
| Salah (lembut) | #C9524A |

- Font: font sistem (system-ui) supaya cepat dimuat dan nyaman di semua perangkat.
- Ukuran teks dasar 16 px; teks soal 18 px; jarak antarbaris 1,5.

## 4. Komponen utama

Komponen dasar (tombol, kartu, dialog, form, progress) memakai shadcn/ui, lalu disesuaikan dengan warna dan huruf di bagian 3. Komponen di bawah ini adalah hasil yang diharapkan, bukan daftar pustaka.

- **Kartu soal**: teks soal dan gambar (kalau ada), sudut membulat, bayangan tipis.
- **Opsi jawaban**: tombol lebar penuh, huruf opsi di kiri; opsi terpilih diberi warna utama.
- **Timer**: kecil, di pojok atas layar tryout; berubah warna aksen saat 5 menit terakhir.
- **Kotak navigasi nomor soal**: tampil sebagai grid; nomor yang sudah dijawab diberi tanda.
- **Tombol**: satu gaya utama dan satu gaya sekunder.
- **Halaman hasil dan pembahasan**: skor di atas, lalu daftar soal yang bisa dibuka satu per satu.

## 5. Layar

1. Beranda: judul, penjelasan satu kalimat, tombol ke Latihan dan Tryout.
2. Pilih mode: pilih topik (Latihan) atau mulai 100 soal (Tryout).
3. Layar soal: kartu soal, opsi, navigasi nomor.
4. Hasil: skor, ringkasan per topik, daftar pembahasan.
5. Catatan salah: soal yang pernah salah, dari data di browser.
6. Admin: daftar soal, impor JSON, verifikasi. Boleh lebih sederhana dari layar peserta.

## 6. Responsif

Dirancang untuk HP dulu, lalu melebar ke laptop. Di laptop konten tetap di kolom tengah selebar nyaman dibaca, tidak direntangkan penuh.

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
