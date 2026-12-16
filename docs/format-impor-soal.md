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
| `body` | ya | Teks pertanyaan. Teks biasa atau markdown. |
| `options` | ya | Teks opsi, **tulis 5 (A sampai E)** seperti soal CAT BKN. Impor masih menerima 4 untuk SKB, tetapi SKD wajib 5. Hanya teksnya, **tanpa awalan "A.", "B)"** dan seterusnya; huruf ditambahkan web. |
| `answer_key` | ya | Satu huruf: `A` sampai `E`. Tepat satu jawaban benar. |
| `explanation` | tidak | Pembahasan. Dianjurkan: alasan jawaban benar, ditulis ringkas dengan kata sendiri. |
| `source_code` | tidak | Kode sumber di `docs/sumber.md` (mis. `S6`). Kode yang tidak dikenal dikosongkan, soalnya tetap masuk. |
| `source_detail` | tidak | Rincian sumber, mis. nomor pasal atau judul bagian. |

Tes CPNS sungguhan tidak punya tingkat kesulitan per soal, jadi file impor **tidak memakai `difficulty`**. Jangan diisi; kalau ada, tetap diterima tetapi tidak berguna.

Kode topik dan sumber ditulis huruf besar (`P01`, `S6`); huruf kecil dibetulkan otomatis.

## Kode topik

Daftar terbaru selalu ada di admin: `/admin/impor`, bagian "Format file", tombol **Salin format dan kode topik**. Salin dari sana bila ragu. Per 2026-12-16:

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
| I08 | Serial gambar (belum bisa, soal bergambar) |
| I09 | Analogi gambar (belum bisa, soal bergambar) |
| I10 | Penalaran matriks (belum bisa, soal bergambar) |

Soal SKD memakai sumber `S12` hanya bila soalnya memang bersumber dari Kepmenpanrb 674/2026 (aturan ujian, bukan materi). Soal TKP (K01 sampai K06) belum bisa diimpor karena penilaiannya per opsi, bukan satu kunci.

## Apa yang terjadi saat impor

1. Web memeriksa tiap soal dan menampilkan hasil per nomor: siap atau dilewati beserta alasannya.
2. Soal yang siap disimpan sebagai **draf**. Peserta belum melihatnya; admin memverifikasi dulu (tombol Verifikasi di daftar soal).
3. Satu soal yang salah hanya melewati dirinya sendiri, bukan seluruh file.

Soal dilewati bila: pertanyaan kosong; opsi bukan 4 atau 5 (soal SKD bukan 5), atau ada yang kosong; kunci tidak ada di antara opsi (mis. `E` padahal 4 opsi); topik tidak ada; atau teks pertanyaannya **persis sama** dengan soal yang sudah ada atau yang lebih awal di file yang sama.

Batas ukuran satu file sekitar 900 KB. Bagi menjadi beberapa file bila lebih besar. Gambar belum bisa diimpor.

## Aturan isi (dari `docs/soal-rules.md` bagian 6)

- Tulis soal sendiri dari materi. **Dilarang menyalin** soal dari buku, bimbel, atau situs lain.
- Pembahasan tidak menyalin teks sumber secara panjang.
- Soal tentang regulasi menyebut nama dan nomor peraturannya di `source_detail` atau di pembahasan.
- Jangan masukkan data pribadi nyata.
- Sebarkan posisi kunci jawaban (jangan hampir selalu `A`), dan buat pengecoh yang masuk akal.
- Materi pokok SKB 2026 belum resmi; topik P01–P06 berasal dari materi 2024 nomor 404 dan belum punya sumber isi. Jangan mengarang rujukan: kosongkan `source_code` bila tidak yakin.
