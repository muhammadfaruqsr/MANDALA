# MANDALA — Manajemen Data dan Aktivitas Asrama

Fondasi aplikasi: Next.js 14 (App Router) + Supabase (Postgres + Auth + Storage + Realtime, free tier).

## Cara Menjalankan

1. **Buat project Supabase** gratis di https://supabase.com (tidak perlu Android Studio, tidak perlu kartu kredit untuk tier gratis).
2. Buka **SQL Editor** di dashboard Supabase, jalankan isi file `database/schema.sql` — ini membuat seluruh tabel, relasi, RLS policy, dan trigger riwayat status otomatis.
3. Buat **akun Wali Asrama pertama**:
   - Di Supabase Dashboard > Authentication > Users > Add user, buat email + password.
   - Lalu jalankan SQL ini (ganti `<UUID_USER>` dengan id user yang baru dibuat):
     ```sql
     insert into public.users (id, nama_lengkap) values ('<UUID_USER>', 'Nama Wali Asrama');
     ```
   - Ini sengaja manual (bukan form registrasi publik) sesuai ketentuan keamanan di spesifikasi.
4. Salin `.env.local.example` menjadi `.env.local`, isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` (ambil dari Project Settings > API).
5. Install dependency dan jalankan:
   ```bash
   npm install
   npm run dev
   ```
6. Buka `http://localhost:3000`, login dengan akun yang dibuat di langkah 3.

Untuk deploy gratis: push ke GitHub lalu import ke **Vercel** (deploy otomatis, cocok untuk Next.js, free tier tersedia).

## Status Implementasi

### ✅ Sudah dibangun & bisa diuji
- Struktur project Next.js + Tailwind dengan palet warna sesuai spesifikasi.
- Schema database lengkap (12 tabel) + Row Level Security (hanya Wali Asrama login yang bisa akses) + trigger audit riwayat status otomatis + constraint satu tempat tidur = satu peserta didik aktif.
- Autentikasi: login/logout via Supabase Auth (password di-hash otomatis oleh Supabase, tidak ada di teks biasa), middleware proteksi semua halaman internal, tanpa registrasi publik.
- Navigasi responsif: sidebar desktop, bottom navigation mobile.
- Dashboard: kartu statistik peserta didik, keberadaan, kamar, inventaris — **seluruhnya hasil query nyata ke database**, bukan data dummy. Termasuk grafik pie distribusi status, keterisian kamar, kondisi inventaris.
- Modul Peserta Didik: tambah, hapus (dengan konfirmasi), daftar dengan pencarian nama + filter jenis kelamin/status, tampilan tabel (desktop) dan kartu (mobile), audit log otomatis tiap create/delete, empty state.

### 🚧 Belum dibangun (pekerjaan lanjutan)
- Edit & detail profil peserta didik, upload foto, impor/ekspor Excel/CSV.
- Modul Wali Asuh & Wali Asrama (CRUD data master) — tabel sudah ada di schema, UI belum.
- Modul Monitoring Keberadaan: UI kartu visual 4 status + form ubah status + timeline riwayat (trigger database pencatat riwayat sudah aktif, tinggal UI-nya).
- Modul Kamar: mode kartu kamar, denah visual interaktif drag-and-drop, detail kamar, pemindahan penghuni.
- Modul Inventaris: CRUD barang, rekap per kamar/jenis/seluruh asrama.
- Halaman Laporan dengan filter + ekspor PDF/Excel.
- Ikon PWA (`/public/icons/`) belum dibuat — manifest sudah menunjuk ke sana, perlu file PNG asli.
- Loading skeleton & animasi ringan di seluruh halaman.
- Pengujian end-to-end (login, CRUD, validasi kapasitas, dsb.) belum dijalankan karena belum ada instance Supabase nyata untuk diuji — jalankan sendiri sesuai langkah di atas lalu laporkan errornya jika ada.

Tidak ada kredensial atau integrasi yang diklaim berhasil tanpa pengujian — semua di atas perlu kamu jalankan dengan Supabase project sungguhan untuk diverifikasi.
