-- Buckets. Os ficheiros de submissão são PRIVADOS; a pasta de cada utilizador é <user_id>/...
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('avatars','avatars', true, 2097152, array['image/png','image/jpeg','image/webp']),
  ('covers','covers', true, 5242880, array['image/png','image/jpeg','image/webp']),
  ('library','library', true, 26214400, array['image/png','image/jpeg','image/webp','application/pdf']),
  ('submissions','submissions', false, 26214400, array['application/pdf','image/png','image/jpeg','image/webp','application/zip','video/mp4','video/quicktime'])
on conflict (id) do nothing;

create policy "avatars leitura" on storage.objects for select using (bucket_id in ('avatars','covers','library'));
create policy "avatars escrita própria" on storage.objects for insert with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "covers admin" on storage.objects for all using (bucket_id = 'covers' and is_admin()) with check (bucket_id = 'covers' and is_admin());
create policy "library moderação" on storage.objects for all using (bucket_id = 'library' and is_moderator()) with check (bucket_id = 'library' and is_moderator());
create policy "submissões: dono escreve" on storage.objects for insert with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "submissões: dono lê" on storage.objects for select using (bucket_id = 'submissions' and ((storage.foldername(name))[1] = auth.uid()::text or is_admin()));
-- Avaliadores acedem aos ficheiros através de URLs assinadas geradas no servidor (service role) — nunca no browser.
