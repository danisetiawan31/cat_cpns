# Latihan CAT

Web latihan tes CAT (bank soal dan tryout) untuk seleksi CPNS. Saat ini berisi SKB Pranata Komputer Ahli Pertama dan latihan SKD (TWK dan TIU); TKP dan tryout SKD menyusul.

Status: latihan per topik dan per subtes SKD, tryout SKB, dan halaman admin sudah jadi. Bank soal masih perlu diisi.

## Menjalankan di laptop

Butuh Node.js 22 dan Docker.

```bash
npm install
npm run db:start   # database lokal (Supabase)
npm run db:reset   # tabel, data acuan, dan soal contoh
```

Salin `.env.example` menjadi `.env.local`, lalu isi URL (`http://127.0.0.1:15321`) dan publishable key yang ditampilkan `npm run db:start`.

Tambahkan juga `SUPABASE_SECRET_KEY` dengan nilai "Secret key" dari keluaran yang sama. Server memakainya untuk membacakan soal kepada peserta. Kunci ini rahasia: jangan diberi awalan `NEXT_PUBLIC_` dan jangan di-commit.

```bash
npm run dev        # http://localhost:3000
```

## Menjadi admin

1. Buat akun di Studio Supabase, menu Authentication, tombol Add user (centang Auto Confirm User). Lokal: http://127.0.0.1:15323.
2. Daftarkan akun itu sebagai admin lewat SQL Editor:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'email-anda@contoh.id';
   ```

3. Masuk di http://localhost:3000/admin.

Untuk memakai database cloud, buat akunnya di dashboard Supabase project tersebut, jalankan SQL yang sama, dan isi `.env.local` dengan URL serta publishable key project itu.

## Mengisi soal

Menu Impor menerima file JSON (contohnya `public/contoh-impor.json`). Soal masuk sebagai draf; tombol Verifikasi yang tampil menandai draf di daftar siap dipakai.

## Dokumen

- [AGENTS.md](AGENTS.md): panduan mengerjakan repo ini dan daftar perintah.
- [docs/soal-rules.md](docs/soal-rules.md): aturan soal dan tryout.
- [docs/sumber.md](docs/sumber.md): sumber materi.
- [DESIGN.md](DESIGN.md): aturan tampilan.

Bukan situs resmi BKN atau SSCASN.
