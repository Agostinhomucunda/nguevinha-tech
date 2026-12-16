# NguevinhaTech

Plataforma angolana de **desafios e competições**, descoberta de talentos e comunidades.
Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase (Auth, Postgres, Storage, RLS).

> **Estado:** interface completa com demonstração como fallback e integração Supabase inicial preparada.
> O projecto foi validado com typecheck, lint, 11 testes unitários e build de produção.

## Arrancar

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck && npm run lint && npm test && npm run build
```

Sem variáveis de ambiente a app corre em demonstração. No ecrã **Entrar** há botões para entrar como Membro, Avaliador, Moderador ou Administrador.

## Ligar o Supabase

1. Usa o projecto `nguevinhatech` já criado na organização Supabase `Nguevinha`.
2. Copia `.env.example` para `.env.local` e preenche `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` com a URL e chave publicável do projecto.
3. As migrações `0001_schema.sql`, `0002_rls.sql`, `0003_storage.sql` e o seed de referência já foram aplicados no projecto novo.
4. Regista-te na app e promove a conta a administrador através de uma operação administrativa segura no Supabase; nunca uses `service_role` no browser.

Detalhes e o que falta ligar: [`docs/supabase.md`](docs/supabase.md).

## Estrutura

```
app/(public)   landing, entrar, criar-conta, recuperar-senha, onboarding, sobre, ajuda
app/(app)      dashboard, desafios (+ participar/equipa/trabalho/submeter/resultados), participacoes,
               comunidades, pessoas, perfil, mensagens, biblioteca, ranking, hall-da-fama, noticias,
               oportunidades, patrocinadores, notificacoes, definicoes
app/(admin)    /admin: painel, desafios, participantes, avaliacao, resultados, biblioteca, moderacao, patrocinadores
components/    ui (botões, campos, modal…), Logo, Mascot, layout (NavBar, Footer, AuthGuard)
services/      TODAS as chamadas a dados (Supabase ou demonstração). Os componentes nunca fazem queries.
lib/           domain (estados, prazos, pontuação), validation, auth, mock, supabase/client
supabase/      migrations (schema, RLS, storage) e seed
public/assets  marca (SVG) e mascote (15 poses recortadas)
tests/         testes unitários da lógica de domínio e validações
```

## Marca e mascote

Cores e tokens em `tailwind.config.ts` (roxo `#7024D6`, dourado `#F4B900`). Logótipos em `public/assets/marca`. A mascote tem 15 poses em `public/assets/mascote`, usadas só em locais de apoio (boas-vindas, estados vazios, ajuda, destaque, submissão, vencedores) através de `<Mascot pose="…" />`.

## Segurança

- Nenhuma chave secreta no browser: só a *anon key*; a proteção real está na **RLS** (`0002_rls.sql`).
- Verificar permissões na UI (AuthGuard, layout admin) é só experiência de utilizador; a regra vale na base de dados.
- Ficheiros de submissão em bucket privado; avaliadores devem aceder por URL assinada gerada no servidor.
