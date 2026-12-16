-- Exige inscrição persistida no desafio para criar uma submissão.
-- Esta migração faz parte do repositório e não foi aplicada ao Supabase remoto.
drop policy if exists sub_insert on public.submissions;

create policy sub_insert on public.submissions
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1
      from public.challenges c
      where c.id = submissions.challenge_id
        and c.status = 'aberto'
        and c.deadline > now()
    )
    and exists (
      select 1
      from public.challenge_participants p
      where p.challenge_id = submissions.challenge_id
        and p.user_id = auth.uid()
    )
  );
