-- Evita recursão RLS entre teams e team_members.
create or replace function is_team_member(tid uuid, uid uuid) returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from team_members where team_id = tid and user_id = uid) $$;

create or replace function is_team_owner(tid uuid, uid uuid) returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from teams where id = tid and owner_id = uid) $$;

drop policy if exists teams_read on teams;
drop policy if exists tm_read on team_members;
drop policy if exists tm_owner on team_members;

create policy teams_read on teams for select
using (owner_id = auth.uid() or is_team_member(id, auth.uid()) or is_admin());

create policy tm_read on team_members for select
using (user_id = auth.uid() or is_team_owner(team_id, auth.uid()) or is_admin());

create policy tm_owner on team_members for all
using (is_team_owner(team_id, auth.uid()))
with check (is_team_owner(team_id, auth.uid()));
