-- SKD: jenis tes, subtes, topik, dan sumber. Semua perubahan menambah.
-- Rancangan: docs/superpowers/specs/2026-12-14-skd-skb-design.md (tahap 2).

insert into public.test_types (code, name, question_count, duration_minutes, correct_score, wrong_score)
values ('skd', 'Seleksi Kompetensi Dasar', 110, 100, 5, 0);

create table public.sections (
  test_type_code text not null references public.test_types (code),
  code text not null,
  name text not null,
  position integer not null check (position > 0),
  question_count integer not null check (question_count > 0),
  passing_score integer not null check (passing_score > 0),
  -- 'points' = nilai per opsi (TKP); soalnya belum bisa diisi.
  scoring text not null default 'key' check (scoring in ('key', 'points')),
  primary key (test_type_code, code),
  unique (test_type_code, position)
);

alter table public.sections enable row level security;
revoke all on public.sections from anon, authenticated;
grant select on public.sections to authenticated;
grant select, insert, update, delete on public.sections to service_role;
create policy "admin reads sections" on public.sections
  for select to authenticated
  using ((select private.is_admin()));

insert into public.sections (test_type_code, code, name, position, question_count, passing_score, scoring) values
  ('skd', 'TWK', 'Wawasan Kebangsaan', 1, 30, 65, 'key'),
  ('skd', 'TIU', 'Intelegensia Umum', 2, 35, 80, 'key'),
  ('skd', 'TKP', 'Karakteristik Pribadi', 3, 45, 166, 'points');

-- Subtes harus milik jenis tes topik itu; topik tanpa subtes (SKB) dibiarkan kosong.
alter table public.topics add column section_code text;
alter table public.topics add constraint topics_section_fkey
  foreign key (test_type_code, section_code) references public.sections (test_type_code, code);

insert into public.topics (test_type_code, section_code, code, name, category) values
  ('skd', 'TWK', 'W01', 'Nasionalisme', 'core'),
  ('skd', 'TWK', 'W02', 'Integritas', 'core'),
  ('skd', 'TWK', 'W03', 'Bela negara', 'core'),
  ('skd', 'TWK', 'W04', 'Pancasila', 'core'),
  ('skd', 'TWK', 'W05', 'UUD 1945', 'core'),
  ('skd', 'TWK', 'W06', 'NKRI', 'core'),
  ('skd', 'TWK', 'W07', 'Bhinneka Tunggal Ika', 'core'),
  ('skd', 'TWK', 'W08', 'Bahasa Indonesia', 'core'),
  ('skd', 'TIU', 'I01', 'Silogisme', 'core'),
  ('skd', 'TIU', 'I02', 'Penalaran induktif', 'core'),
  ('skd', 'TIU', 'I03', 'Analitis', 'core'),
  ('skd', 'TIU', 'I04', 'Berhitung', 'core'),
  ('skd', 'TIU', 'I05', 'Deret angka', 'core'),
  ('skd', 'TIU', 'I06', 'Perbandingan kuantitatif', 'core'),
  ('skd', 'TIU', 'I07', 'Soal cerita', 'core'),
  ('skd', 'TIU', 'I08', 'Serial gambar', 'core'),
  ('skd', 'TIU', 'I09', 'Analogi gambar', 'core'),
  ('skd', 'TIU', 'I10', 'Penalaran matriks', 'core'),
  ('skd', 'TKP', 'K01', 'Pelayanan publik', 'core'),
  ('skd', 'TKP', 'K02', 'Jejaring kerja', 'core'),
  ('skd', 'TKP', 'K03', 'Sosial budaya', 'core'),
  ('skd', 'TKP', 'K04', 'Teknologi informasi dan komunikasi', 'core'),
  ('skd', 'TKP', 'K05', 'Profesionalisme', 'core'),
  ('skd', 'TKP', 'K06', 'Anti radikalisme', 'core');

insert into public.sources (code, name, url) values
  ('S12', 'Kepmenpanrb 674/2026, Nilai Ambang Batas SKD',
   'https://casn.pertanian.go.id/berkas/01a217a8-9b51-7758-9154-2bc118959bc9/2026kepmenpanrb674.pdf');
