-- Jalankan di Supabase > SQL Editor
create table if not exists site_data (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);
alter table site_data enable row level security;
create policy "baca untuk semua" on site_data for select using (true);
create policy "tulis hanya admin login" on site_data for all to authenticated using (true) with check (true);

insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict do nothing;
create policy "media bisa dilihat" on storage.objects for select using (bucket_id = 'media');
create policy "media diunggah admin" on storage.objects for all to authenticated
  using (bucket_id = 'media') with check (bucket_id = 'media');
-- Penting: Authentication > Providers > Email > matikan "Allow new users to sign up",
-- lalu buat 1 user admin di Authentication > Users.
