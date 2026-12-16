-- NguevinhaTech — esquema inicial. Executar no SQL Editor do Supabase (ou `supabase db push`).
create extension if not exists "pgcrypto";

-- ========== ENUMS ==========
create type app_role as enum ('membro','avaliador','moderador','administrador');
create type challenge_status as enum ('rascunho','revisao','publicado','aberto','encerrado','em_avaliacao','resultados_publicados','concluido','cancelado');
create type challenge_mode as enum ('individual','equipa','ambos');
create type prize_status as enum ('por_confirmar','financiado','em_entrega','entregue');
create type privacy_level as enum ('publica','privada','convite');

-- ========== PERFIS ==========
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Utilizador',
  username text unique,
  role app_role not null default 'membro',
  area text, bio text, location text, level text default 'Iniciante', xp int not null default 0,
  avatar_url text,
  open_to_collab boolean not null default true,
  show_email boolean not null default false,
  show_phone boolean not null default false,
  publish_consent boolean not null default false,
  created_at timestamptz not null default now()
);
create table interests (id serial primary key, name text unique not null);
create table skills (id serial primary key, name text unique not null);
create table user_interests (user_id uuid references profiles(id) on delete cascade, interest_id int references interests(id) on delete cascade, primary key (user_id, interest_id));
create table user_skills (user_id uuid references profiles(id) on delete cascade, skill_id int references skills(id) on delete cascade, primary key (user_id, skill_id));
create table connections (id uuid primary key default gen_random_uuid(), requester_id uuid not null references profiles(id) on delete cascade, addressee_id uuid not null references profiles(id) on delete cascade, status text not null default 'pendente', created_at timestamptz default now(), unique (requester_id, addressee_id));

-- trigger: cria perfil automaticamente ao registar
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name','Utilizador'));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- ========== PATROCINADORES ==========
create table sponsors (id uuid primary key default gen_random_uuid(), name text not null, sector text, contact_email text, created_at timestamptz default now());
create table funding_records (id uuid primary key default gen_random_uuid(), sponsor_id uuid references sponsors(id), challenge_id uuid, amount numeric, status prize_status not null default 'por_confirmar', confirmed_by uuid references profiles(id), updated_at timestamptz default now());

-- ========== DESAFIOS ==========
create table challenge_categories (id serial primary key, name text unique not null, slug text unique not null);
create table challenges (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null, summary text, description text,
  category_id int references challenge_categories(id),
  level text not null default 'Iniciante',
  mode challenge_mode not null default 'individual',
  status challenge_status not null default 'rascunho',
  deadline timestamptz not null,
  max_team int,
  sponsor_id uuid references sponsors(id),
  prize_first text, prize_second text, prize_third text,
  prize_status prize_status not null default 'por_confirmar',
  featured boolean not null default false,
  cover_style text default 'plain',
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table funding_records add constraint funding_challenge_fk foreign key (challenge_id) references challenges(id) on delete set null;
create table challenge_rules (id uuid primary key default gen_random_uuid(), challenge_id uuid not null references challenges(id) on delete cascade, position int not null default 0, text text not null);
create table challenge_deliverables (id uuid primary key default gen_random_uuid(), challenge_id uuid not null references challenges(id) on delete cascade, position int not null default 0, text text not null);
create table challenge_criteria (id uuid primary key default gen_random_uuid(), challenge_id uuid not null references challenges(id) on delete cascade, name text not null, weight int not null check (weight between 0 and 100));
create table challenge_faqs (id uuid primary key default gen_random_uuid(), challenge_id uuid not null references challenges(id) on delete cascade, question text not null, answer text not null);

-- ========== PARTICIPAÇÃO ==========
create table teams (id uuid primary key default gen_random_uuid(), challenge_id uuid not null references challenges(id) on delete cascade, name text not null, owner_id uuid not null references profiles(id), created_at timestamptz default now());
create table team_members (team_id uuid references teams(id) on delete cascade, user_id uuid references profiles(id) on delete cascade, role text not null default 'membro', primary key (team_id, user_id));
create table challenge_participants (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references challenges(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  team_id uuid references teams(id) on delete set null,
  mode text not null default 'individual',
  created_at timestamptz default now(),
  unique (challenge_id, user_id)
);
create table submissions (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references challenges(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  team_id uuid references teams(id),
  title text not null, description text, links text[] default '{}',
  version int not null default 1, status text not null default 'enviada',
  submitted_at timestamptz not null default now()
);
create table submission_files (id uuid primary key default gen_random_uuid(), submission_id uuid not null references submissions(id) on delete cascade, path text not null, name text, size bigint, mime text);

-- ========== AVALIAÇÃO E RESULTADOS ==========
create table evaluator_assignments (challenge_id uuid references challenges(id) on delete cascade, evaluator_id uuid references profiles(id) on delete cascade, primary key (challenge_id, evaluator_id));
create table evaluations (id uuid primary key default gen_random_uuid(), submission_id uuid not null references submissions(id) on delete cascade, evaluator_id uuid not null references profiles(id), comment text not null, total numeric, created_at timestamptz default now(), unique (submission_id, evaluator_id));
create table evaluation_scores (evaluation_id uuid references evaluations(id) on delete cascade, criterion_id uuid references challenge_criteria(id) on delete cascade, score numeric not null check (score between 0 and 10), primary key (evaluation_id, criterion_id));
create table challenge_results (id uuid primary key default gen_random_uuid(), challenge_id uuid not null references challenges(id) on delete cascade, submission_id uuid references submissions(id), place int not null, justification text, published_at timestamptz, published_by uuid references profiles(id));
create table awards (id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id), challenge_id uuid references challenges(id), title text not null, place int, consent_publish boolean not null default false, created_at timestamptz default now());

-- ========== COMUNIDADES / MENSAGENS ==========
create table communities (id uuid primary key default gen_random_uuid(), slug text unique not null, name text not null, description text, privacy privacy_level not null default 'publica', tags text[] default '{}', rules text[] default '{}', created_by uuid references profiles(id), created_at timestamptz default now());
create table community_members (community_id uuid references communities(id) on delete cascade, user_id uuid references profiles(id) on delete cascade, role text not null default 'membro', status text not null default 'ativo', primary key (community_id, user_id));
create table community_posts (id uuid primary key default gen_random_uuid(), community_id uuid not null references communities(id) on delete cascade, author_id uuid not null references profiles(id), body text not null, created_at timestamptz default now());
create table post_comments (id uuid primary key default gen_random_uuid(), post_id uuid not null references community_posts(id) on delete cascade, author_id uuid not null references profiles(id), body text not null, created_at timestamptz default now());
create table conversations (id uuid primary key default gen_random_uuid(), title text, is_group boolean not null default false, created_at timestamptz default now());
create table conversation_members (conversation_id uuid references conversations(id) on delete cascade, user_id uuid references profiles(id) on delete cascade, primary key (conversation_id, user_id));
create table messages (id uuid primary key default gen_random_uuid(), conversation_id uuid not null references conversations(id) on delete cascade, sender_id uuid not null references profiles(id), body text not null, created_at timestamptz default now());
create table notifications (id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade, text text not null, href text, read boolean not null default false, created_at timestamptz default now());

-- ========== CONTEÚDO / MODERAÇÃO ==========
create table library_items (id uuid primary key default gen_random_uuid(), title text not null, kind text not null, author_id uuid references profiles(id), edition text, path text, author_authorized boolean not null default false, moderated boolean not null default false, created_at timestamptz default now());
create table opportunities (id uuid primary key default gen_random_uuid(), title text not null, org text, type text, location text, description text, verified boolean not null default false, created_at timestamptz default now());
create table news (id uuid primary key default gen_random_uuid(), title text not null, summary text, tag text, published_at timestamptz default now());
create table reports (id uuid primary key default gen_random_uuid(), reporter_id uuid references profiles(id), target_type text not null, target_id uuid, reason text not null, status text not null default 'aberta', created_at timestamptz default now());
create table moderation_actions (id uuid primary key default gen_random_uuid(), report_id uuid references reports(id), moderator_id uuid references profiles(id), action text not null, created_at timestamptz default now());
create table audit_log (id bigserial primary key, actor_id uuid, action text not null, detail jsonb, created_at timestamptz default now());

-- ========== ÍNDICES ==========
create index on challenges (status, deadline);
create index on challenge_participants (user_id);
create index on submissions (challenge_id, user_id);
create index on messages (conversation_id, created_at);
create index on community_posts (community_id, created_at desc);
create index on notifications (user_id, read);

-- ========== AUDITORIA AUTOMÁTICA: mudanças de estado ==========
create or replace function log_challenge_status() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    insert into audit_log (actor_id, action, detail) values (auth.uid(), 'challenge.status', jsonb_build_object('challenge', new.id, 'from', old.status, 'to', new.status));
  end if;
  new.updated_at = now();
  return new;
end $$;
create trigger challenges_status_audit before update on challenges for each row execute function log_challenge_status();
