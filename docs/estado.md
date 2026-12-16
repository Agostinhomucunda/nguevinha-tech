# Estado do projeto — o que está feito e o que falta

## Verificação
- **Não foi executado** `npm install`, `typecheck`, `lint`, `test` nem `build` (sem acesso ao npm no ambiente de criação).
- Foi feita uma verificação estática: todos os imports resolvem, todos os componentes importados existem e todas as poses da mascote referidas existem.
- **Primeiro passo no teu PC:** `npm install && npm run typecheck && npm run lint && npm test && npm run build` e corrigir o que aparecer (espera erros pequenos de tipos).

## Feito (funciona em demonstração)
Landing, login/registo/recuperação (validação, loading, erros), onboarding em 5 passos, dashboard, explorar desafios (pesquisa, filtros, ordenação, grelha/lista), detalhe do desafio, participar (regras → modalidade/equipa → confirmar), gestão de equipa, área de trabalho com checklist, submissão (validação, upload com tipo/tamanho, versões, recibo, bloqueio após prazo), resultados, minhas participações, comunidades (criar, entrar, publicar, denunciar), pessoas e perfis, mensagens, notificações, biblioteca, ranking, hall da fama, notícias, oportunidades, patrocinadores, definições, e o back-office completo (painel, desafios com máquina de estados, novo desafio, participantes, avaliação do júri, publicação de resultados, biblioteca, moderação, patrocinadores).

## Ligado ao Supabase no código (`services/`)
`listChallenges`, `getChallenge`, `participate`, `listParticipations`, `submitWork` (com upload para o bucket `submissions`), `listCommunities`, `createCommunity`, e autenticação/perfil (`lib/auth.tsx`). **Escrito mas não testado contra uma base real.**

## Ainda em demonstração (a ligar por ti, com as tabelas já criadas)
Posts e comentários, entrar/sair de comunidades, mensagens (usar Realtime), notificações, pessoas/perfis, biblioteca, notícias, oportunidades, ranking, hall da fama, patrocinadores, avaliação/resultados e moderação no back-office. Marcados com `TODO(supabase)` nos ficheiros de `services/`. A estrutura das tabelas e a RLS para todos já existem em `supabase/migrations`.

## Limitações conhecidas
- Dados fictícios em `lib/mock.ts` (marcados como “Demonstração” nos cartões de desafio). O número de “membros” na landing é ilustrativo.
- O papel em demonstração deriva do e-mail ou dos botões de teste; em produção vem de `profiles.role`.
- Sem pagamentos, sem chat em tempo real, sem envio de e-mails próprios (usa os do Supabase Auth).
- Sem internacionalização: só português.
- Os componentes de página são em grande parte *client components* (simplicidade em demonstração); podes mover leituras para *server components* ao ligar o Supabase.
