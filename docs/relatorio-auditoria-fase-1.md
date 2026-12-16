# NguevinhaTech — Relatório de auditoria da Fase 1

**Data:** 16 de dezembro de 2026  
**Âmbito:** análise do ZIP recebido, sem criação de repositório GitHub, projeto Supabase ou alterações de implementação.

## 1. Resumo executivo

A NguevinhaTech é uma aplicação web em Next.js 14 com App Router, TypeScript, React 18, Tailwind CSS e integração preparada para Supabase. A interface está bastante desenvolvida e preserva a identidade visual definida: roxo como cor principal, dourado para acções, cartões arredondados, logótipo, mascote e layout responsivo.

O projecto encontra-se explicitamente em **modo demonstração**. A autenticação, a maioria das operações e os dados de várias áreas usam dados fictícios e `localStorage`. Existe uma base importante de integração Supabase, incluindo esquema PostgreSQL, RLS, Storage e alguns serviços ligados condicionalmente ao Supabase, mas essa integração ainda não foi validada contra um projecto real.

A compilação não está pronta neste momento: existe um erro TypeScript em `lib/auth.tsx` e um teste unitário falha na validação de submissões. O lint termina sem erros, mas com dois avisos de dependências de React Hooks.

## 2. Tecnologias e configuração

- Next.js `14.2.15`, React `18.3.1` e App Router.
- TypeScript `5.5` em modo `strict`.
- Tailwind CSS `3.4.4`, PostCSS e Autoprefixer.
- Supabase JS `2.45.0`, com Auth, Postgres, Storage e preparação para Realtime.
- `lucide-react` para ícones.
- Vitest para testes unitários.
- Variáveis previstas: `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Não foi encontrada chave secreta no projecto; a `service_role` está apenas documentada como variável que nunca deve ir para o browser.

## 3. Estrutura actual

O ZIP contém aproximadamente 175 entradas e cerca de 2,85 MB, incluindo:

- `app/`: 40 páginas e 4 layouts, organizados em grupos público, autenticado e administrativo.
- `components/`: 11 componentes, incluindo UI reutilizável, navegação, autenticação, marca, mascote, estados vazios e banner de demonstração.
- `services/`: 5 ficheiros que centralizam chamadas de dados.
- `lib/`: autenticação, cliente Supabase, domínio, validações, estado demo e dados mock.
- `features/`: visualização de perfis e gate de desafios.
- `supabase/`: 3 migrações SQL e um `seed.sql`.
- `tests/`: testes da lógica de domínio e validações.
- `public/assets/`: logótipos SVG e 15 poses individuais da mascote.
- `docs/`: estado, RLS, ligação ao Supabase, seed/demo e referências visuais.

A separação entre páginas, componentes e serviços é adequada para continuar o trabalho sem redesenhar a aplicação.

## 4. Páginas e áreas existentes

### Área pública

Landing page, entrar, criar conta, recuperação de palavra-passe, onboarding, sobre e ajuda.

### Área autenticada

Dashboard, desafios, detalhe do desafio, participação, equipa, área de trabalho, submissão, resultados, participações, comunidades, criação e detalhe de comunidade, pessoas, perfil próprio e de terceiros, mensagens, biblioteca, ranking, Hall da Fama, notícias, oportunidades, patrocinadores, notificações e definições.

### Área administrativa

Painel, gestão de desafios, criação de desafio, participantes/submissões, avaliação, resultados, biblioteca, moderação e patrocinadores.

## 5. Funcionalidades já operacionais em demonstração

A documentação e o código indicam que estão implementados no modo demo:

- Navegação pública, autenticada e administrativa.
- Login, registo, recuperação de palavra-passe e logout simulados.
- Alternância para perfis demo de membro, avaliador, moderador e administrador.
- Onboarding em cinco passos.
- Exploração de desafios com pesquisa, filtros, ordenação e vista grelha/lista.
- Consulta de detalhe, regras, modalidade, participação individual/equipa e gestão de equipa.
- Checklist de trabalho e fluxo de submissão com validação, ficheiros, links, versões, recibo e bloqueio por prazo.
- Resultados, participações e páginas de comunidades.
- Criação/entrada em comunidades, publicações e denúncia em modo demo.
- Pessoas, perfis, mensagens, notificações, biblioteca, ranking, Hall da Fama, notícias, oportunidades e patrocinadores em modo demo.
- Back-office visual com máquina de estados de desafios, avaliação, resultados, biblioteca, moderação e patrocinadores.
- Componentes acessíveis básicos: labels, estados de carregamento, mensagens de erro, foco em modais, navegação por teclado e link para saltar ao conteúdo.

“Operacional” aqui significa que o fluxo de interface e a persistência demo funcionam localmente; não significa que os dados estejam ainda ligados a uma base real.

## 6. Integrações já preparadas

### Supabase

O esquema SQL já contempla perfis, papéis, interesses, competências, conexões, patrocinadores, desafios, regras, entregáveis, critérios, FAQs, equipas, participantes, submissões, avaliações, resultados, prémios, comunidades, publicações, comentários, conversas, mensagens, notificações, biblioteca, oportunidades, notícias, denúncias, moderação e auditoria.

Também existem:

- Trigger para criar automaticamente um perfil após o registo em Auth.
- Funções auxiliares para papel actual, administrador, moderador, avaliador e membros de conversas/comunidades.
- RLS activado nas tabelas públicas.
- Políticas para perfis, desafios, participação, submissões, avaliação, resultados, comunidades, mensagens, notificações, biblioteca, oportunidades, denúncias e auditoria.
- Buckets `avatars`, `covers`, `library` e `submissions`; o bucket de submissões está privado.
- Índices para desafios, participantes, submissões, mensagens, publicações e notificações.
- Trigger de auditoria de alterações de estado dos desafios.

### Código actualmente condicionado ao Supabase

Quando as variáveis de ambiente existem, o cliente Supabase é criado. Já há caminhos reais em autenticação/perfil, listagem de desafios, consulta de desafio, participação, participações, submissões, upload de ficheiros, listagem de comunidades e criação de comunidades.

Estes caminhos ainda não foram testados contra uma instância Supabase real. A maioria das áreas restantes continua a usar dados mock ou `localStorage`.

## 7. Funcionalidades ainda demonstrativas ou incompletas

Estão marcadas no código com `TODO(supabase)` ou dependem directamente de dados fictícios:

- Back-office: criação e alteração de desafios, avaliações, publicação de resultados, moderação e auditoria.
- Publicações e comentários persistentes.
- Entrada/saída de comunidades em Supabase.
- Mensagens, conversas e notificações; falta Realtime.
- Pessoas, perfis públicos e descoberta por interesses/competências.
- Biblioteca, notícias, oportunidades, ranking e Hall da Fama.
- Patrocinadores e propostas de financiamento.
- Upload/gestão completa de avatar e capa.
- Convites de equipa, bloqueio/denúncia de mensagens e gestão detalhada de permissões.
- E-mails de produto; actualmente depende do fluxo de e-mail do Supabase Auth.
- Pagamentos de inscrição, correctamente não implementados nesta primeira fase.

## 8. Problemas encontrados na validação

### Bloqueios

1. **TypeScript/build:** `lib/auth.tsx:37` usa `supabase.from(...)` depois de uma verificação indirecta, mas o TypeScript não consegue garantir que o cliente não é `null`. `npm run typecheck` falha e `npm run build` também falha pelo mesmo motivo.
2. **Teste unitário:** `tests/domain.test.ts` espera um erro `files` na validação de submissão, mas o caso de teste fornecido não satisfaz as condições actuais de `validateSubmission` para produzir esse erro. Resultado: 10 testes passam e 1 falha.

### Avisos e riscos a tratar

3. **Lint:** passa, mas `lib/useAsync.ts` tem dois avisos `react-hooks/exhaustive-deps` sobre dependências de `useCallback`.
4. **GitHub Pages:** ainda não há `output: 'export'`, configuração de base path/asset prefix, fallback de rotas dinâmicas ou GitHub Actions. A configuração actual é de uma aplicação Next.js normal, não de publicação estática no Pages.
5. **Cobertura de Storage:** o SQL cria quatro buckets, enquanto a especificação prevê mais finalidades. É necessário decidir quais devem ser públicos/privados e rever as políticas, especialmente para capas, biblioteca, certificados, galeria e anexos de mensagens.
6. **Administração:** a UI protege rotas por papel, mas a própria documentação reconhece que a segurança real deve ser confirmada pela RLS e por operações server-side/Edge Functions. A integração administrativa ainda não está implementada.
7. **Esquema ainda não verificado em execução:** há migrações e RLS preparadas, mas não foram aplicadas nem testadas numa base Supabase nova.
8. **Demonstração facilmente confundível com produção:** vários fluxos têm aparência completa, mas continuam a gravar apenas no navegador. O `DemoBanner` ajuda, mas deve permanecer activo até a migração de cada módulo estar validada.

## 9. Plano de implementação recomendado

1. **Fase 1 — concluída após validação do proprietário:** corrigir os dois bloqueios de qualidade, registar a linha de base e aprovar o relatório.
2. **Fase 2 — GitHub e compilação:** corrigir TypeScript/testes, organizar scripts, preparar CI, definir estratégia de export/roteamento para GitHub Pages e garantir build limpo.
3. **Fase 3 — Supabase:** criar o novo projecto, aplicar migrações numa ordem controlada, rever RLS/Storage, configurar Auth/URLs e executar seed de referência.
4. **Fase 4 — identidade:** ligar autenticação, perfis, interesses, competências, uploads, privacidade e papéis; testar visitante, membro e administrador.
5. **Fase 5 — desafios:** ligar desafios, participação, equipas, convites e submissões; validar prazos, ficheiros e permissões.
6. **Fase 6 — avaliação:** ligar atribuição de jurados, critérios, notas, classificação, publicação e Hall da Fama com consentimento.
7. **Fase 7 — comunidade:** ligar comunidades, membros, publicações, comentários, descoberta de pessoas e mensagens com Realtime quando necessário.
8. **Fase 8 — conteúdos:** ligar biblioteca, notificações, ranking, notícias, oportunidades e patrocinadores.
9. **Fase 9 — administração e segurança:** implementar operações administrativas server-side, auditoria, denúncias, moderação e testes RLS por papel.
10. **Fase 10 — publicação experimental:** publicar, testar rotas directas/refresh, responsividade, acessibilidade, segurança e fluxos completos.

## 10. Decisão para avançar

O projecto tem uma base visual e funcional sólida para continuar, sem reconstrução. Recomenda-se corrigir primeiro os dois bloqueios identificados e só depois iniciar a Fase 2. Nesta auditoria não foram criados repositórios, projectos Supabase nem recursos externos, conforme a instrução de começar exclusivamente pela análise.
