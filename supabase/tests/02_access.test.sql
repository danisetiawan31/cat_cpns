-- Hak akses: peserta (anon), akun biasa, dan admin.
begin;
create extension if not exists pgtap with schema extensions;
select plan(24);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'biasa@example.com');
insert into public.admins (user_id) values ('00000000-0000-0000-0000-00000000000a');
insert into public.test_types values ('tst', 'Tes', 10, 10, 5, 0);
insert into public.topics values ('tst', 'X01', 'Topik', 'core');
insert into public.sources values ('SX', 'Sumber uji', 'https://example.com');

prepare add_q as insert into public.questions (test_type_code, topic_code, difficulty, body, options, answer_key, explanation, source_code)
  values ('tst','X01','easy','Soal','[{"text":"a"},{"text":"b"},{"text":"c"},{"text":"d"}]','A','Karena','SX');
execute add_q;

set local role anon;
select throws_ok('select * from public.questions', '42501', null, 'peserta tidak bisa membaca soal');
select throws_ok('select * from public.topics', '42501', null, 'peserta tidak bisa membaca topik');
select throws_ok('select * from public.admins', '42501', null, 'peserta tidak bisa membaca admin');
select throws_ok('select * from public.test_types', '42501', null, 'peserta tidak bisa membaca aturan tes');
select throws_ok('select * from public.sources', '42501', null, 'peserta tidak bisa membaca sumber');

select throws_ok('select * from public.sections', '42501', null, 'peserta tidak bisa membaca subtes');

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select is((select count(*) from public.sections), 0::bigint, 'bukan admin tidak melihat subtes');
select is((select count(*) from public.questions), 0::bigint, 'bukan admin tidak melihat soal');
select throws_ok('execute add_q', '42501', null, 'bukan admin tidak bisa menambah soal');
select throws_ok($$ insert into public.admins (user_id) values ('00000000-0000-0000-0000-00000000000b') $$, '42501', null, 'tidak bisa mengangkat diri jadi admin');
select throws_ok($$ insert into public.topics values ('tst', 'X02', 'Baru', 'core') $$, '42501', null, 'bukan admin tidak bisa menambah topik');
select throws_ok($$ insert into public.sources values ('SY', 'Baru', 'https://example.com') $$, '42501', null, 'bukan admin tidak bisa menambah sumber');
select is((select count(*) from public.topics), 0::bigint, 'bukan admin tidak melihat topik');
select is((select count(*) from public.sources), 0::bigint, 'bukan admin tidak melihat sumber');
select is((select count(*) from public.test_types), 0::bigint, 'bukan admin tidak melihat aturan tes');

-- Di bawah RLS, update dan delete yang ditolak tidak error: hanya mengenai 0 baris.
with changed as (update public.questions set body = 'Dibajak' returning 1)
select is((select count(*) from changed), 0::bigint, 'bukan admin tidak bisa mengubah soal');
with removed as (delete from public.questions returning 1)
select is((select count(*) from removed), 0::bigint, 'bukan admin tidak bisa menghapus soal');
with changed as (update public.topics set name = 'Dibajak' returning 1)
select is((select count(*) from changed), 0::bigint, 'bukan admin tidak bisa mengubah topik');
with changed as (update public.sources set name = 'Dibajak' returning 1)
select is((select count(*) from changed), 0::bigint, 'bukan admin tidak bisa mengubah sumber');

set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select is((select count(*) from public.questions where test_type_code = 'tst'), 1::bigint, 'admin melihat soal');
select lives_ok('execute add_q', 'admin bisa menambah soal');
select lives_ok($$ insert into public.topics values ('tst', 'X03', 'Baru', 'core') $$, 'admin bisa menambah topik');
select is((select count(*) from public.sections where test_type_code = 'skd'), 3::bigint, 'admin melihat subtes');
select throws_ok($$ insert into public.sections values ('tst', 'S1', 'Subtes', 1, 10, 1, 'key') $$,
  '42501', null, 'subtes tidak bisa ditambah lewat API');

select * from finish();
rollback;
