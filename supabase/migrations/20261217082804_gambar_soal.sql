-- Gambar di soal (rancangan: docs/superpowers/specs/2026-12-17-gambar-soal-design.md).
--
-- 1. Bucket Storage untuk gambar soal dan opsi. Dibaca publik karena peserta
--    tidak punya akun dan gambar bukan rahasia (kunci jawaban tidak ada di
--    gambar). Tidak ada kebijakan tulis untuk anon maupun authenticated: hanya
--    server (secret key, lewat URL unggah bertanda tangan) yang bisa menulis.
-- 2. Opsi boleh hanya berisi gambar (soal figural), jadi teksnya boleh kosong
--    bila ada image_url.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'question-images',
  'question-images',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do nothing;

create or replace function private.is_valid_options(options jsonb)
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
        -- Bila ada, text dan image_url harus berupa string.
        or (option ? 'text' and jsonb_typeof(option -> 'text') <> 'string')
        or (option ? 'image_url' and jsonb_typeof(option -> 'image_url') <> 'string')
        -- Tiap opsi punya teks atau gambar.
        or not (
          coalesce(option ->> 'text', '') ~ '\S'
          or coalesce(option ->> 'image_url', '') ~ '\S'
        )
    )
  end
$$;
