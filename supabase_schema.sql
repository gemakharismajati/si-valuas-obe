-- ============================================================================
-- SI-VALUAS OBE — DATABASE SCHEMA & SEED DATA (SUPABASE / POSTGRESQL)
-- Program Studi Sistem Informasi, Fakultas Sains dan Teknologi
-- Universitas PGRI Yogyakarta
-- ============================================================================

-- 1. Tabel Utama: courses_uas
CREATE TABLE IF NOT EXISTS public.courses_uas (
  id INTEGER PRIMARY KEY,
  nama_mk TEXT NOT NULL,
  kode_mk TEXT NOT NULL,
  kelas TEXT NOT NULL,
  dosen_pengampu TEXT NOT NULL,
  dosen_pengembang_rps TEXT NOT NULL DEFAULT '',
  ketua_rmk TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'belum_upload' CHECK (status IN ('belum_upload', 'menunggu_rmk', 'revisi', 'disetujui_rmk', 'disahkan_kaprodi')),
  rps_file_url TEXT,
  rps_file_name TEXT,
  soal_file_url TEXT,
  soal_file_name TEXT,
  obe_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  validasi_rmk JSONB NOT NULL DEFAULT '{}'::jsonb,
  catatan_kaprodi TEXT DEFAULT '',
  tanggal_pengesahan_kaprodi TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Enable Row Level Security (RLS) dengan kebijakan terbuka (Mode 1-Klik Tanpa Login)
ALTER TABLE public.courses_uas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read courses_uas" ON public.courses_uas;
CREATE POLICY "Allow public read courses_uas" ON public.courses_uas FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert courses_uas" ON public.courses_uas;
CREATE POLICY "Allow public insert courses_uas" ON public.courses_uas FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update courses_uas" ON public.courses_uas;
CREATE POLICY "Allow public update courses_uas" ON public.courses_uas FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Allow public delete courses_uas" ON public.courses_uas;
CREATE POLICY "Allow public delete courses_uas" ON public.courses_uas FOR DELETE USING (true);

-- 3. Buat Storage Bucket 'uas-files' untuk menyimpan file PDF RPS & Soal UAS
INSERT INTO storage.buckets (id, name, public)
VALUES ('uas-files', 'uas-files', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public Read uas-files" ON storage.objects;
CREATE POLICY "Public Read uas-files" ON storage.objects FOR SELECT USING (bucket_id = 'uas-files');

DROP POLICY IF EXISTS "Public Insert uas-files" ON storage.objects;
CREATE POLICY "Public Insert uas-files" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'uas-files');

DROP POLICY IF EXISTS "Public Update uas-files" ON storage.objects;
CREATE POLICY "Public Update uas-files" ON storage.objects FOR UPDATE USING (bucket_id = 'uas-files');

DROP POLICY IF EXISTS "Public Delete uas-files" ON storage.objects;
CREATE POLICY "Public Delete uas-files" ON storage.objects FOR DELETE USING (bucket_id = 'uas-files');

-- 4. Aktifkan Realtime agar perubahan antar dosen langsung sinkron
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'courses_uas'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.courses_uas;
  END IF;
END $$;

-- 5. Seed 29 Data Matakuliah Prodi Sistem Informasi UPY
INSERT INTO public.courses_uas (id, nama_mk, kode_mk, kelas, dosen_pengampu, dosen_pengembang_rps, ketua_rmk, status, obe_data) VALUES
  (1, 'Studi Dunia Kerja', 'FT101', '24 A1, 24 B1', 'Faqihuddin Al Anshori, S.T., M.Kom.', 'Wibawa, S.Si., M.Kom.', '', 'belum_upload', '{}'::jsonb),
  (2, 'Logika Matematika', 'SI17101', '26 A1', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'belum_upload', '{}'::jsonb),
  (3, 'Seni dan Olahraga', 'SI17102', '26 A1', 'Agus Pribadi, M.Or.', 'Gema Kharismajati, S.Kom., M.Kom.', 'Faqihuddin Al Anshori, S.T., M.Kom.', 'belum_upload', '{}'::jsonb),
  (4, 'Manajemen Bisnis dan Ekonomi', 'SI17103', '26 A1', 'Adhi Prakosa, S.E., M.Sc.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Gema Kharismajati, S.Kom., M.Kom.', 'belum_upload', '{}'::jsonb),
  (5, 'Design Thinking', 'SI17104', '26 A1', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Gema Kharismajati, S.Kom., M.Kom.', 'belum_upload', '{}'::jsonb),
  (6, 'Algoritma dan Pemrograman', 'SI17105', '26 A1', 'Gema Kharismajati, S.Kom., M.Kom.', 'Gema Kharismajati, S.Kom., M.Kom.', 'Gema Kharismajati, S.Kom., M.Kom.', 'belum_upload', '{}'::jsonb),
  (7, 'Praktikum Algoritma & Pemrograman', 'SI17106', '26 A1', 'Gema Kharismajati, S.Kom., M.Kom.', 'Gema Kharismajati, S.Kom., M.Kom.', 'Gema Kharismajati, S.Kom., M.Kom.', 'belum_upload', '{}'::jsonb),
  (8, 'Paket Aplikasi Perkantoran', 'SI17107', '26 A1', 'Faqihuddin Al Anshori, S.T., M.Kom.', 'Faqihuddin Al Anshori, S.T., M.Kom.', 'Rianto, S.Kom., M.T.', 'belum_upload', '{}'::jsonb),
  (9, 'Arsitektur Komputer & Sistem Operasi', 'SI17108', '26 A1', 'Rianto, S.Kom., M.T.', 'Rianto, S.Kom., M.T.', 'Rianto, S.Kom., M.T.', 'belum_upload', '{}'::jsonb),
  (10, 'Manajemen Layanan Teknologi Informasi', 'SI17118', '25 A1', 'Faqihuddin Al Anshori, S.T., M.Kom.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Rianto, S.Kom., M.T.', 'belum_upload', '{}'::jsonb),
  (11, 'Sistem Manajemen Basis Data', 'SI17119', '25 A1', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'belum_upload', '{}'::jsonb),
  (12, 'Praktikum Sistem Manajemen Basis Data', 'SI17120', '25 A1', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'belum_upload', '{}'::jsonb),
  (13, 'Rekayasa Kebutuhan Perangkat Lunak', 'SI17121', '25 A1', 'Gema Kharismajati, S.Kom., M.Kom.', 'Gema Kharismajati, S.Kom., M.Kom.', 'Gema Kharismajati, S.Kom., M.Kom.', 'belum_upload', '{}'::jsonb),
  (14, 'Bahasa Inggris II (Reading & Writing)', 'SI17122', '25 A1', 'Dr. Sujatmiko, S.Pd.Ing., M.Hum.', 'Dr. Sujatmiko, S.Pd.Ing., M.Hum.', 'Faqihuddin Al Anshori, S.T., M.Kom.', 'belum_upload', '{}'::jsonb),
  (15, 'Sistem Pemerintahan Berbasis Elektronik', 'SI17123', '25 A1', 'Gema Kharismajati, S.Kom., M.Kom.', 'Gema Kharismajati, S.Kom., M.Kom.', 'Rianto, S.Kom., M.T.', 'belum_upload', '{}'::jsonb),
  (16, 'Pemrograman Berorientasi Obyek', 'SI17124', '25 A1', 'Rianto, S.Kom., M.T.', 'Rianto, S.Kom., M.T.', 'Gema Kharismajati, S.Kom., M.Kom.', 'belum_upload', '{}'::jsonb),
  (17, 'Praktikum Pemrograman Berorientasi Obyek', 'SI17125', '25 A1', 'Rianto, S.Kom., M.T.', 'Rianto, S.Kom., M.T.', 'Gema Kharismajati, S.Kom., M.Kom.', 'belum_upload', '{}'::jsonb),
  (18, 'Perilaku Organisasi', 'SI17126', '25 A1', 'Faqihuddin Al Anshori, S.T., M.Kom.', 'Faqihuddin Al Anshori, S.T., M.Kom.', 'Gema Kharismajati, S.Kom., M.Kom.', 'belum_upload', '{}'::jsonb),
  (19, 'Matematika Diskrit', 'SI17127', '25 A1', 'Dr. Meilany Nonsi Tentua, S.Si., M.T.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'belum_upload', '{}'::jsonb),
  (20, 'Arsitektur Enterprise', 'SI17137', '24 A1, 24 B1', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Rianto, S.Kom., M.T.', 'belum_upload', '{}'::jsonb),
  (21, 'Perancangan Pengalaman Pengguna', 'SI17138', '24 A1, 24 B1', 'Gema Kharismajati, S.Kom., M.Kom.', 'Gema Kharismajati, S.Kom., M.Kom.', 'Gema Kharismajati, S.Kom., M.Kom.', 'menunggu_rmk', '{"semester_ta": "Gasal 2026/2027", "sks": "3 SKS", "hari_tanggal": "Rabu, 13 Januari 2027", "waktu_evaluasi": "13.15 - 14.45 WIB", "sifat_ujian": ["Project", "Take Home"], "catatan_akademik": "Soal Tidak Digandakan / Tidak Memakai LJU", "cpl": "CPL-7: Mampu menganalisis perkembangan teknologi informasi dan transformasi digital untuk menghasilkan solusi inovatif yang relevan dengan kebutuhan organisasi dan masyarakat.", "cpmk_list": [{"kode": "CPMK-4", "deskripsi": "Mahasiswa mampu menyempurnakan desain antarmuka berdasarkan umpan balik pengguna dan perkembangan tren digital", "bobot": "100%", "nomor_soal": "Semua"}], "petunjuk": "[1] Gunakan project Figma yang telah dibuat sebelumnya selama perkuliahan.\n[2] Tidak diperkenankan membuat project baru.\n[3] Dikerjakan secara individu.\n[4] Hasil dikumpulkan dalam bentuk softfile dan hardfile (Cover, Screenshot sebelum & sesudah revisi, Penjelasan perubahan, Link Figma).\n[5] Halaman depan wajib mencantumkan Nama, NIM, Program Studi, dan Mata Kuliah.", "butir_soal": "Lanjutkan project desain antarmuka yang telah dibuat sebelumnya di Figma. Lakukan penyempurnaan desain dengan ketentuan:\n1. Lakukan minimal 3 perbaikan tampilan (warna, navigasi, ukuran/posisi tombol, konsistensi ikon, layout, keterbacaan teks).\n2. Tambahkan minimal 1 halaman baru yang relevan (profil, detail produk, pengaturan, notifikasi, atau bantuan).\n3. Berikan penjelasan singkat (maksimal 1 halaman) meliputi perubahan yang dilakukan, alasan perubahan, dan manfaatnya bagi pengguna.", "rubrik": [{"aspek": "Kelengkapan Pengembangan Project", "indikator": "Cover, link Figma, dokumentasi sebelum-sesudah, dan penjelasan perubahan lengkap", "bobot": "15%"}, {"aspek": "Ketepatan Penyempurnaan Desain", "indikator": "Minimal 3 perbaikan relevan yang meningkatkan kualitas antarmuka", "bobot": "30%"}, {"aspek": "Konsistensi Desain Antarmuka", "indikator": "Warna, tipografi, ikon, tata letak, dan navigasi konsisten di seluruh halaman", "bobot": "25%"}, {"aspek": "Pengembangan Fitur / Halaman", "indikator": "Menambahkan minimal 1 halaman/fitur baru yang mendukung alur aplikasi", "bobot": "20%"}, {"aspek": "Kemampuan Menjelaskan Hasil", "indikator": "Mampu menjelaskan perubahan serta manfaatnya bagi pengguna secara logis", "bobot": "10%"}]}'::jsonb),
  (22, 'Sistem Informasi Geografis', 'SI17139', '24 A1, 24 B1', 'Rianto, S.Kom., M.T.', 'Rianto, S.Kom., M.T.', 'Gema Kharismajati, S.Kom., M.Kom.', 'belum_upload', '{}'::jsonb),
  (23, 'Praktikum Sistem Informasi Geografis', 'SI17140', '24 A1, 24 B1', 'Rianto, S.Kom., M.T.', 'Rianto, S.Kom., M.T.', 'Gema Kharismajati, S.Kom., M.Kom.', 'belum_upload', '{}'::jsonb),
  (24, 'Manajemen Proyek Sistem Informasi', 'SI17141', '24 A1, 24 B1', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Gema Kharismajati, S.Kom., M.Kom.', 'belum_upload', '{}'::jsonb),
  (25, 'Statistika Inferensia', 'SI17142', '24 A1, 24 B1', 'Nendra Mursetya S D, S.Pd., M.Sc.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'belum_upload', '{}'::jsonb),
  (26, 'Konsep dan Teknologi Smart City', 'SI17143', '24 A1, 24 B1', 'Gema Kharismajati, S.Kom., M.Kom.', 'Gema Kharismajati, S.Kom., M.Kom.', 'Rianto, S.Kom., M.T.', 'belum_upload', '{}'::jsonb),
  (27, 'Teknologi Pembelajaran Mesin', 'SI17144', '24 A1, 24 B1', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'Dr. Ferra Arik Tridalestari, S.T., M.T.', 'belum_upload', '{}'::jsonb),
  (28, 'Etika Profesi dalam Sistem Informasi', 'SI17163', '24 A1, 24 B1', 'Faqihuddin Al Anshori, S.T., M.Kom.', 'Faqihuddin Al Anshori, S.T., M.Kom.', 'Faqihuddin Al Anshori, S.T., M.Kom.', 'belum_upload', '{}'::jsonb),
  (29, 'Ke-PGRI-an', 'UN0010', '26 A1', 'Ririn Wahyu Priyanti, S.Sos., M.Pd.', 'Darsono, S.Pd., M.Pd.', '', 'belum_upload', '{}'::jsonb)
ON CONFLICT (id) DO NOTHING;
