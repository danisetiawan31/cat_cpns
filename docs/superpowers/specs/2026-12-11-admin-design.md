# Rancangan: Halaman admin (tahap 2)

Status: **disetujui** (2026-12-11).

## 1. Tujuan

Admin bisa memasukkan banyak soal dengan mudah (terutama lewat file JSON), memeriksanya, dan memverifikasinya, supaya bahan latihan cepat tersedia. Prinsip dari pemilik proyek: jangan ketat pada hal yang manfaatnya kecil.

## 2. Cakupan

**Termasuk:** login admin, impor JSON dengan pratinjau, daftar soal (filter, verifikasi satu atau semua, hapus), form tambah dan ubah soal, pembahasan dan sumber menjadi opsional.

**Tidak termasuk:** halaman peserta (tahap berikutnya), gambar soal, halaman kelola topik dan sumber, kelola akun admin lewat web, deploy ke Vercel.

**Dianggap gagal bila:**

- orang tanpa akun admin bisa melihat atau mengubah soal;
- satu soal yang rusak menggagalkan seluruh impor;
- memasukkan dan memverifikasi 50 soal butuh lebih dari beberapa klik.

## 3. Pendekatan

**Cara impor**

| Cara | Untung rugi | Keputusan |
| --- | --- | --- |
| Pratinjau dulu, baru simpan | Soal rusak ketahuan sebelum masuk database | **Dipilih** |
| Langsung simpan | Lebih cepat dibuat; file keliru mengotori database | Tidak |
| Skrip terminal | Paling cepat dibuat; hanya bisa dari laptop pemilik | Tidak |

**Cara web mengakses data** (keputusan pembuat)

| Cara | Untung rugi | Keputusan |
| --- | --- | --- |
| Server Next.js memakai sesi login admin | Aturan akses di database (RLS) langsung berlaku; tidak butuh secret key | **Dipilih** |
| Server memakai secret key | Melewati RLS, pemeriksaan admin harus ditulis sendiri di tiap aksi | Tidak |
| Browser langsung ke Supabase | Kode server sedikit; pemeriksaan data terjadi di browser | Tidak |

## 4. Layar

| Alamat | Isi |
| --- | --- |
| `/admin/login` | email dan password |
| `/admin` | daftar soal; filter topik dan status; tombol Verifikasi per soal, **Verifikasi semua** draf yang tampil, Ubah, Hapus (dengan konfirmasi); tombol keluar |
| `/admin/impor` | pilih file atau tempel JSON, pratinjau, simpan; contoh format yang bisa disalin |
| `/admin/soal/baru`, `/admin/soal/[id]` | form tambah dan ubah soal |

Setelah impor, admin diarahkan ke daftar soal berstatus draf, sehingga tinggal memeriksa lalu menekan Verifikasi semua.

Membuka `/admin` tanpa login diarahkan ke halaman login. Akun yang login tetapi bukan admin melihat pesan bahwa ia tidak punya akses.

Tampilan mengikuti `DESIGN.md` (Tailwind dan shadcn/ui); halaman admin boleh sederhana.

## 5. Format impor

File berisi daftar soal:

```json
[
  {
    "topic_code": "T01",
    "body": "Apa kepanjangan SPBE?",
    "options": ["Opsi pertama", "Opsi kedua", "Opsi ketiga", "Opsi keempat"],
    "answer_key": "A",
    "difficulty": "easy",
    "explanation": "Alasan singkat.",
    "source_code": "S4",
    "source_detail": "Pasal 1"
  }
]
```

| Field | Wajib | Bila kosong |
| --- | --- | --- |
| `topic_code` | ya | |
| `body` | ya | |
| `options` (4 atau 5) | ya | |
| `answer_key` | ya | |
| `difficulty` | tidak | `medium` |
| `explanation` | tidak | kosong |
| `source_code` | tidak | kosong |
| `source_detail` | tidak | kosong |

Jenis tes selalu `skb` untuk saat ini.

**Soal dilewati** (dengan alasan yang mudah dipahami) hanya bila: pertanyaan kosong; opsi bukan 4–5 atau ada yang kosong; kunci tidak menunjuk opsi yang ada; topik tidak dikenal. Soal lain tetap disimpan.

**Dibereskan otomatis:** kunci huruf kecil dibesarkan; opsi boleh teks biasa atau `{"text": "..."}`; `difficulty` boleh ditulis `mudah`, `sedang`, `sulit`, dan nilai tak dikenal dianggap `medium`; kode sumber tak dikenal dikosongkan dengan catatan; spasi di awal dan akhir dibuang.

**Soal kembar** (pertanyaan sama persis dengan yang sudah ada) dilewati, supaya mengimpor file yang sama dua kali tidak menggandakan soal.

Semua soal hasil impor berstatus draf.

## 6. Perubahan database

Satu migrasi baru: `questions.explanation` dan `questions.source_code` boleh kosong (disetujui pemilik, 2026-12-11). Diterapkan di lokal dan cloud. `docs/soal-rules.md` diperbarui: pembahasan dan sumber dianjurkan, tidak wajib.

## 7. Akun admin dan lingkungan

- Login memakai email dan password Supabase Auth.
- Selama dibangun dan diuji, web tersambung ke database lokal dengan akun uji.
- Untuk soal asli, web diarahkan ke database cloud lewat `.env.local` yang nilainya diisi pemilik. Akun admin cloud dibuat pemilik di dashboard Supabase (password diisi sendiri), lalu didaftarkan ke tabel `admins`.

## 8. Selesai bila

- Admin bisa login dan keluar; pengunjung dan akun bukan admin ditolak.
- Mengimpor file berisi soal benar dan rusak: yang benar tersimpan sebagai draf, yang rusak dilaporkan alasannya.
- Verifikasi semua, ubah, tambah, dan hapus bekerja di browser.
- `npm run db:test`, `npm run lint`, dan `npm run build` lulus.

## 9. Diserahkan ke pembuat

Susunan kode, komponen, dan pustaka uji.
