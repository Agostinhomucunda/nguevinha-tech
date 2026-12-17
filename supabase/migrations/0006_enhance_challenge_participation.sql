-- Dados adicionais da inscrição: a palavra-chave é guardada apenas como hash.
alter table challenge_participants
  add column if not exists claim_keyword_hash text,
  add column if not exists category_answers jsonb not null default '{}'::jsonb,
  add column if not exists status text not null default 'sob_analise';

alter table challenge_participants
  add constraint challenge_participants_status_check
  check (status in ('sob_analise', 'aprovada', 'rejeitada'));
