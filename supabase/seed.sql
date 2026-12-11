-- Soal contoh untuk pengembangan lokal saja (dijalankan oleh `supabase db reset`).
-- Sengaja palsu: bukan materi belajar, jangan dipakai di produksi.

insert into public.questions
  (test_type_code, topic_code, difficulty, body, options, answer_key, explanation, source_code)
values
  ('skb', 'T01', 'easy', '[Contoh] Soal 1: pilih opsi A.',
   '[{"text":"Opsi A"},{"text":"Opsi B"},{"text":"Opsi C"},{"text":"Opsi D"}]', 'A',
   'Ini soal contoh. Jawabannya A.', 'S4'),
  ('skb', 'T01', 'medium', '[Contoh] Soal 2: pilih opsi B.',
   '[{"text":"Opsi A"},{"text":"Opsi B"},{"text":"Opsi C"},{"text":"Opsi D"}]', 'B',
   'Ini soal contoh. Jawabannya B.', 'S4'),
  ('skb', 'T02', 'hard', '[Contoh] Soal 3: pilih opsi E.',
   '[{"text":"Opsi A"},{"text":"Opsi B"},{"text":"Opsi C"},{"text":"Opsi D"},{"text":"Opsi E"}]', 'E',
   'Ini soal contoh. Jawabannya E.', 'S4'),
  ('skb', 'T02', 'easy', '[Contoh] Soal 4 (draft): pilih opsi C.',
   '[{"text":"Opsi A"},{"text":"Opsi B"},{"text":"Opsi C"},{"text":"Opsi D"}]', 'C',
   'Ini soal contoh. Jawabannya C.', 'S4'),
  ('skb', 'T03', 'medium', '[Contoh] Soal 5 (draft): pilih opsi D.',
   '[{"text":"Opsi A"},{"text":"Opsi B"},{"text":"Opsi C"},{"text":"Opsi D"}]', 'D',
   'Ini soal contoh. Jawabannya D.', 'S4');

-- Insert selalu menghasilkan draft, jadi verifikasi dilakukan setelahnya.
update public.questions
set status = 'verified'
where body like '[Contoh] Soal _:%';
