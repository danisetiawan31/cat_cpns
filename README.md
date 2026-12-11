# Latihan CAT

Web latihan tes CAT (bank soal dan tryout) untuk seleksi CPNS. Saat ini disiapkan untuk SKB Penata Kelola Informatika SPBE Ahli Pertama; SKD menyusul.

Status: database sudah jadi, halaman web masih dikerjakan.

## Menjalankan di laptop

Butuh Node.js 22 dan Docker.

```bash
npm install
npm run db:start   # database lokal (Supabase)
npm run db:reset   # tabel, data acuan, dan soal contoh
npm run dev        # http://localhost:3000
```

## Dokumen

- [AGENTS.md](AGENTS.md): panduan mengerjakan repo ini dan daftar perintah.
- [docs/soal-rules.md](docs/soal-rules.md): aturan soal dan tryout.
- [docs/sumber.md](docs/sumber.md): sumber materi.
- [DESIGN.md](DESIGN.md): aturan tampilan.

Bukan situs resmi BKN atau SSCASN.
