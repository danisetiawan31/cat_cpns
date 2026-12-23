# Format Impor Soal

Panduan untuk siapa pun (manusia atau AI) yang membuat soal untuk web ini. Hasilnya berupa **satu file JSON** yang ditempel atau diunggah di admin, menu Impor (`/admin/impor`). Aturan di bawah mengikuti pemeriksa di `src/lib/questions/import.ts`.

## Bentuk file

Larik (array) JSON berisi soal. Bentuk `{ "questions": [ ... ] }` juga diterima. Jawaban yang dibungkus pagar ```` ```json ```` boleh langsung ditempel.

```json
[
  {
    "topic_code": "P01",
    "body": "Pertanyaannya?",
    "options": ["Opsi A", "Opsi B", "Opsi C", "Opsi D", "Opsi E"],
    "answer_key": "A",
    "explanation": "Alasan jawaban benar, ringkas.",
    "source_code": "S6",
    "source_detail": "Bagian atau pasal rujukan"
  }
]
```

## Field

| Field | Wajib | Isi |
| --- | --- | --- |
| `topic_code` | ya | Kode topik (lihat bawah). Jenis tes (SKB atau SKD) ditentukan dari topik, jadi tidak ada field jenis tes. |
| `body` | ya | Teks pertanyaan: teks biasa, boleh berisi rumus LaTeX (lihat bagian Rumus). |
| `options` | ya | Teks opsi, **tulis 5 (A sampai E)** seperti soal CAT BKN. Impor masih menerima 4 untuk SKB, tetapi SKD wajib 5. Hanya teksnya, **tanpa awalan "A.", "B)"** dan seterusnya; huruf ditambahkan web. Opsi bergambar ditulis `{ "text": "...", "image": "nama.svg" }`; teksnya boleh dihilangkan bila ada gambar. |
| `image` | tidak | Nama berkas gambar untuk pertanyaan, mis. `"i08-01.svg"` (lihat bagian Gambar). |
| `answer_key` | ya | Satu huruf: `A` sampai `E`. Tepat satu jawaban benar. |
| `explanation` | tidak | Pembahasan. Dianjurkan: alasan jawaban benar, ditulis ringkas dengan kata sendiri. |
| `source_code` | tidak | Kode sumber di `docs/sumber.md` (mis. `S6`). Kode yang tidak dikenal dikosongkan, soalnya tetap masuk. |
| `source_detail` | tidak | Rincian sumber, mis. nomor pasal atau judul bagian. |

Tes CPNS sungguhan tidak punya tingkat kesulitan per soal, jadi file impor **tidak memakai `difficulty`**. Jangan diisi; kalau ada, tetap diterima tetapi tidak berguna.

Kode topik dan sumber ditulis huruf besar (`P01`, `S6`); huruf kecil dibetulkan otomatis.

## Rumus

Rumus boleh ditulis dengan **LaTeX** di `body`, `options`, dan `explanation`; web merendernya dengan KaTeX.

| Bentuk | Dipakai untuk |
| --- | --- |
| `$...$` atau `\(...\)` | rumus di dalam kalimat |
| `$$...$$` atau `\[...\]` | rumus di baris tersendiri |

**Di dalam JSON, garis miring terbalik wajib digandakan.** Soal dengan `\frac`, `\times`, atau `\beta` bergaris miring tunggal **dilewati** ("Rumus rusak"), dan `\sqrt` yang tunggal membuat seluruh file ditolak sebagai bukan JSON. `\neq` atau `\nu` yang tunggal tidak terdeteksi (terbaca sebagai baris baru).

```json
{
  "topic_code": "I04",
  "body": "Hasil dari $\\frac{3}{4} \\times 16 + \\sqrt{144}$ adalah ...",
  "options": ["12", "18", "24", "28", "36"],
  "answer_key": "C",
  "explanation": "$\\frac{3}{4} \\times 16 = 12$\n$\\sqrt{144} = 12$\n$12 + 12 = 24$"
}
```

- Rumus sederhana cukup simbol (`x²`, `√144`, `×`, `≤`, `3/4`); lebih mudah dibaca di file.
- `$` hanya dianggap rumus bila menempel pada isinya (`$x$`, bukan `$ x $`). Tanda dolar biasa ditulis `\\$`.
- Markdown dan HTML tetap tidak dirender.
- Di `body` dan `explanation`, baris baru (`\n`) ikut tampil; di `explanation`, tulis tiap langkah hitungan di baris sendiri.

## Kode topik

Daftar terbaru selalu ada di admin: `/admin/impor`, kartu "Minta AI membuatkan soal", tombol **Salin**. Salin dari sana bila ragu. Per 2026-12-16:

SKB Pranata Komputer Ahli Pertama

| Kode | Topik |
| --- | --- |
| P01 | Manajemen layanan TI |
| P02 | Pengelolaan data |
| P03 | Manajemen risiko TI |
| P04 | Infrastruktur TI |
| P05 | IT Enterprise |
| P06 | Sistem informasi dan multimedia |

SKD, TWK (30 soal di ujian)

| Kode | Topik |
| --- | --- |
| W01 | Nasionalisme |
| W02 | Integritas |
| W03 | Bela negara |
| W04 | Pancasila |
| W05 | UUD 1945 |
| W06 | NKRI |
| W07 | Bhinneka Tunggal Ika |
| W08 | Bahasa Indonesia |

SKD, TIU (35 soal di ujian)

| Kode | Topik |
| --- | --- |
| I01 | Silogisme |
| I02 | Penalaran induktif |
| I03 | Analitis |
| I04 | Berhitung |
| I05 | Deret angka |
| I06 | Perbandingan kuantitatif |
| I07 | Soal cerita |
| I08 | Serial gambar (soal bergambar) |
| I09 | Analogi gambar (soal bergambar) |
| I10 | Penalaran matriks (soal bergambar) |

Soal SKD memakai sumber `S12` hanya bila soalnya memang bersumber dari Kepmenpanrb 674/2026 (aturan ujian, bukan materi). Soal TKP (K01 sampai K06) belum bisa diimpor karena penilaiannya per opsi, bukan satu kunci.

## Apa yang terjadi saat impor

1. Web memeriksa tiap soal dan menampilkan hasil per nomor: siap atau dilewati beserta alasannya.
2. Soal yang siap disimpan sebagai **draf**. Peserta belum melihatnya; admin memverifikasi dulu (tombol Verifikasi di daftar soal).
3. Satu soal yang salah hanya melewati dirinya sendiri, bukan seluruh file.

Soal dilewati bila: pertanyaan kosong; opsi bukan 4 atau 5 (soal SKD bukan 5), atau ada yang kosong; rumus LaTeX rusak karena garis miringnya tidak digandakan; kunci tidak ada di antara opsi (mis. `E` padahal 4 opsi); topik tidak ada; atau soalnya sudah ada (di database atau lebih awal di file yang sama): pertanyaan, gambar, dan semua opsinya **persis sama**. Pertanyaan yang sama dengan gambar atau opsi berbeda dianggap soal lain.

Batas ukuran satu file sekitar 900 KB. Bagi menjadi beberapa file bila lebih besar. Gambar tidak ikut di dalam JSON, jadi tidak memakan batas ini.

## Gambar

Soal boleh punya satu gambar di pertanyaan (`image`) dan satu gambar di tiap opsi. Soal figural (I08 sampai I10) seluruhnya bergambar.

- JSON hanya menulis **nama berkas**. Di halaman impor, pilih berkasnya sekaligus lewat kolom "Gambar soal"; web mencocokkan nama (huruf besar dan kecil dibedakan).
- Format: PNG, JPEG, WebP, atau SVG; maksimal 2 MB per berkas.
- Soal yang menyebut gambar yang tidak dipilih dilewati dengan alasannya; soal lain tetap masuk. Gambar yang dipilih tapi tidak dipakai diberi tahu, tidak menggagalkan apa pun.
- Gambar baru diunggah saat tombol Simpan ditekan, hanya yang dipakai soal yang lolos. Satu gambar yang gagal diunggah membatalkan seluruh penyimpanan.
- Gambar bisa juga diisi satu per satu di form Tambah atau Ubah soal.

```json
{
  "topic_code": "I08",
  "body": "Gambar manakah yang melanjutkan pola di atas?",
  "image": "i08-01.svg",
  "options": [
    { "image": "i08-01-a.svg" }, { "image": "i08-01-b.svg" }, { "image": "i08-01-c.svg" },
    { "image": "i08-01-d.svg" }, { "image": "i08-01-e.svg" }
  ],
  "answer_key": "C"
}
```

## Aturan isi (dari `docs/soal-rules.md` bagian 6)

- Tulis soal sendiri dari materi. **Dilarang menyalin** soal dari buku, bimbel, atau situs lain.
- Pembahasan tidak menyalin teks sumber secara panjang.
- Soal tentang regulasi menyebut nama dan nomor peraturannya di `source_detail` atau di pembahasan.
- Jangan masukkan data pribadi nyata.
- Sebarkan posisi kunci jawaban (jangan hampir selalu `A`), dan buat pengecoh yang masuk akal.
- Materi pokok SKB 2026 belum resmi; topik P01–P06 berasal dari materi 2024 nomor 404 dan belum punya sumber isi. Jangan mengarang rujukan: kosongkan `source_code` bila tidak yakin.
