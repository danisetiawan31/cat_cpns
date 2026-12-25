# Aturan Soal dan Tryout

Acuan untuk semua soal, mode latihan, dan tryout di web ini. Web ini dirancang untuk lebih dari satu jenis tes CAT. Saat ini SKB dan SKD (TWK, TIU, dan TKP) bisa diisi dan dilatih; tryout SKD tampil bertanda "Segera". Aturan bertanda **[resmi]** diambil dari pengumuman seleksi dan peraturan BKN. Aturan bertanda **[usulan]** adalah keputusan proyek ini dan boleh diubah.

## 1. Jenis tes dan aturannya

### SKB

- **[resmi]** Jumlah soal 100, waktu 90 menit.
- **[resmi]** Jawaban benar bernilai 5, salah atau kosong bernilai 0. Tidak ada pengurangan nilai untuk jawaban salah.
- **[resmi]** Nilai maksimal 500.
- **[resmi]** Bentuk soal pilihan ganda, satu jawaban benar.
- **[resmi]** Tidak ada passing grade SKB yang diumumkan, jadi web tidak menampilkan status lulus atau tidak lulus.

Rujukan: pengumuman seleksi Kementerian Hukum nomor SEK.2-KP.02.01-326; Peraturan BKN Nomor 11 Tahun 2019 (pedoman penyusunan soal SKB dan CAT; jumlah soal SKB 100 atau 80 dalam 90 menit).

### SKD

Latihan TWK, TIU, dan TKP sudah bisa dikerjakan (TKP sejak 2026-12-25). Tryout SKD belum, dan tampil bertanda "Segera". Angka di bawah disimpan di database (`test_types` dan `sections`), bukan di `src/lib/config.ts`.

- **[resmi]** Jumlah soal 110 (TWK 30, TIU 35, TKP 45), waktu 100 menit.
- **[resmi]** TWK dan TIU: jawaban benar bernilai 5, salah atau kosong 0. TKP: tiap opsi bernilai 1 sampai 5, kosong 0.
- **[resmi]** Nilai maksimal 550.
- **[resmi]** Nilai ambang batas formasi umum: TWK 65, TIU 80, TKP 166.

Rujukan: Kepmenpanrb 674/2026 (`docs/sumber.md`).

## 2. Format soal

Field setiap soal (wajib kecuali yang ditandai boleh kosong):

| Field | Aturan |
| --- | --- |
| jenis tes | skd atau skb; keduanya bisa diisi |
| topik | satu kode topik dari bagian 5, milik jenis tes itu |
| teks soal | teks biasa atau markdown |
| opsi | SKD: tepat 5 opsi (A–E) **[usulan]**, mengikuti kebiasaan CAT BKN; Kepmenpanrb 674/2026 tidak menyebut jumlah opsi. SKB: 4 atau 5 opsi **[usulan]**, jumlah resminya belum ditemukan. Teks biasa atau markdown |
| kunci | SKB, TWK, dan TIU: tepat satu opsi |
| skor per opsi | hanya TKP: tiap opsi bernilai 1 sampai 5 dan salah satunya 5. Kuncinya diambil dari opsi berskor 5. Disimpan di dalam opsi (`score`), dan baru dikirim ke peserta setelah jawabannya diperiksa |
| pembahasan | alasan jawaban benar, ditulis ringkas; dianjurkan, boleh kosong |
| sumber | rujukan materi di `docs/sumber.md`; dianjurkan, boleh kosong |
| status | draf atau terverifikasi (bagian 3) |

Gambar bersifat opsional: boleh ada satu gambar di soal dan satu gambar di tiap opsi, disimpan di bucket `question-images` Supabase Storage (PNG, JPEG, WebP, atau SVG, maksimal 2 MB) dan dirujuk lewat URL. Opsi boleh hanya berisi gambar. Cara mengisinya: form admin atau impor (`docs/format-impor-soal.md`, bagian Gambar).

## 3. Status soal

- **draf**: soal baru, termasuk hasil impor JSON. Tidak muncul untuk peserta. Di halaman impor, admin bisa memilih "Simpan dan verifikasi" untuk soal dari impor itu saja (ditambah 2026-12-25, supaya draf lain tidak ikut terverifikasi).
- **terverifikasi**: sudah diperiksa admin. Hanya soal ini yang muncul untuk peserta.
- Soal terverifikasi yang diedit kembali menjadi draf sampai diverifikasi ulang.

## 4. Mode

| | Latihan | Tryout |
| --- | --- | --- |
| Timer | tidak ada | 90 menit, otomatis selesai saat habis |
| Jumlah soal | bebas, pilih per topik, atau "Latih semua" satu subtes SKD (soal dicampur dari semua topiknya) | 100 soal; baru bisa dimulai bila soal terverifikasi dari topik inti sudah 100 **[usulan]** |
| Pembahasan | langsung setelah menjawab **[usulan]** | setelah tryout selesai **[usulan]** |
| Skor | benar × 5 | benar × 5, maksimal 500 |

Angka di tabel ini berlaku untuk SKB; jenis tes lain mengikuti bagian 1.

Perilaku di layar tryout meniru CAT BKN **[usulan]**: satu soal per layar, kotak navigasi nomor soal, jawaban boleh diubah selama waktu masih ada, dan soal boleh dilewati lalu dikerjakan nanti.

Kunci jawaban tidak dikirim ke peserta sebelum peserta menjawab (mode Latihan) atau sebelum tryout selesai (mode Tryout) **[usulan]**.

## 5. Daftar topik

### SKB

Jabatan: Pranata Komputer Ahli Pertama. Topiknya diambil dari Materi Pokok SKB CAT CPNS 2024 (BKN), jabatan nomor 404 (S6). Materi pokok versi 2026 belum ditemukan, jadi ini bukan kisi-kisi resmi; ganti bila sudah terbit, lalu tinjau ulang soal yang topiknya berubah.

| Kode | Nama topik |
| --- | --- |
| P01 | Manajemen layanan TI |
| P02 | Pengelolaan data |
| P03 | Manajemen risiko TI |
| P04 | Infrastruktur TI |
| P05 | IT Enterprise |
| P06 | Sistem informasi dan multimedia |

Sumber isi materi untuk tiap topik belum ada selain judulnya.

### SKD

Materi tiap subtes **[resmi]** ada di Kepmenpanrb 674/2026 (S12), butir F.1 (dibaca 2026-12-16): TWK lima materi (nasionalisme, integritas, bela negara, empat konsensus kebangsaan, Bahasa Indonesia); TIU sepuluh materi dalam tiga kelompok (verbal: silogisme, penalaran induktif, analitis; numerik: berhitung, deret angka, perbandingan kuantitatif, soal cerita; figural: serial, analogi, penalaran matriks); TKP enam aspek (pelayanan publik, jejaring kerja, sosial budaya, adaptasi terhadap perkembangan teknologi informasi dan komunikasi, profesionalisme, anti radikalisme).

Tabel di bawah mengikuti daftar resmi itu. Satu-satunya pemecahan adalah pilihan proyek **[usulan]**: "empat konsensus kebangsaan" dibuat empat topik (W04 sampai W07) supaya soal bisa dilatih per konsensus. Akibatnya di tryout porsi empat konsensus lebih besar daripada porsi satu materi resmi.

| Subtes | Kode | Topik |
| --- | --- | --- |
| TWK | W01 sampai W08 | Nasionalisme, Integritas, Bela negara, Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika, Bahasa Indonesia |
| TIU | I01 sampai I10 | Silogisme, Penalaran induktif, Analitis, Berhitung, Deret angka, Perbandingan kuantitatif, Soal cerita, Serial gambar, Analogi gambar, Penalaran matriks |
| TKP | K01 sampai K06 | Pelayanan publik, Jejaring kerja, Sosial budaya, Teknologi informasi dan komunikasi, Profesionalisme, Anti radikalisme |

Topik figural (I08 sampai I10) memakai soal bergambar (lihat bagian 2). Topik TKP memakai skor per opsi (lihat bagian 2).

## 6. Aturan konten

- Soal sebaiknya punya sumber di field `sumber` dan pembahasan, tetapi keduanya boleh dilengkapi belakangan (diubah 2026-12-11: tujuan web memudahkan belajar, jadi mengisi soal tidak boleh terhambat).
- Soal ditulis sendiri berdasarkan materi. Dilarang menyalin soal dari buku, bimbel, atau situs lain.
- Pembahasan tidak boleh menyalin teks sumber secara panjang; ringkas dengan kata sendiri.
- Soal tentang regulasi harus menyebut nama dan nomor peraturannya di sumber.

## 7. Data peserta

- Peserta tidak membuat akun.
- Riwayat tryout dan catatan soal yang salah disimpan hanya di browser peserta (localStorage). Tidak ada data peserta di database.
