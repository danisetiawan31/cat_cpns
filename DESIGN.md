# DESIGN

Acuan tampilan untuk web latihan tes CAT (saat ini SKB; SKD tampil bertanda "Segera"). Semua isi di sini berstatus **[usulan]** sampai kamu setujui, kecuali bagian 1 yang berasal dari tujuan web.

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
- Ukuran teks dasar 16 px; teks soal 16 px (17 px di layar lebar) berat normal; jarak antarbaris 1,5.

Halaman admin memakai palet pastel di atas latar `#F6F7FB` dengan garis `#E7EAF3`; teks sekundernya `#475569`. Token ada di `src/app/globals.css` (`tint-*` untuk latar, `ink-*` untuk tulisan).

| Warna | Latar / tulisan | Dipakai untuk |
| --- | --- | --- |
| Biru | #E6EEFD / #1E3A8A | menu aktif, TWK, soal tersimpan, langkah |
| Lavender | #EDE9FB / #4C3D9A | TIU, topik terisi, kotak gambar |
| Persik | #FDEBDD / #9A4A14 | TKP, soal dilewati, bantuan AI |
| Langit | #E0F2FE / #075985 | SKB |
| Mint | #DFF3E8 / #1F6B45 | terverifikasi, kunci jawaban, berhasil |
| Mentega | #FBF1CF / #7A5A0A | draf, peringatan |
| Merah muda | #FDECEB / #9F2F29 | hapus, pesan error |

## 4. Komponen utama

Komponen dasar (tombol, kartu, dialog, form, progress) memakai shadcn/ui, lalu disesuaikan dengan warna dan huruf di bagian 3. Komponen di bawah ini adalah hasil yang diharapkan, bukan daftar pustaka.

- **Soal**: satu kartu putih membulat di latar abu muda: ikon dan warna topik, nomor soal, dan nama topik di atas, penanda kuning "Ditandai ragu-ragu" bila ditandai, lalu teks, gambar (kalau ada), dan opsi. Tombol kapsul ada di bawah kartu, dengan petunjuk keyboard di baris yang sama bila cukup lebar. Gambar bisa diklik untuk diperbesar.
- **Opsi jawaban**: baris lebar penuh, huruf opsi dalam bulatan di kiri; opsi terpilih diberi warna utama, dan di tryout bertanda centang "Tersimpan". Soal bergambar menampilkan opsi dua kolom.
- **Jam ujian** (tryout): kartu navy di atas daftar nomor, berisi cincin sisa waktu, waktu per soal tersisa, dan jumlah soal belum dijawab. Bila daftar tertutup atau di HP, jamnya pindah ke bar atas. Saat 5 menit terakhir (atau seperlima waktu bila tryoutnya pendek) warnanya jadi jingga, disertai satu kalimat pemberitahuan; tanpa kedip.
- **Daftar nomor soal**: kartu berisi tiga kotak angka berwarna, grid nomor, dan tombol selesai; hanya nomornya yang digulung. Saat mengerjakan: biru dijawab, kuning ragu-ragu, putih belum. Di pembahasan warnanya sama dengan peta jawaban di hasil, dan ragu-ragu berupa titik kuning. Ukuran nomor minimal 26 px di laptop, 44 px di HP.
- **Pembahasan**: kotak abu muda berbingkai tipis di bawah pilihan jawaban. Langkah ditulis sebagai paragraf pendek (15 px, jarak antarbaris lega, lebar baris dibatasi), disusul satu kalimat tebal "Jadi jawabannya X", lalu jebakan, cek ulang, dan trik sebagai kalimat biasa berawalan "Hati-hati:", "Cek ulang:", "Trik:". Tanpa label baku, ikon, atau warna tambahan. Penataan dilakukan saat tampil oleh `src/lib/quiz/explanation.ts`; isi di database tidak diubah, dan teks yang bukan bentuk berlabel tampil apa adanya.
- **Tombol**: satu gaya utama dan satu gaya sekunder. Di pembuka beranda tombol utamanya biru di latar terang; tombol kuning hanya di panel navy.
- **Navbar** (beranda, latihan, dan tryout): kapsul putih ramping (52 px di laptop, 56 px di HP) yang tetap menempel saat digulir: merek di kiri, tiga tautan berikon di tengah, "Mulai tryout" di kanan (disembunyikan di halaman tryout, karena di sana tombolnya sudah ada di isi halaman).
- **Kartu siap mulai** (pembuka tryout): kiri berisi tiga kotak angka berwarna (soal, topik, nilai maksimal), label poin per jawaban, dan empat aturan berikon; kanan panel navy berisi jam ujian dan satu tombol kuning "Mulai tryout".
- **Kartu hasil** (tryout): bentuk yang sama dengan kartu siap mulai: kiri berisi selisih dengan tryout sebelumnya, tiga kotak benar, salah, dan kosong, batang perbandingannya, dan keterangan berikon; kanan panel navy berisi cincin nilai, tombol kuning pembahasan, dan "Tryout lagi".
- **Tabel per topik** (tryout): satu komponen untuk pembuka dan hasil: ikon topik, batang berwarna menurut persentase benar (Lemah, Cukup, Kuat) dengan tulisan "2 dari 8 benar", tautan "Latih" tanpa garis tepi, dan topik terlemah disorot. Di pembuka ada jumlah soal, di hasil ada kolom Poin berisi poin yang didapat dari maksimalnya, tanpa tanda minus.
- **Admin**: kartu putih bergaris tipis (radius 22 px) dengan bayangan biru lembut, dan tombol kapsul. Aksi utama biru, aksi kedua biru muda atau bergaris, hapus merah muda. Kode topik dalam kotak berwarna menurut kelompoknya; status selalu ditulis ("Draf", "Terverifikasi"). Verifikasi massal dan hapus bertanya lewat dialog.

## 5. Layar

Beranda berlatar abu muda dengan kartu putih, dan pembukanya terang tanpa bidang biru penuh. Pembuka tryout memakai warna dan ikon yang membawa informasi, dengan satu panel gelap untuk jam ujian. Hasil tryout memakai gaya yang sama dengan pembukanya. Latihan, layar soal tryout, dan pembahasan memakai kartu dan warna yang sama, tetapi tetap tenang: gradasi hanya di jam ujian, garis kemajuan, dan tombol utama, dan warna hanya dipakai bila membawa informasi. Acuan gambar ada di `docs/mockups/`.

1. **Beranda** (board "Beranda v6" di canvas desain): tombol utamanya "Mulai tryout", Latihan per topik tombol kedua. Urutannya: pembuka terang (judul di kiri; di kanan tumpukan kartu berisi satu soal contoh yang bisa dijawab, dengan tiga kartu kecil mengambang: durasi tryout lengkap, topik terlemah, dan poin per jawaban; ketiganya naik sekali selama 1 detik saat halaman dibuka lalu diam, dan tidak bergerak bila perangkat meminta kurangi gerakan); kartu tryout (soal, topik, dan nilai maksimal yang tersedia sekarang, poin per jawaban, contoh daftar nomor, dan panel navy berjam ujian); kartu topik; perbandingan dua mode; dan dua catatan (bukan kisi-kisi resmi; data tetap di perangkat). Kartu topik terlemah memakai hasil tryout terakhir di browser itu; bila belum ada, isinya contoh dan diberi tanda "(contoh)". Angka diambil dari konfigurasi tes dan bank soal, sama dengan halaman Tryout. Warna per topik dipakai penuh bila topik sudah punya soal, hanya di ikon bila belum.
2. **Daftar topik** (Latihan, `/latihan`, board "Latihan v3" dan "Latihan v4" di canvas desain): navbar, judul berikon dengan dua keping ringkasan (soal siap dikerjakan, topik terisi), lalu SKD di atas SKB. SKD terbagi tiga subtes (TWK biru, TIU ungu, TKP jingga) dengan kartu ringkas; tiap header subtes memuat jumlah soal di ujian dan tombol "Latih semua TWK" atau "Latih semua TIU" (abu-abu "Belum ada soal" bila kosong). TKP bertanda "Segera" dan tanpa tombol. SKB memakai kartu besar. Kartu topik yang sudah berisi menonjolkan jumlah soal dan punya tombol "Latih"; yang kosong bertanda "Soal menyusul" dan tidak bisa diklik. Semua tautan "Latihan" mengarah ke sini.
3. **Pilih jumlah** (Latihan, board "Latihan: pilih jumlah v3" di canvas desain): navbar dan judul berikon topik, lalu satu kartu. Kiri: soal tersedia, jawaban benar topik itu di tryout terakhir (bila ada), poin per jawaban, dan pilihan jumlah berbentuk radio (10, 20, semua, atau atur sendiri). Kanan: panel navy berisi jumlah terpilih, nilai maksimalnya, empat aturan, dan satu tombol "Mulai latihan". Di bawahnya daftar topik lain dari subtes yang sama; untuk "Latih semua" (judul "Semua TIU") daftar itu tidak ditampilkan.
4. **Layar soal** (board "Soal C" di canvas desain): bar atas berisi tombol keluar, judul, nomor soal (di tryout: tanda jawaban tersimpan dan jumlah dijawab), dan garis kemajuan (bagian yang sudah dikerjakan; tidak ada di pembahasan); soal di kiri; daftar nomor di kanan. Panel kanan bisa digeser (7 sampai 12 nomor per baris; bawaannya 10) dan ditutup; ukurannya diingat di browser.
5. **Hasil latihan** (board "Latihan: hasil v4"): kiri berisi judul singkat, tiga kotak benar, salah, dan belum, serta peta jawaban yang bisa diklik; kanan panel navy berisi cincin nilai, "Lanjutkan N soal tersisa" (atau "Lihat jawaban dan pembahasan"), dan "Ulangi latihan". Di bawahnya "Yang perlu diulang": soal yang salah dan belum diperiksa, dengan jawaban peserta, jawaban benar, dan pembahasan; kunci soal yang belum diperiksa tidak ditampilkan. Di samping: topik terlemah dari tryout terakhir dan "Pilih topik lain".
6. **Tryout** (`tryout-modern-v2-*.png`): pembuka dan hasil memakai navigasi atas, judul, dan dua kolom (HP: satu kolom). Tidak ada pemilihan topik.
   - Pilih jenis tes (`/tryout`, board "Tryout: pilih jenis tes v2" di canvas desain): dua kartu sejajar, SKB lebih dulu. SKB: kepala navy berisi soal, menit, dan nilai tertinggi; di bawahnya isi bank soal, aturan nilai, dan tombol kuning "Buka tryout SKB" ("Lanjutkan" bila ada yang belum selesai). SKD: kepala terang bertanda "Segera", angka resmi, batang perbandingan, tabel materi beserta ambang batas, dan tombol mati. Pembuka tiap jenis ada di `/tryout/skb`.
   - Pembuka (board "Pembuka C" di canvas desain): judul, lalu kartu siap mulai; di bawahnya tabel topik (jumlah soal, jawaban benar di tryout terakhir, terlemah di atas, tautan Latih) dan di samping grafik lima nilai terakhir beserta rata-ratanya serta topik yang disarankan dilatih. Bagian yang butuh riwayat disembunyikan bila belum pernah tryout.
   - Layar soal: layar soal yang sama, ditambah jam ujian di atas daftar nomor. Tombol utamanya "Lanjut"; di soal terakhir "Simpan dan lanjut". "Keluar" bertanya dulu, dan beranda mengingatkan bila tryout masih berjalan.
   - Hasil (board "Hasil C" di canvas desain): judul, kartu hasil, lalu tabel per topik (urut dari yang paling perlu dilatih); di samping peta jawaban yang membuka pembahasan soal yang diklik, dan topik yang disarankan dilatih. Selisih, rata-rata, dan tanda nilai terbaik disembunyikan bila belum ada pembanding.
   - Pembahasan: daftar nomor berwarna benar, salah, atau kosong, dan soal bisa disaring.
7. **Catatan salah** (belum dibuat): soal yang pernah salah, dari data di browser.
8. **Admin** (baris "Admin versi 1" di canvas desain): di laptop menu ada di samping (Bank soal dengan jumlah draf, Impor soal, Lihat situs, Keluar); di HP menu di atas.
   - Bank soal: empat kartu ringkasan, tab status berjumlah, pilihan topik, cari teks, spanduk verifikasi massal, lalu kartu soal yang bisa dibuka (teks, gambar, opsi, kunci, pembahasan).
   - Ubah dan tambah soal: dua kolom; kunci dipilih dengan mengklik huruf opsi. Enter berarti simpan sebagai draf, bukan verifikasi.
   - Impor: tiga langkah (file soal, gambar, periksa dan simpan); file bisa ditarik ke kotaknya, dan yang dilewati tampil paling atas beserta alasannya.
   - Masuk: satu kartu di tengah.

## 6. Responsif

Dirancang untuk website dulu, tetap bisa dipakai di HP. Di laptop konten ada di kolom tengah selebar nyaman dibaca. Di layar sempit:

- Beranda menjadi satu kolom (kartu topik tetap dua), dan tautan navbar dibuka lewat tombol menu.
- Daftar nomor soal tertutup; dibuka lewat tombol dan tampil menimpa soal, tanpa fitur geser.
- Baris tombol menempel di dasar layar: "Sebelumnya", "Ragu-ragu", dan tombol daftar soal sejajar, tombol utama selebar layar di bawahnya.

## 7. Aksesibilitas

- Kontras teks terhadap latar minimal 4,5 : 1.
- Area sentuh tombol minimal 44 × 44 px. Di laptop, tombol dan tautan di beranda dan layar soal boleh 32 sampai 40 px karena dipakai dengan tetikus. Pengecualian lain: nomor soal di laptop minimal 26 px (di atas batas 24 px WCAG 2.2), karena dipakai dengan tetikus dan 100 nomor harus terlihat sekaligus.
- Garis kontrol (lingkaran pilihan) berkontras minimal 3 : 1.
- Saat soal berganti, fokus pindah ke judul soal supaya pembaca layar membacakannya.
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
| 2026-12-11 | Bagian 4 sampai 6: poles tryout | Peserta tidak lagi kehilangan waktu tanpa sadar, tahu cara penilaian, dan diarahkan ke topik yang lemah. Di HP tombol terjangkau jempol. |
| 2026-12-11 | Bagian 4, 5, dan 7: Tryout jadi tombol utama, identitas halaman, aksesibilitas | Tryout adalah fitur utama. Pembuka dan hasil sebelumnya tidak terlihat sebagai bagian dari web ini. Lingkaran pilihan dan nomor soal terlalu samar dan kecil. |
| 2026-12-11 | Bagian 4, 5, dan 7: desain ulang tryout | Pemilik proyek menyetujui desain yang lebih kaya informasi: peserta melihat kelemahan per topik, perkembangan nilai, waktu per soal, dan bisa langsung membuka pembahasan soal tertentu. Nomor soal diperkecil supaya 100 nomor terlihat tanpa digulung. |
| 2026-12-12 | Bagian 4, 5, dan 6: beranda baru | Pemilik proyek menilai beranda lama terlalu polos dan navbarnya kaku, lalu menyetujui mockup berwarna. Pengunjung bisa langsung mencoba satu soal dan melihat seperti apa tryoutnya sebelum mulai. Halaman tryout dan layar soal belum diubah. |
| 2026-12-12 | Bagian 4 dan 7: beranda dirampingkan | Pemilik proyek menilai navbar dan tombolnya terlalu besar. Navbar, tombol, judul, dan kartu diperkecil; ukuran di mockup `beranda-v4-*` tidak lagi menjadi acuan. |
| 2026-12-12 | Bagian 4 dan 5: pembuka tryout baru | Pemilik proyek menilai pita biru terlalu mirip beranda, lalu kartu yang serba putih terlalu polos, dan memilih versi berwarna. Warna menandai poin per jawaban, topik terlemah, dan jam ujian. Acuan `tryout-modern-v2-*` tidak lagi dipakai untuk pembuka. |
| 2026-12-12 | Bagian 4 dan 5: hasil tryout baru | Pemilik proyek meminta halaman hasil selaras dengan pembukanya, dan batang per topik tidak dibedakan karena maknanya sama. Kolom benar, salah, dan kosong per topik dihapus; totalnya ada di kartu hasil dan per soalnya di peta jawaban. |
| 2026-12-12 | Bagian 4, 5, dan 7: layar soal baru | Pemilik proyek menyetujui mockup "Soal C". Layar soal Latihan, tryout, dan pembahasan kini selaras dengan bagian web lainnya. Jam ujian dipindah ke dekat daftar nomor supaya sisa waktu dan waktu per soal terbaca sekali lihat. |
| 2026-12-12 | Bagian 4 dan 5: kolom Poin di hasil | Angka seperti "−10 poin" terbaca sebagai pengurangan nilai, padahal jawaban salah atau kosong bernilai 0. Sekarang ditulis poin yang didapat, dengan judul kolom. |
| 2026-12-12 | Bagian 4 dan 5: pilih jumlah dan hasil latihan | Layarnya masih polos dan tidak selaras. Jumlah soal dipilih lewat radio dengan satu tombol mulai, karena deretan tombol membingungkan; jumlah bisa diatur sendiri. Hasil menampilkan soal yang salah beserta pembahasannya, karena latihan bertujuan belajar per topik. |
| 2026-12-12 | Bagian 4 dan 5: beranda v6 | Pemilik proyek menilai bidang biru pembuka terasa nanggung dan tidak selaras dengan halaman lain, lalu menyetujui pembuka terang dengan tumpukan kartu. Kartu dan latar di bawahnya disamakan dengan Tryout dan Latihan, dan angka tryout kini mengikuti soal yang benar-benar tersedia (sebelumnya selalu 100 soal padahal bank belum penuh). |
| 2026-12-14 | Bagian 4 dan 5: pemilih SKD dan SKB | Web menjadi latihan CPNS umum. Pemilik proyek menyetujui mockup v2: peserta memilih jenis tes lebih dulu, dan SKD yang belum siap tetap tampil dengan isinya. Kartu topik Latihan dibedakan dari beranda supaya jumlah soal dan tombolnya langsung terlihat. |
| 2026-12-16 | Bagian 4 dan 5: tryout menunggu soal cukup | Pemilik proyek ingin tryout meniru CAT BKN. Sebelumnya tryout jalan dengan soal lebih sedikit dan waktu yang dikecilkan; kini kartu, beranda, dan pembuka menyatakan tryout dibuka setelah 100 soal terverifikasi, dan tombolnya mengarah ke Latihan selama belum cukup. |
| 2026-12-16 | Bagian 5: daftar topik SKD | Pemilik proyek menyetujui mockup v3 (SKD di atas SKB, tiga subtes) dan v4 (tombol "Latih semua" per subtes), karena SKD kini bisa dilatih dan peserta perlu mengerjakan satu subtes utuh seperti di ujian sungguhan. Panel navy SKD "Segera" dihapus. |
| 2026-12-16 | Bagian 3: teks soal | Pemilik proyek menilai teks soal terlalu tebal dan besar, terutama soal beberapa kalimat. Berat dari semi-tebal menjadi normal, ukuran dari 17–18 px menjadi 16–17 px. Pilihan jawaban tetap 15 px. |
| 2026-12-18 | Bagian 4: pembahasan | Pembahasan tampil sebagai satu paragraf padat berlabel ("Jawaban: ... Jebakan: ... Trik: ...") dan sulit dibaca. Pemilik proyek menolak tampilan berlabel yang kaku, jadi pembahasan kini dipecah menjadi paragraf pendek yang terbaca seperti penjelasan (acuan: board "Pembahasan v1" di canvas desain). Hanya tampilan yang berubah; bank soal tetap. |
| 2026-12-23 | Bagian 3, 4, dan 5: admin pastel | Pemilik proyek menyetujui mockup "Admin versi 1" supaya admin lebih nyaman dipakai. Gambar soal kini tampil di daftar sehingga soal figural bisa diperiksa sebelum diverifikasi, dan soal bisa dicari lewat teksnya. Halaman peserta tidak berubah. |
