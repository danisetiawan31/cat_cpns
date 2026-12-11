-- Data acuan yang ikut ke setiap lingkungan (dari migrasi, bukan seed).
begin;
create extension if not exists pgtap with schema extensions;
select plan(4);

select results_eq(
  $$ select question_count, duration_minutes, correct_score, wrong_score from public.test_types where code = 'skb' $$,
  $$ values (100, 90, 5, 0) $$, 'aturan SKB');
select is((select count(*) from public.topics where test_type_code = 'skb' and category = 'core'), 12::bigint, '12 topik utama');
select is((select count(*) from public.topics where test_type_code = 'skb' and category = 'supplementary'), 8::bigint, '8 topik pembanding');
select is((select count(*) from public.sources), 11::bigint, '11 sumber');

select * from finish();
rollback;
