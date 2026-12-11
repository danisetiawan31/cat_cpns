# Aturan Soal dan Tryout

Acuan untuk semua soal, mode latihan, dan tryout di web ini. Web ini dirancang untuk lebih dari satu jenis tes CAT. Saat ini hanya SKB yang diisi; SKD menyusul. Aturan bertanda **[resmi]** diambil dari pengumuman seleksi dan peraturan BKN. Aturan bertanda **[usulan]** adalah keputusan proyek ini dan boleh diubah.

## 1. Jenis tes dan aturannya

### SKB

- **[resmi]** Jumlah soal 100, waktu 90 menit.
- **[resmi]** Jawaban benar bernilai 5, salah atau kosong bernilai 0. Tidak ada pengurangan nilai untuk jawaban salah.
- **[resmi]** Nilai maksimal 500.
- **[resmi]** Bentuk soal pilihan ganda, satu jawaban benar.
- **[resmi]** Tidak ada passing grade SKB yang diumumkan, jadi web tidak menampilkan status lulus atau tidak lulus.

Rujukan: pengumuman seleksi Kementerian Hukum nomor SEK.2-KP.02.01-326; Peraturan BKN Nomor 11 Tahun 2019 (pedoman penyusunan soal SKB dan CAT; jumlah soal SKB 100 atau 80 dalam 90 menit).

### SKD

Belum diisi. SKD (Seleksi Kompetensi Dasar: TWK, TIU, TKP) dikerjakan setelah SKB. Aturannya berbeda dari SKB, antara lain cara menilai soal TKP, jadi semua angka dan aturannya harus diambil dari sumber resmi dulu sebelum ditulis di sini.

## 2. Format soal

Field setiap soal (wajib kecuali yang ditandai boleh kosong):

| Field | Aturan |
| --- | --- |
| jenis tes | skb (saat ini satu-satunya) |
| topik | satu kode topik dari bagian 5, milik jenis tes itu |
| tingkat | mudah, sedang, atau sulit |
| teks soal | teks biasa atau markdown |
| opsi | 4 atau 5 opsi (A–D atau A–E), teks biasa atau markdown |
| kunci | tepat satu opsi (aturan SKB; jenis tes lain ditentukan saat jenis itu ditambahkan) |
| pembahasan | alasan jawaban benar, ditulis ringkas; dianjurkan, boleh kosong |
| sumber | rujukan materi di `docs/sumber.md`; dianjurkan, boleh kosong |
| status | draf atau terverifikasi (bagian 3) |

Gambar bersifat opsional: boleh ada satu gambar di soal dan satu gambar di tiap opsi, disimpan di Supabase Storage dan dirujuk lewat URL.

## 3. Status soal

- **draf**: soal baru, termasuk hasil impor JSON. Tidak muncul untuk peserta.
- **terverifikasi**: sudah diperiksa admin. Hanya soal ini yang muncul untuk peserta.
- Soal terverifikasi yang diedit kembali menjadi draf sampai diverifikasi ulang.

## 4. Mode

| | Latihan | Tryout |
| --- | --- | --- |
| Timer | tidak ada | 90 menit, otomatis selesai saat habis |
| Jumlah soal | bebas, pilih per topik | 100 soal |
| Pembahasan | langsung setelah menjawab **[usulan]** | setelah tryout selesai **[usulan]** |
| Skor | benar × 5 | benar × 5, maksimal 500 |

Angka di tabel ini berlaku untuk SKB; jenis tes lain mengikuti bagian 1.

Perilaku di layar tryout meniru CAT BKN **[usulan]**: satu soal per layar, kotak navigasi nomor soal, jawaban boleh diubah selama waktu masih ada, dan soal boleh dilewati lalu dikerjakan nanti.

Kunci jawaban tidak dikirim ke peserta sebelum peserta menjawab (mode Latihan) atau sebelum tryout selesai (mode Tryout) **[usulan]**.

## 5. Daftar topik SKB

**Sementara.** Materi pokok SKB resmi 2026 untuk jabatan ini belum ditemukan, dan jabatan ini tidak ada di daftar 2024. Daftar T01 sampai T12 disusun dari struktur Perpres 95/2018 dan peraturan turunannya (`docs/sumber.md`), serta tugas jabatan di Permen PANRB 17/2023. Ini bukan kisi-kisi resmi. Ganti dengan materi pokok resmi begitu terbit; soal yang topiknya berubah perlu ditinjau ulang.

| Kode | Nama topik | Sumber |
| --- | --- | --- |
| T01 | Dasar hukum, prinsip, dan unsur SPBE | S4 |
| T02 | Tata kelola SPBE: rencana induk, arsitektur, peta rencana, anggaran, proses bisnis | S4 |
| T03 | Data dan informasi SPBE, manajemen data, Satu Data Indonesia | S4, S11 |
| T04 | Infrastruktur SPBE: pusat data nasional, jaringan intra pemerintah, sistem penghubung layanan | S4 |
| T05 | Aplikasi SPBE: aplikasi umum dan aplikasi khusus, kode sumber terbuka | S4 |
| T06 | Keamanan SPBE dan manajemen keamanan informasi | S4, S9 |
| T07 | Layanan SPBE dan manajemen layanan SPBE | S4 |
| T08 | Manajemen SPBE: risiko, aset TIK, sumber daya manusia, pengetahuan, perubahan | S4, S8 |
| T09 | Audit TIK SPBE: infrastruktur, aplikasi, keamanan | S4, S10 |
| T10 | Arsitektur SPBE Nasional: lima unsur, enam domain, referensi arsitektur, inisiatif strategis | S5 |
| T11 | Jabatan Penata Kelola Informatika SPBE: kedudukan, tugas, jenjang, kegiatan Ahli Pertama (identifikasi dan verifikasi data aplikasi dan infrastruktur SPBE), kualifikasi | S2, S3 |
| T12 | Penyelenggara, percepatan, serta pemantauan dan evaluasi SPBE | S4 |

### Topik pembanding

Bukan dari kisi-kisi jabatan ini. Diambil dari materi pokok dua jabatan lain yang mirip di daftar BKN 2024 (S6): Penata Kelola Sistem dan Teknologi Informasi Ahli Pertama (no. 220) dan Pranata Komputer Ahli Pertama (no. 404). Tidak ada bukti topik ini keluar di SKB jabatan ini; dipakai sebagai bahan belajar cadangan. Sumber isi untuk topik ini belum ada selain judulnya.

| Kode | Nama topik | Asal |
| --- | --- | --- |
| P01 | Manajemen layanan TI | no. 220 dan 404 |
| P02 | Pengelolaan data dan informasi | no. 220 dan 404 |
| P03 | Manajemen risiko TI | no. 220 dan 404 |
| P04 | Infrastruktur TI dan komputasi awan | no. 220 dan 404 |
| P05 | IT Enterprise dan arsitektur enterprise | no. 220 dan 404 |
| P06 | Sistem informasi dan multimedia | no. 404 |
| P07 | Keamanan siber | no. 220 |
| P08 | Audit TI dan pengendalian internal | no. 220 |

## 6. Aturan konten

- Soal sebaiknya punya sumber di field `sumber` dan pembahasan, tetapi keduanya boleh dilengkapi belakangan (diubah 2026-12-11: tujuan web memudahkan belajar, jadi mengisi soal tidak boleh terhambat).
- Soal ditulis sendiri berdasarkan materi. Dilarang menyalin soal dari buku, bimbel, atau situs lain.
- Pembahasan tidak boleh menyalin teks sumber secara panjang; ringkas dengan kata sendiri.
- Soal tentang regulasi harus menyebut nama dan nomor peraturannya di sumber.

## 7. Data peserta

- Peserta tidak membuat akun.
- Riwayat tryout dan catatan soal yang salah disimpan hanya di browser peserta (localStorage). Tidak ada data peserta di database.
