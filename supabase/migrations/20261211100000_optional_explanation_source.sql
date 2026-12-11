-- Pembahasan dan sumber boleh kosong, supaya mengisi soal tidak terhambat
-- (permintaan pemilik proyek, 2026-12-11). Teks kosong tetap ditolak; kosong = null.

alter table public.questions
  alter column explanation drop not null,
  alter column source_code drop not null;
