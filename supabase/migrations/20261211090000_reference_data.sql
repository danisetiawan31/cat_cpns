-- Data acuan SKB. Disalin dari docs/soal-rules.md (bagian 1 dan 5) dan docs/sumber.md.
-- Daftar topik masih sementara; ubah lewat migrasi baru begitu materi pokok resmi terbit.

insert into public.test_types (code, name, question_count, duration_minutes, correct_score, wrong_score)
values ('skb', 'Seleksi Kompetensi Bidang', 100, 90, 5, 0);

insert into public.topics (test_type_code, code, name, category) values
  ('skb', 'T01', 'Dasar hukum, prinsip, dan unsur SPBE', 'core'),
  ('skb', 'T02', 'Tata kelola SPBE: rencana induk, arsitektur, peta rencana, anggaran, proses bisnis', 'core'),
  ('skb', 'T03', 'Data dan informasi SPBE, manajemen data, Satu Data Indonesia', 'core'),
  ('skb', 'T04', 'Infrastruktur SPBE: pusat data nasional, jaringan intra pemerintah, sistem penghubung layanan', 'core'),
  ('skb', 'T05', 'Aplikasi SPBE: aplikasi umum dan aplikasi khusus, kode sumber terbuka', 'core'),
  ('skb', 'T06', 'Keamanan SPBE dan manajemen keamanan informasi', 'core'),
  ('skb', 'T07', 'Layanan SPBE dan manajemen layanan SPBE', 'core'),
  ('skb', 'T08', 'Manajemen SPBE: risiko, aset TIK, sumber daya manusia, pengetahuan, perubahan', 'core'),
  ('skb', 'T09', 'Audit TIK SPBE: infrastruktur, aplikasi, keamanan', 'core'),
  ('skb', 'T10', 'Arsitektur SPBE Nasional: lima unsur, enam domain, referensi arsitektur, inisiatif strategis', 'core'),
  ('skb', 'T11', 'Jabatan Penata Kelola Informatika SPBE: kedudukan, tugas, jenjang, kegiatan Ahli Pertama (identifikasi dan verifikasi data aplikasi dan infrastruktur SPBE), kualifikasi', 'core'),
  ('skb', 'T12', 'Penyelenggara, percepatan, serta pemantauan dan evaluasi SPBE', 'core'),
  ('skb', 'P01', 'Manajemen layanan TI', 'supplementary'),
  ('skb', 'P02', 'Pengelolaan data dan informasi', 'supplementary'),
  ('skb', 'P03', 'Manajemen risiko TI', 'supplementary'),
  ('skb', 'P04', 'Infrastruktur TI dan komputasi awan', 'supplementary'),
  ('skb', 'P05', 'IT Enterprise dan arsitektur enterprise', 'supplementary'),
  ('skb', 'P06', 'Sistem informasi dan multimedia', 'supplementary'),
  ('skb', 'P07', 'Keamanan siber', 'supplementary'),
  ('skb', 'P08', 'Audit TI dan pengendalian internal', 'supplementary');

insert into public.sources (code, name, url) values
  ('S1', 'Pengumuman seleksi Kemenkum SEK.2-KP.02.01-326', 'https://casn.kemenkum.go.id/download/1'),
  ('S2', 'Permen PANRB 17/2023, JF bidang komunikasi dan informatika', 'https://peraturan.bpk.go.id/Download/326186/2023permenpanrb017.pdf'),
  ('S3', 'Permen Komdigi 11/2025, juknis JF Pengendali Sistem Elektronik dan Data dan JF Penata Kelola Informatika SPBE', 'https://jdih.komdigi.go.id/index.php/produk_hukum/unduh/id/970/t/peraturan+menteri+komunikasi+dan+digital+nomor+11+tahun+2025'),
  ('S4', 'Perpres 95/2018, Sistem Pemerintahan Berbasis Elektronik', 'https://peraturan.go.id/files/ps95-2018.pdf'),
  ('S5', 'Perpres 132/2022, Arsitektur SPBE Nasional', 'https://peraturan.go.id/files/Salinan+Perpres+Nomor+132+Tahun+2022.pdf'),
  ('S6', 'Materi Pokok SKB dengan CAT CPNS 2024 (BKN)', 'https://www.bkn.go.id/storage/2024/11/5457_Materi-Pokok-SKB-dengan-CAT-Pengadaan-CPNS-TA-2024.pdf'),
  ('S7', 'Peraturan BKN 11/2019, Pedoman Penyusunan Soal SKB dan Pengintegrasian ke Sistem CAT BKN', 'https://peraturan.go.id/files/bn760-2019.pdf'),
  ('S8', 'Permen PANRB 5/2020, Pedoman Manajemen Risiko SPBE', 'https://peraturan.bpk.go.id/Details/143664/permen-pan-rb-no-5-tahun-2020'),
  ('S9', 'Peraturan BSSN 4/2021, Pedoman Manajemen Keamanan Informasi SPBE dan Standar Teknis dan Prosedur Keamanan SPBE', 'https://peraturan.go.id/files/bn541-2021.pdf'),
  ('S10', 'Permen Kominfo 16/2022, Kebijakan Umum Penyelenggaraan Audit TIK', 'https://peraturan.bpk.go.id/Download/312289/2022permen16..pdf'),
  ('S11', 'Perpres 39/2019, Satu Data Indonesia', 'https://peraturan.go.id/files/ps39-2019.pdf');
