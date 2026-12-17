-- Soal contoh untuk pengembangan lokal saja (dijalankan oleh `supabase db reset`).
-- Sengaja palsu: bukan materi belajar, jangan dipakai di produksi.

insert into public.questions
  (test_type_code, topic_code, difficulty, body, options, answer_key, explanation, source_code)
values
  ('skb', 'P01', 'easy', '[Contoh] Soal 1: pilih opsi A.',
   '[{"text":"Opsi A"},{"text":"Opsi B"},{"text":"Opsi C"},{"text":"Opsi D"}]', 'A',
   'Ini soal contoh. Jawabannya A.', 'S6'),
  ('skb', 'P01', 'medium', '[Contoh] Soal 2: pilih opsi B.',
   '[{"text":"Opsi A"},{"text":"Opsi B"},{"text":"Opsi C"},{"text":"Opsi D"}]', 'B',
   'Ini soal contoh. Jawabannya B.', 'S6'),
  ('skb', 'P02', 'hard', '[Contoh] Soal 3: pilih opsi E.',
   '[{"text":"Opsi A"},{"text":"Opsi B"},{"text":"Opsi C"},{"text":"Opsi D"},{"text":"Opsi E"}]', 'E',
   'Ini soal contoh. Jawabannya E.', 'S6'),
  ('skb', 'P02', 'easy', '[Contoh] Soal 4 (draft): pilih opsi C.',
   '[{"text":"Opsi A"},{"text":"Opsi B"},{"text":"Opsi C"},{"text":"Opsi D"}]', 'C',
   'Ini soal contoh. Jawabannya C.', 'S6'),
  ('skb', 'P03', 'medium', '[Contoh] Soal 5 (draft): pilih opsi D.',
   '[{"text":"Opsi A"},{"text":"Opsi B"},{"text":"Opsi C"},{"text":"Opsi D"}]', 'D',
   'Ini soal contoh. Jawabannya D.', 'S6');

-- Soal SKD selalu 5 opsi (aturan CAT BKN).
insert into public.questions
  (test_type_code, topic_code, difficulty, body, options, answer_key, explanation, source_code)
values
  ('skd', 'W04', 'easy', '[Contoh] Soal 6: contoh TWK, pilih opsi A.',
   '[{"text":"Opsi A"},{"text":"Opsi B"},{"text":"Opsi C"},{"text":"Opsi D"},{"text":"Opsi E"}]', 'A',
   'Ini soal contoh. Jawabannya A.', 'S12'),
  ('skd', 'I05', 'medium', '[Contoh] Soal 7: contoh TIU, pilih opsi B.',
   '[{"text":"Opsi A"},{"text":"Opsi B"},{"text":"Opsi C"},{"text":"Opsi D"},{"text":"Opsi E"}]', 'B',
   'Ini soal contoh. Jawabannya B.', 'S12');

-- Insert selalu menghasilkan draft, jadi verifikasi dilakukan setelahnya.
update public.questions
set status = 'verified'
where body like '[Contoh] Soal _:%';
