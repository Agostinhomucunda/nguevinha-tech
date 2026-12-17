# Ligar o Supabase

## Variáveis
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Settings → API). Nunca uses a *service role* no browser.

## Auth
- Ativa Email/Password. Em *Authentication → URL Configuration* define o *Site URL* e adiciona `/entrar` e `/onboarding` aos *Redirect URLs* (recuperação de palavra-passe e conclusão do onboarding OAuth).
- O login Google está ligado através do fornecedor Google em *Authentication → Sign In / Providers*. No Google Auth Platform, o cliente Web `NguevinhaTech Web` usa `https://wrxhjlqvxtwzyxnjbyzy.supabase.co/auth/v1/callback` como URI de redireccionamento autorizado. O Client ID e o Client Secret ficam apenas no painel Supabase.
- O projecto inclui login por código de e-mail com `signInWithOtp` e `verifyOtp`. O registo confirma a conta com o mesmo código de 6 dígitos e permite reenviar o código.
- Para os e-mails mostrarem o código em vez de apenas um link, configura SMTP personalizado em *Authentication → Emails → SMTP Settings* e edita os templates **Confirm sign up** e **Magic link or OTP** para incluir `{{ .Token }}`. Não coloques credenciais SMTP no repositório.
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
