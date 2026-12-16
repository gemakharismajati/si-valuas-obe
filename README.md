# SI-VALUAS OBE — Sistem Pengumpulan & Validasi Soal UAS (Vercel + Supabase)

Program Studi Sistem Informasi, Fakultas Sains dan Teknologi, Universitas PGRI Yogyakarta.

## Cara Deploy Gratis (5 Menit)

### 1. Setup Database & Storage di Supabase
1. Buka https://supabase.com dan buat project baru (pilih region **Singapore** agar cepat).
2. Buka menu **SQL Editor** → **New query**.
3. Copy-paste seluruh isi file `supabase_schema.sql` lalu klik **Run**.
   - Otomatis membuat tabel `courses_uas`, mengisi **29 data matakuliah**, mengaktifkan **Realtime**, dan membuat storage bucket publik `uas-files` untuk file PDF RPS & Soal UAS.
4. Buka **Project Settings → API**, lalu catat:
   - `Project URL`
   - `anon public` key

### 2. Deploy ke Vercel
1. Upload folder `si-valuas-obe` ini ke repository GitHub Anda (atau gunakan Vercel CLI: `npx vercel`).
2. Buka https://vercel.com → **Add New Project** → pilih repository tadi.
3. Di bagian **Environment Variables**, tambahkan 2 variabel:
   - `VITE_SUPABASE_URL` = *(Project URL dari Supabase)*
   - `VITE_SUPABASE_ANON_KEY` = *(anon public key dari Supabase)*
4. Klik **Deploy**. Selesai!
