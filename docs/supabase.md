# Ligar o Supabase

## Variáveis
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Settings → API). Nunca uses a *service role* no browser.

## Auth
- Ativa Email/Password. Em *Authentication → URL Configuration* define o *Site URL* e adiciona `/entrar` aos *Redirect URLs* (recuperação de palavra-passe).
- Um *trigger* (`handle_new_user`) cria a linha em `profiles` ao registar.
- Papéis: `membro` (padrão), `avaliador`, `moderador`, `administrador`. Só um administrador (ou SQL) altera papéis; a RLS impede o próprio utilizador de se promover.

## Storage
Buckets criados em `0003_storage.sql`: `avatars`, `covers`, `library` (públicos) e `submissions` (**privado**). Os caminhos de submissão são `<user_id>/<submission_id>/<ficheiro>`.

## Como ligar um serviço que ainda é demonstração
1. Abre o ficheiro em `services/` (procura `TODO(supabase)`).
2. Mantém a assinatura da função (os componentes não mudam).
3. Troca a leitura de `demoGet/demoSet` por `supabase.from("tabela")…`, com o ramo `if (!supabase)` a manter a demonstração.
4. Usa os nomes de tabelas/colunas de `0001_schema.sql`.

## Mensagens em tempo real
Tabelas `conversations`, `conversation_members`, `messages` prontas. Em `services/messages.ts` usa `supabase.channel(...).on("postgres_changes", …)` e ativa Realtime para `messages` no painel.

## Resultados e prémios
Só administradores publicam (`challenge_results.published_at`). “Entregue” em `prize_status` só deve ser definido após confirmação (`funding_records.confirmed_by`).
