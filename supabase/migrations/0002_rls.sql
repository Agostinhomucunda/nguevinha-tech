-- Row Level Security. Princípio: negar por defeito; abrir só o necessário.
create or replace function current_role_name() returns app_role language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid()
$$;
create or replace function is_admin() returns boolean language sql stable security definer set search_path = public as $$ select coalesce(current_role_name() = 'administrador', false) $$;
create or replace function is_moderator() returns boolean language sql stable security definer set search_path = public as $$ select coalesce(current_role_name() in ('moderador','administrador'), false) $$;
create or replace function is_evaluator_for(cid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select is_admin() or exists (select 1 from evaluator_assignments where challenge_id = cid and evaluator_id = auth.uid())
$$;
create or replace function is_conversation_member(cid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from conversation_members where conversation_id = cid and user_id = auth.uid())
$$;
create or replace function is_community_member(cid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from community_members where community_id = cid and user_id = auth.uid() and status = 'ativo')
$$;

do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop execute format('alter table %I enable row level security', t); end loop;
end $$;

-- Perfis: leitura por autenticados; cada um edita o seu. O papel (role) NÃO pode ser alterado pelo próprio.
create policy profiles_read on profiles for select using (auth.role() = 'authenticated');
create policy profiles_update_own on profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = (select role from profiles where id = auth.uid()));
create policy profiles_admin on profiles for all using (is_admin()) with check (is_admin());

-- Tabelas de referência: leitura pública; escrita só administrador.
do $$ declare t text; begin
  foreach t in array array['interests','skills','challenge_categories','sponsors','news'] loop
    execute format('create policy %I_read on %I for select using (true)', t, t);
    execute format('create policy %I_admin on %I for all using (is_admin()) with check (is_admin())', t, t);
  end loop;
end $$;
create policy ui_own on user_interests for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy us_own on user_skills for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy conn_own on connections for all using (requester_id = auth.uid() or addressee_id = auth.uid()) with check (requester_id = auth.uid());

-- Desafios: público vê os não-rascunho; só admin escreve.
create policy challenges_read on challenges for select using (status <> 'rascunho' or is_admin());
create policy challenges_admin on challenges for all using (is_admin()) with check (is_admin());
do $$ declare t text; begin
  foreach t in array array['challenge_rules','challenge_deliverables','challenge_criteria','challenge_faqs'] loop
    execute format('create policy %I_read on %I for select using (exists (select 1 from challenges c where c.id = challenge_id and (c.status <> ''rascunho'' or is_admin())))', t, t);
    execute format('create policy %I_admin on %I for all using (is_admin()) with check (is_admin())', t, t);
  end loop;
end $$;
create policy funding_admin on funding_records for all using (is_admin()) with check (is_admin());

-- Participação: o utilizador só vê/cria a sua, e só em desafios abertos.
create policy part_read on challenge_participants for select using (user_id = auth.uid() or is_admin());
create policy part_insert on challenge_participants for insert with check (user_id = auth.uid() and exists (select 1 from challenges c where c.id = challenge_id and c.status = 'aberto' and c.deadline > now()));
create policy part_delete on challenge_participants for delete using (user_id = auth.uid() or is_admin());
create policy teams_read on teams for select using (owner_id = auth.uid() or exists (select 1 from team_members m where m.team_id = id and m.user_id = auth.uid()) or is_admin());
create policy teams_insert on teams for insert with check (owner_id = auth.uid());
create policy teams_owner on teams for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy tm_read on team_members for select using (user_id = auth.uid() or exists (select 1 from teams t where t.id = team_id and t.owner_id = auth.uid()) or is_admin());
create policy tm_owner on team_members for all using (exists (select 1 from teams t where t.id = team_id and t.owner_id = auth.uid())) with check (exists (select 1 from teams t where t.id = team_id and t.owner_id = auth.uid()));

-- Submissões: dono vê as suas (e escreve até ao prazo); avaliador atribuído lê; admin lê tudo.
create policy sub_read on submissions for select using (user_id = auth.uid() or is_evaluator_for(challenge_id));
create policy sub_insert on submissions for insert with check (user_id = auth.uid() and exists (select 1 from challenges c where c.id = challenge_id and c.status = 'aberto' and c.deadline > now()));
create policy files_read on submission_files for select using (exists (select 1 from submissions s where s.id = submission_id and (s.user_id = auth.uid() or is_evaluator_for(s.challenge_id))));
create policy files_insert on submission_files for insert with check (exists (select 1 from submissions s where s.id = submission_id and s.user_id = auth.uid()));

-- Avaliações: só o avaliador atribuído escreve; participantes nunca leem notas individuais antes da publicação.
create policy assign_read on evaluator_assignments for select using (evaluator_id = auth.uid() or is_admin());
create policy assign_admin on evaluator_assignments for all using (is_admin()) with check (is_admin());
create policy eval_rw on evaluations for all using (evaluator_id = auth.uid() or is_admin()) with check (evaluator_id = auth.uid() and exists (select 1 from submissions s where s.id = submission_id and is_evaluator_for(s.challenge_id)));
create policy escore_rw on evaluation_scores for all using (exists (select 1 from evaluations e where e.id = evaluation_id and (e.evaluator_id = auth.uid() or is_admin()))) with check (exists (select 1 from evaluations e where e.id = evaluation_id and e.evaluator_id = auth.uid()));
create policy results_read on challenge_results for select using (published_at is not null or is_admin());
create policy results_admin on challenge_results for all using (is_admin()) with check (is_admin());
create policy awards_read on awards for select using (consent_publish or user_id = auth.uid() or is_admin());
create policy awards_admin on awards for all using (is_admin()) with check (is_admin());

-- Comunidades e conversas
create policy com_read on communities for select using (privacy = 'publica' or is_community_member(id) or is_admin());
create policy com_insert on communities for insert with check (created_by = auth.uid());
create policy com_update on communities for update using (created_by = auth.uid() or is_moderator());
create policy cm_read on community_members for select using (user_id = auth.uid() or is_community_member(community_id) or is_admin());
create policy cm_join on community_members for insert with check (user_id = auth.uid());
create policy cm_leave on community_members for delete using (user_id = auth.uid() or is_moderator());
create policy posts_read on community_posts for select using (is_community_member(community_id) or exists (select 1 from communities c where c.id = community_id and c.privacy = 'publica'));
create policy posts_insert on community_posts for insert with check (author_id = auth.uid() and is_community_member(community_id));
create policy posts_delete on community_posts for delete using (author_id = auth.uid() or is_moderator());
create policy pc_read on post_comments for select using (auth.role() = 'authenticated');
create policy pc_insert on post_comments for insert with check (author_id = auth.uid());
create policy conv_read on conversations for select using (is_conversation_member(id));
create policy conv_insert on conversations for insert with check (auth.role() = 'authenticated');
create policy cvm_read on conversation_members for select using (is_conversation_member(conversation_id));
create policy cvm_insert on conversation_members for insert with check (auth.role() = 'authenticated');
create policy msg_read on messages for select using (is_conversation_member(conversation_id));
create policy msg_insert on messages for insert with check (sender_id = auth.uid() and is_conversation_member(conversation_id));
create policy notif_own on notifications for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Biblioteca / oportunidades: público só vê o autorizado e moderado / verificado.
create policy lib_read on library_items for select using ((author_authorized and moderated) or author_id = auth.uid() or is_moderator());
create policy lib_insert on library_items for insert with check (author_id = auth.uid());
create policy lib_mod on library_items for update using (is_moderator());
create policy opp_read on opportunities for select using (verified or is_moderator());
create policy opp_admin on opportunities for all using (is_admin()) with check (is_admin());

-- Moderação e auditoria
create policy rep_insert on reports for insert with check (reporter_id = auth.uid());
create policy rep_mod on reports for select using (reporter_id = auth.uid() or is_moderator());
create policy rep_upd on reports for update using (is_moderator());
create policy modact on moderation_actions for all using (is_moderator()) with check (is_moderator());
create policy audit_admin on audit_log for select using (is_admin());
