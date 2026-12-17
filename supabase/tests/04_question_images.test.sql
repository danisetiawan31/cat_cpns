-- Gambar soal: bucket Storage dan aturan opsi hanya-gambar.
begin;
create extension if not exists pgtap with schema extensions;
select plan(13);

insert into public.test_types values ('tst', 'Tes', 10, 10, 5, 0);
insert into public.topics values ('tst', 'X01', 'Topik', 'core');

create function pg_temp.add_question(patch jsonb default '{}') returns uuid language sql as $$
  insert into public.questions (test_type_code, topic_code, difficulty, body, image_url, options, answer_key)
  select r.test_type_code, r.topic_code, r.difficulty, r.body, r.image_url, r.options, r.answer_key
  from jsonb_populate_record(null::public.questions, jsonb_build_object(
    'test_type_code','tst','topic_code','X01','difficulty','easy','body','Soal uji',
    'options', '[{"text":"a"},{"text":"b"},{"text":"c"},{"text":"d"}]'::jsonb,
    'answer_key','A') || patch) r
  returning id
$$;

-- Bucket
select is((select public from storage.buckets where id = 'question-images'), true, 'bucket gambar soal dibaca publik');
select is((select file_size_limit from storage.buckets where id = 'question-images'), 2097152::bigint, 'batas 2 MB per berkas');
select is(
  (select array(select unnest(allowed_mime_types) order by 1) from storage.buckets where id = 'question-images'),
  array['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp'],
  'hanya PNG, JPEG, WebP, dan SVG');

-- Aturan opsi
select lives_ok($$ select pg_temp.add_question('{"image_url":"https://contoh.test/soal.png"}') $$, 'gambar soal diterima');
select lives_ok($$ select pg_temp.add_question('{"options":[
  {"text":"","image_url":"https://contoh.test/a.svg"},{"text":"","image_url":"https://contoh.test/b.svg"},
  {"text":"","image_url":"https://contoh.test/c.svg"},{"text":"","image_url":"https://contoh.test/d.svg"}]}') $$,
  'opsi hanya gambar (teks kosong) diterima');
select lives_ok($$ select pg_temp.add_question('{"options":[
  {"image_url":"https://contoh.test/a.svg"},{"text":"b"},{"text":"c"},{"text":"d"}]}') $$,
  'opsi tanpa kunci text tapi bergambar diterima');
select lives_ok($$ select pg_temp.add_question('{"options":[
  {"text":"a","image_url":"https://contoh.test/a.svg"},{"text":"b"},{"text":"c"},{"text":"d"}]}') $$,
  'opsi berteks dan bergambar diterima');
select throws_ok($$ select pg_temp.add_question('{"options":[{"text":""},{"text":"b"},{"text":"c"},{"text":"d"}]}') $$,
  '23514', null, 'opsi tanpa teks dan tanpa gambar ditolak');
select throws_ok($$ select pg_temp.add_question('{"options":[{"text":" ","image_url":" "},{"text":"b"},{"text":"c"},{"text":"d"}]}') $$,
  '23514', null, 'opsi hanya spasi ditolak');
select throws_ok($$ select pg_temp.add_question('{"options":[{"text":"a","image_url":5},{"text":"b"},{"text":"c"},{"text":"d"}]}') $$,
  '23514', null, 'image_url bukan string ditolak');
select throws_ok($$ select pg_temp.add_question('{"options":[{"text":5,"image_url":"https://contoh.test/a.svg"},{"text":"b"},{"text":"c"},{"text":"d"}]}') $$,
  '23514', null, 'text bukan string ditolak walau ada gambar');

-- Hanya server yang boleh menulis ke bucket
set local role anon;
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('question-images', 'anon.png') $$,
  '42501', null, 'peserta tidak bisa mengunggah');
reset role;
set local role authenticated;
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('question-images', 'akun.png') $$,
  '42501', null, 'akun biasa tidak bisa mengunggah');
reset role;

select * from finish();
rollback;
