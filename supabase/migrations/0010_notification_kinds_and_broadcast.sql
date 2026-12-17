-- Notificações com apresentação contextual e envio administrativo para todos.
alter table public.notifications add column if not exists kind text not null default 'info';
alter table public.notifications drop constraint if exists notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in ('info', 'sucesso', 'erro'));

drop policy if exists notif_admin_insert on public.notifications;
create policy notif_admin_insert on public.notifications
  for insert to authenticated
  with check (is_admin());
