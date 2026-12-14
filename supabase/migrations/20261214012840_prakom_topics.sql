-- Materi SKB dialihkan dari Penata Kelola Informatika SPBE ke Pranata Komputer Ahli Pertama
-- (Materi Pokok SKB 2024 BKN nomor 404).
-- Hanya soal contoh yang dihapus. Soal lain yang masih menunjuk topik atau sumber lama
-- sengaja membuat migrasi ini gagal (foreign key).

delete from public.questions
where test_type_code = 'skb' and (body like '[Contoh]%' or body like '[Uji]%');

delete from public.topics
where test_type_code = 'skb' and (code like 'T%' or code in ('P07', 'P08'));

update public.topics
set category = 'core', name = v.name
from (values
  ('P01', 'Manajemen layanan TI'),
  ('P02', 'Pengelolaan data'),
  ('P03', 'Manajemen risiko TI'),
  ('P04', 'Infrastruktur TI'),
  ('P05', 'IT Enterprise'),
  ('P06', 'Sistem informasi dan multimedia')
) as v (code, name)
where topics.test_type_code = 'skb' and topics.code = v.code;

delete from public.sources where code in ('S2', 'S3', 'S4', 'S5', 'S8', 'S9', 'S10');

-- Kode topik unik di semua jenis tes, supaya alamat /latihan/<kode> tidak bisa rancu.
alter table public.topics add constraint topics_code_key unique (code);
