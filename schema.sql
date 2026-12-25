-- Run in Supabase SQL Editor. Creates a private bucket for per-user files.
insert into storage.buckets (id, name, public, file_size_limit)
values ('ammar-files', 'ammar-files', false, 524288000)
on conflict (id) do update set public = false, file_size_limit = 524288000;

drop policy if exists "Users can list own Ammar files" on storage.objects;
create policy "Users can list own Ammar files" on storage.objects
for select to authenticated using (bucket_id = 'ammar-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users can upload own Ammar files" on storage.objects;
create policy "Users can upload own Ammar files" on storage.objects
for insert to authenticated with check (bucket_id = 'ammar-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users can update own Ammar files" on storage.objects;
create policy "Users can update own Ammar files" on storage.objects
for update to authenticated using (bucket_id = 'ammar-files' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'ammar-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users can delete own Ammar files" on storage.objects;
create policy "Users can delete own Ammar files" on storage.objects
for delete to authenticated using (bucket_id = 'ammar-files' and (storage.foldername(name))[1] = auth.uid()::text);
