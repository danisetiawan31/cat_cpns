-- Bank soal CAT: tabel, aturan data, dan trigger.
-- Rancangan: docs/superpowers/specs/2026-12-11-database-design.md

-- Schema "private" tidak diekspos lewat Data API; tempat fungsi internal.
create schema if not exists private;

-- 4 sampai 5 opsi, masing-masing objek dengan "text" yang tidak kosong.
create function private.is_valid_options(options jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
    when jsonb_typeof(options) <> 'array' then false
    when jsonb_array_length(options) not between 4 and 5 then false
    else not exists (
      select 1
      from jsonb_array_elements(options) as option
      where jsonb_typeof(option) <> 'object'
        or jsonb_typeof(option -> 'text') is distinct from 'string'
        or option ->> 'text' !~ '\S'
    )
  end
$$;

create table public.test_types (
  code text primary key,
  name text not null,
  question_count integer not null check (question_count > 0),
  duration_minutes integer not null check (duration_minutes > 0),
  correct_score integer not null check (correct_score > 0),
  wrong_score integer not null default 0 -- juga dipakai untuk jawaban kosong
);

create table public.topics (
  test_type_code text not null references public.test_types (code),
  code text not null,
  name text not null,
  category text not null check (category in ('core', 'supplementary')),
  primary key (test_type_code, code)
);

create table public.sources (
  code text primary key,
  name text not null,
  url text not null
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  test_type_code text not null,
  topic_code text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  body text not null check (body ~ '\S'),
  image_url text,
  options jsonb not null check (private.is_valid_options(options)),
  answer_key text not null,
  explanation text not null check (explanation ~ '\S'),
  source_code text not null references public.sources (code),
  source_detail text,
  status text not null default 'draft' check (status in ('draft', 'verified')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (test_type_code, topic_code) references public.topics (test_type_code, code),
  -- Kunci harus huruf A-E yang menunjuk opsi yang ada.
  constraint questions_answer_key_check check (
    answer_key in ('A', 'B', 'C', 'D', 'E')
    and case
      when jsonb_typeof(options) = 'array'
        then ascii(answer_key) - ascii('A') < jsonb_array_length(options)
      else false
    end
  )
);

create index questions_topic_status_idx on public.questions (test_type_code, topic_code, status);
create index questions_source_idx on public.questions (source_code);

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Soal baru (termasuk hasil impor) selalu draft.
create function private.questions_force_draft()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.status := 'draft';
  return new;
end
$$;

create trigger questions_force_draft
before insert on public.questions
for each row execute function private.questions_force_draft();

-- Mengedit isi soal terverifikasi mengembalikannya ke draft.
create function private.questions_before_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status = 'verified' and (
    new.test_type_code, new.topic_code, new.difficulty, new.body, new.image_url,
    new.options, new.answer_key, new.explanation, new.source_code, new.source_detail
  ) is distinct from (
    old.test_type_code, old.topic_code, old.difficulty, old.body, old.image_url,
    old.options, old.answer_key, old.explanation, old.source_code, old.source_detail
  ) then
    new.status := 'draft';
  end if;

  new.updated_at := now();
  return new;
end
$$;

create trigger questions_before_update
before update on public.questions
for each row execute function private.questions_before_update();

-- RLS aktif tanpa policy = tertutup. Policy ada di migrasi hak akses.
alter table public.test_types enable row level security;
alter table public.topics enable row level security;
alter table public.sources enable row level security;
alter table public.questions enable row level security;
alter table public.admins enable row level security;
