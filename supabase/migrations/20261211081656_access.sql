-- Hak akses. Peserta (anon) tidak punya akses langsung ke tabel apa pun;
-- server Next.js yang membaca memakai secret key (role service_role).

-- security definer: supaya policy bisa memeriksa tabel admins tanpa terkena RLS.
create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  )
$$;

revoke execute on function private.is_admin() from public;
revoke execute on function private.is_valid_options(jsonb) from public;
grant usage on schema private to authenticated, service_role;
grant execute on function private.is_admin() to authenticated, service_role;
grant execute on function private.is_valid_options(jsonb) to authenticated, service_role;

-- Hak tabel ditulis eksplisit, tidak mengandalkan bawaan Supabase.
revoke all on public.test_types, public.topics, public.sources, public.questions, public.admins
  from anon, authenticated;

grant select on public.test_types, public.admins to authenticated;
grant select, insert, update, delete on public.questions, public.topics, public.sources to authenticated;
grant select, insert, update, delete
  on public.test_types, public.topics, public.sources, public.questions, public.admins
  to service_role;

create policy "admin manages questions" on public.questions
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "admin manages topics" on public.topics
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "admin manages sources" on public.sources
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "admin reads test types" on public.test_types
  for select to authenticated
  using ((select private.is_admin()));

-- Akun hanya bisa melihat barisnya sendiri. Admin ditambah lewat SQL, bukan lewat API.
create policy "user reads own admin row" on public.admins
  for select to authenticated
  using (user_id = (select auth.uid()));
