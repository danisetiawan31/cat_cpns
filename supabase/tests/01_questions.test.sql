-- Aturan data soal: constraint dan trigger pada public.questions.
begin;
create extension if not exists pgtap with schema extensions;
select plan(18);

insert into public.test_types values ('tst', 'Tes', 10, 10, 5, 0), ('oth', 'Lain', 10, 10, 5, 0);
insert into public.topics values ('tst', 'X01', 'Topik', 'core'), ('oth', 'Y01', 'Topik lain', 'core');
insert into public.sources values ('SX', 'Sumber uji', 'https://example.com');

-- helper: sisipkan soal valid, dengan sebagian nilai diganti lewat patch
create function pg_temp.add_question(patch jsonb default '{}') returns uuid language sql as $$
  insert into public.questions (test_type_code, topic_code, difficulty, body, options, answer_key, explanation, source_code, status)
  select r.test_type_code, r.topic_code, r.difficulty, r.body, r.options, r.answer_key, r.explanation, r.source_code, r.status
  from jsonb_populate_record(null::public.questions, jsonb_build_object(
    'test_type_code','tst','topic_code','X01','difficulty','easy','body','Soal uji',
    'options', '[{"text":"a"},{"text":"b"},{"text":"c"},{"text":"d"}]'::jsonb,
    'answer_key','A','explanation','Karena a','source_code','SX','status','draft') || patch) r
  returning id
$$;

select lives_ok($$ select pg_temp.add_question() $$, 'soal valid diterima');
select lives_ok($$ select pg_temp.add_question('{"explanation":null,"source_code":null}') $$, 'pembahasan dan sumber boleh kosong');
select throws_ok($$ select pg_temp.add_question('{"options":[{"text":"a"},{"text":"b"},{"text":"c"}]}') $$, '23514', null, '3 opsi ditolak');
select throws_ok($$ select pg_temp.add_question('{"options":[{"text":"a"},{"text":"b"},{"text":"c"},{"text":"d"},{"text":"e"},{"text":"f"}]}') $$, '23514', null, '6 opsi ditolak');
select throws_ok($$ select pg_temp.add_question('{"answer_key":"E"}') $$, '23514', null, 'kunci di luar opsi ditolak');
select throws_ok($$ select pg_temp.add_question('{"answer_key":"a"}') $$, '23514', null, 'kunci huruf kecil ditolak');
select throws_ok($$ select pg_temp.add_question('{"options":[{"teks":"a"},{"text":"b"},{"text":"c"},{"text":"d"}]}') $$, '23514', null, 'opsi tanpa text ditolak');
select throws_ok($$ select pg_temp.add_question('{"body":"   "}') $$, '23514', null, 'teks soal kosong ditolak');
select throws_ok($$ select pg_temp.add_question('{"explanation":" "}') $$, '23514', null, 'pembahasan kosong ditolak');
select throws_ok($$ select pg_temp.add_question('{"body":"\n\t "}') $$, '23514', null, 'teks soal hanya baris baru ditolak');
select throws_ok($$ select pg_temp.add_question('{"difficulty":"mudah"}') $$, '23514', null, 'difficulty tak dikenal ditolak');
select throws_ok($$ select pg_temp.add_question('{"topic_code":"Y01"}') $$, '23503', null, 'topik jenis tes lain ditolak');

create temp table q as select pg_temp.add_question('{"status":"verified","body":"Impor"}') as id;
select is((select status from public.questions where id = (select id from q)), 'draft', 'soal baru selalu draft');

update public.questions set status = 'verified' where id = (select id from q);
select is((select status from public.questions where id = (select id from q)), 'verified', 'verifikasi tidak memicu draft');

update public.questions set body = 'Diubah', status = 'verified' where id = (select id from q);
select is((select status from public.questions where id = (select id from q)), 'draft', 'edit isi mengembalikan ke draft');

select throws_ok($$ insert into public.topics values ('oth', 'X01', 'Kode kembar', 'core') $$, '23505', null, 'kode topik unik di semua jenis tes');

select throws_ok($$ insert into public.topics values ('tst', 'X09', 'Topik', 'core', 'TWK') $$,
  '23503', null, 'subtes milik jenis tes lain ditolak');
select throws_ok($$ insert into public.sections values ('tst', 'S1', 'Subtes', 1, 10, 1, 'lain') $$,
  '23514', null, 'cara penilaian tak dikenal ditolak');

select * from finish();
rollback;
