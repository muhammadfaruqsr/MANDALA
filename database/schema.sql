-- =========================================================
-- MANDALA - Manajemen Data dan Aktivitas Asrama
-- Schema Database (PostgreSQL / Supabase)
-- =========================================================
-- Jalankan file ini di Supabase SQL Editor (Project > SQL Editor > New query)
-- Urutan tabel sudah memperhatikan foreign key dependency.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------
-- USERS (akun Wali Asrama - satu-satunya role yang bisa login)
-- Catatan: Supabase Auth menyimpan email/password di auth.users.
-- Tabel ini adalah profil tambahan yang terhubung ke auth.users.
-- ---------------------------------------------------------
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  nama_lengkap text not null,
  nip text,
  nomor_kontak text,
  status_aktif boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------
-- GEDUNG
-- ---------------------------------------------------------
create table if not exists public.gedung (
  id uuid primary key default gen_random_uuid(),
  nama_gedung text not null,
  keterangan text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------
-- KAMAR
-- ---------------------------------------------------------
create table if not exists public.kamar (
  id uuid primary key default gen_random_uuid(),
  gedung_id uuid not null references public.gedung(id) on delete restrict,
  nama_kamar text not null,
  kapasitas int not null check (kapasitas > 0),
  posisi_denah jsonb, -- {x, y, w, h} untuk mode denah interaktif
  kondisi_catatan text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (gedung_id, nama_kamar)
);

-- ---------------------------------------------------------
-- TEMPAT_TIDUR (satu baris per slot tidur dalam kamar)
-- ---------------------------------------------------------
create table if not exists public.tempat_tidur (
  id uuid primary key default gen_random_uuid(),
  kamar_id uuid not null references public.kamar(id) on delete cascade,
  nomor_tempat_tidur int not null,
  created_at timestamptz not null default now(),
  unique (kamar_id, nomor_tempat_tidur)
);

-- ---------------------------------------------------------
-- WALI_ASUH (data master, tanpa login)
-- ---------------------------------------------------------
create table if not exists public.wali_asuh (
  id uuid primary key default gen_random_uuid(),
  nama_lengkap text not null,
  nip text,
  nomor_kontak text,
  keterangan text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------
-- WALI_ASRAMA (data master; subset dari mereka punya akun di `users`)
-- ---------------------------------------------------------
create table if not exists public.wali_asrama (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null, -- null jika tidak punya akun login
  nama_lengkap text not null,
  nip text,
  nomor_kontak text,
  status_aktif boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------
-- PESERTA_DIDIK
-- ---------------------------------------------------------
create type status_keaktifan as enum ('aktif', 'nonaktif');
create type status_keberadaan as enum ('aktif_asrama', 'pulang_rumah', 'di_puskesmas', 'sedang_dirawat');

create table if not exists public.peserta_didik (
  id uuid primary key default gen_random_uuid(),
  nis_nisn text,
  nama_lengkap text not null,
  jenis_kelamin text not null check (jenis_kelamin in ('L', 'P')),
  tempat_lahir text,
  tanggal_lahir date,
  alamat_asal text,
  nomor_kontak_keluarga text,
  foto_url text,
  wali_asuh_id uuid references public.wali_asuh(id) on delete set null,
  wali_asrama_id uuid references public.wali_asrama(id) on delete set null,
  tempat_tidur_id uuid references public.tempat_tidur(id) on delete set null,
  status_keaktifan status_keaktifan not null default 'aktif',
  status_keberadaan status_keberadaan not null default 'aktif_asrama',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Satu tempat tidur hanya boleh ditempati satu peserta didik AKTIF
create unique index if not exists uq_tempat_tidur_aktif
  on public.peserta_didik (tempat_tidur_id)
  where status_keaktifan = 'aktif' and tempat_tidur_id is not null;

-- ---------------------------------------------------------
-- PENGHUNI_KAMAR (riwayat penempatan kamar, termasuk histori pindah)
-- ---------------------------------------------------------
create table if not exists public.penghuni_kamar (
  id uuid primary key default gen_random_uuid(),
  peserta_didik_id uuid not null references public.peserta_didik(id) on delete cascade,
  kamar_id uuid not null references public.kamar(id) on delete cascade,
  tempat_tidur_id uuid references public.tempat_tidur(id) on delete set null,
  tanggal_masuk timestamptz not null default now(),
  tanggal_keluar timestamptz, -- null berarti masih menghuni
  dipindahkan_oleh uuid references public.users(id),
  keterangan text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------
-- RIWAYAT_STATUS (histori perubahan status keberadaan - TIDAK PERNAH DIHAPUS)
-- ---------------------------------------------------------
create table if not exists public.riwayat_status (
  id uuid primary key default gen_random_uuid(),
  peserta_didik_id uuid not null references public.peserta_didik(id) on delete cascade,
  status_sebelumnya status_keberadaan,
  status_baru status_keberadaan not null,
  tujuan_lokasi text,
  keterangan text,
  waktu_perubahan timestamptz not null default now(),
  waktu_kembali timestamptz,
  petugas_id uuid references public.users(id),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------
-- INVENTARIS
-- ---------------------------------------------------------
create table if not exists public.inventaris (
  id uuid primary key default gen_random_uuid(),
  kamar_id uuid not null references public.kamar(id) on delete cascade,
  nama_barang text not null,
  kategori text not null,
  jumlah_total int not null default 0 check (jumlah_total >= 0),
  jumlah_baik int not null default 0 check (jumlah_baik >= 0),
  jumlah_rusak_ringan int not null default 0 check (jumlah_rusak_ringan >= 0),
  jumlah_rusak_berat int not null default 0 check (jumlah_rusak_berat >= 0),
  jumlah_tidak_tersedia int not null default 0 check (jumlah_tidak_tersedia >= 0),
  keterangan text,
  foto_url text,
  tanggal_pendataan date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_jumlah_kondisi check (
    jumlah_baik + jumlah_rusak_ringan + jumlah_rusak_berat + jumlah_tidak_tersedia <= jumlah_total
  )
);

-- ---------------------------------------------------------
-- RIWAYAT_INVENTARIS
-- ---------------------------------------------------------
create table if not exists public.riwayat_inventaris (
  id uuid primary key default gen_random_uuid(),
  inventaris_id uuid not null references public.inventaris(id) on delete cascade,
  jenis_perubahan text not null, -- 'tambah', 'kurang', 'ubah_kondisi', dll
  detail jsonb not null default '{}'::jsonb,
  dilakukan_oleh uuid references public.users(id),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------
-- AUDIT_LOG (jejak semua perubahan penting)
-- ---------------------------------------------------------
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id),
  aksi text not null, -- 'create', 'update', 'delete'
  tabel text not null,
  record_id uuid,
  data_sebelumnya jsonb,
  data_sesudahnya jsonb,
  created_at timestamptz not null default now()
);

-- =========================================================
-- ROW LEVEL SECURITY
-- Hanya Wali Asrama yang login (ada di tabel users) boleh akses apa pun.
-- Tidak ada akses publik/anon sama sekali.
-- =========================================================
alter table public.users enable row level security;
alter table public.gedung enable row level security;
alter table public.kamar enable row level security;
alter table public.tempat_tidur enable row level security;
alter table public.wali_asuh enable row level security;
alter table public.wali_asrama enable row level security;
alter table public.peserta_didik enable row level security;
alter table public.penghuni_kamar enable row level security;
alter table public.riwayat_status enable row level security;
alter table public.inventaris enable row level security;
alter table public.riwayat_inventaris enable row level security;
alter table public.audit_log enable row level security;

-- Policy generik: hanya user yang sudah login (ada baris di public.users) yang boleh CRUD.
create or replace function public.is_wali_asrama()
returns boolean language sql stable as $$
  select exists (select 1 from public.users u where u.id = auth.uid() and u.status_aktif = true);
$$;

create policy "wali_asrama_full_access_users" on public.users
  for all using (public.is_wali_asrama()) with check (public.is_wali_asrama());
create policy "wali_asrama_full_access_gedung" on public.gedung
  for all using (public.is_wali_asrama()) with check (public.is_wali_asrama());
create policy "wali_asrama_full_access_kamar" on public.kamar
  for all using (public.is_wali_asrama()) with check (public.is_wali_asrama());
create policy "wali_asrama_full_access_tempat_tidur" on public.tempat_tidur
  for all using (public.is_wali_asrama()) with check (public.is_wali_asrama());
create policy "wali_asrama_full_access_wali_asuh" on public.wali_asuh
  for all using (public.is_wali_asrama()) with check (public.is_wali_asrama());
create policy "wali_asrama_full_access_wali_asrama" on public.wali_asrama
  for all using (public.is_wali_asrama()) with check (public.is_wali_asrama());
create policy "wali_asrama_full_access_peserta_didik" on public.peserta_didik
  for all using (public.is_wali_asrama()) with check (public.is_wali_asrama());
create policy "wali_asrama_full_access_penghuni_kamar" on public.penghuni_kamar
  for all using (public.is_wali_asrama()) with check (public.is_wali_asrama());
create policy "wali_asrama_full_access_riwayat_status" on public.riwayat_status
  for all using (public.is_wali_asrama()) with check (public.is_wali_asrama());
create policy "wali_asrama_full_access_inventaris" on public.inventaris
  for all using (public.is_wali_asrama()) with check (public.is_wali_asrama());
create policy "wali_asrama_full_access_riwayat_inventaris" on public.riwayat_inventaris
  for all using (public.is_wali_asrama()) with check (public.is_wali_asrama());
create policy "wali_asrama_full_access_audit_log" on public.audit_log
  for all using (public.is_wali_asrama()) with check (public.is_wali_asrama());

-- =========================================================
-- TRIGGER: catat riwayat_status otomatis saat status_keberadaan berubah
-- =========================================================
create or replace function public.fn_catat_riwayat_status()
returns trigger language plpgsql as $$
begin
  if (TG_OP = 'UPDATE' and NEW.status_keberadaan is distinct from OLD.status_keberadaan) then
    insert into public.riwayat_status (peserta_didik_id, status_sebelumnya, status_baru, petugas_id)
    values (NEW.id, OLD.status_keberadaan, NEW.status_keberadaan, auth.uid());
  end if;
  return NEW;
end;
$$;

drop trigger if exists trg_catat_riwayat_status on public.peserta_didik;
create trigger trg_catat_riwayat_status
  after update on public.peserta_didik
  for each row execute function public.fn_catat_riwayat_status();

-- =========================================================
-- TRIGGER: updated_at otomatis
-- =========================================================
create or replace function public.fn_set_updated_at()
returns trigger language plpgsql as $$
begin
  NEW.updated_at = now();
  return NEW;
end;
$$;

do $$
declare t text;
begin
  for t in select unnest(array['users','gedung','kamar','wali_asuh','wali_asrama','peserta_didik','inventaris'])
  loop
    execute format('drop trigger if exists trg_set_updated_at on public.%I;', t);
    execute format('create trigger trg_set_updated_at before update on public.%I for each row execute function public.fn_set_updated_at();', t);
  end loop;
end $$;
