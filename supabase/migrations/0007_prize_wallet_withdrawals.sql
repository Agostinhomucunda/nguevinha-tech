-- Carteira de prémios e levantamentos manuais.
-- O pedido só é criado pela função abaixo, que valida a palavra-chave no servidor.
alter table awards add column if not exists amount numeric(12,2) not null default 0 check (amount >= 0);
alter table awards add column if not exists payout_status text not null default 'disponivel' check (payout_status in ('disponivel','levantamento_pendente','pago','bloqueado'));

create table if not exists withdrawal_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  award_id uuid not null references awards(id) on delete restrict,
  amount numeric(12,2) not null check (amount > 0),
  method text not null check (method in ('paypay_ao','multicaixa_express')),
  account_details jsonb not null,
  status text not null default 'pendente' check (status in ('pendente','pago','rejeitado')),
  requested_at timestamptz not null default now(),
  paid_at timestamptz,
  paid_by uuid references profiles(id),
  admin_note text,
  unique (award_id)
);
create index if not exists withdrawal_requests_status_idx on withdrawal_requests(status, requested_at desc);
create index if not exists withdrawal_requests_user_idx on withdrawal_requests(user_id, requested_at desc);

alter table withdrawal_requests enable row level security;
drop policy if exists withdrawal_read on withdrawal_requests;
drop policy if exists withdrawal_admin on withdrawal_requests;
create policy withdrawal_read on withdrawal_requests for select using (user_id = auth.uid() or is_admin());
create policy withdrawal_admin on withdrawal_requests for update using (is_admin()) with check (is_admin());
create policy withdrawal_admin_insert on withdrawal_requests for insert with check (is_admin());

create or replace function request_prize_withdrawal(
  p_award_id uuid,
  p_keyword_hash text,
  p_method text,
  p_account_details jsonb
) returns withdrawal_requests
language plpgsql security definer set search_path = public
as $$
declare
  a awards%rowtype;
  participant_hash text;
  result withdrawal_requests;
begin
  if auth.uid() is null then raise exception 'Sessão necessária.'; end if;
  if p_method not in ('paypay_ao','multicaixa_express') then raise exception 'Método de pagamento inválido.'; end if;
  if jsonb_typeof(p_account_details) <> 'object' then raise exception 'Dados de pagamento inválidos.'; end if;
  select * into a from awards where id = p_award_id and user_id = auth.uid() for update;
  if not found then raise exception 'Prémio não encontrado.'; end if;
  if a.amount <= 0 then raise exception 'Este prémio ainda não tem saldo disponível.'; end if;
  if a.payout_status <> 'disponivel' then raise exception 'Este prémio já tem um levantamento em processamento.'; end if;
  select claim_keyword_hash into participant_hash from challenge_participants where user_id = auth.uid() and challenge_id = a.challenge_id;
  if participant_hash is null or participant_hash <> lower(trim(p_keyword_hash)) then raise exception 'A palavra-chave deste desafio está incorreta.'; end if;
  insert into withdrawal_requests(user_id, award_id, amount, method, account_details)
    values (auth.uid(), a.id, a.amount, p_method, p_account_details)
    returning * into result;
  update awards set payout_status = 'levantamento_pendente' where id = a.id;
  insert into notifications(user_id, text, href) values (auth.uid(), 'O teu pedido de levantamento está pendente de confirmação manual.', '/convites');
  return result;
exception when unique_violation then
  raise exception 'Já existe um pedido para este prémio.';
end;
$$;
revoke all on function request_prize_withdrawal(uuid,text,text,jsonb) from public;
grant execute on function request_prize_withdrawal(uuid,text,text,jsonb) to authenticated;

create or replace function mark_withdrawal_paid(p_withdrawal_id uuid, p_status text, p_note text default null)
returns withdrawal_requests
language plpgsql security definer set search_path = public
as $$
declare r withdrawal_requests;
begin
  if not is_admin() then raise exception 'Apenas administradores podem actualizar levantamentos.'; end if;
  if p_status not in ('pago','rejeitado') then raise exception 'Estado inválido.'; end if;
  update withdrawal_requests set status = p_status, admin_note = nullif(trim(p_note), ''), paid_at = case when p_status = 'pago' then now() else null end, paid_by = auth.uid() where id = p_withdrawal_id returning * into r;
  if not found then raise exception 'Pedido não encontrado.'; end if;
  update awards set payout_status = case when p_status = 'pago' then 'pago' else 'disponivel' end where id = r.award_id;
  insert into notifications(user_id, text, href) values (r.user_id, case when p_status = 'pago' then 'O teu prémio foi marcado como pago pelo administrador.' else 'O teu pedido de levantamento foi rejeitado. Consulta a carteira para mais detalhes.' end, '/convites');
  return r;
end;
$$;
revoke all on function mark_withdrawal_paid(uuid,text,text) from public;
grant execute on function mark_withdrawal_paid(uuid,text,text) to authenticated;
