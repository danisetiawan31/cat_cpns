-- Data acuan yang ikut ke setiap lingkungan (dari migrasi, bukan seed).
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

select results_eq(
  $$ select question_count, duration_minutes, correct_score, wrong_score from public.test_types where code = 'skb' $$,
  $$ values (100, 90, 5, 0) $$, 'aturan SKB');
select is((select count(*) from public.topics where test_type_code = 'skb' and category = 'core'), 6::bigint, '6 topik utama');
select is((select count(*) from public.topics where test_type_code = 'skb' and category = 'supplementary'), 0::bigint, 'tanpa topik pembanding');
select is((select count(*) from public.sources), 5::bigint, '5 sumber');

select results_eq(
  $$ select question_count, duration_minutes, correct_score, wrong_score from public.test_types where code = 'skd' $$,
  $$ values (110, 100, 5, 0) $$, 'aturan SKD');
select results_eq(
  $$ select code, question_count, passing_score, scoring from public.sections where test_type_code = 'skd' order by position $$,
  $$ values ('TWK', 30, 65, 'key'), ('TIU', 35, 80, 'key'), ('TKP', 45, 166, 'points') $$, 'subtes SKD');
select is((select sum(question_count) from public.sections where test_type_code = 'skd'),
  (select question_count::bigint from public.test_types where code = 'skd'), 'jumlah soal subtes pas');
select results_eq(
  $$ select section_code, count(*) from public.topics where test_type_code = 'skd' group by section_code order by section_code $$,
  $$ values ('TIU', 10::bigint), ('TKP', 6::bigint), ('TWK', 8::bigint) $$, 'topik per subtes, tanpa yang kosong');
select is((select count(*) from public.sources where code = 'S12'), 1::bigint, 'sumber SKD');

select * from finish();
rollback;
