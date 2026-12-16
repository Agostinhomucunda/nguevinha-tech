# Remover dados de demonstração
- `lib/mock.ts` contém todos os dados fictícios. Com Supabase configurado, `services/challenges.ts` e `services/communities.ts` já leem da base.
- Para esconder o aviso de demonstração basta configurar as variáveis de ambiente.
- Os cartões de desafio mostram a etiqueta “Demonstração” (`DemoTag` em `components/ui`); remove-a de `ChallengeCard.tsx` quando tiveres dados reais.
- Estado local de demonstração: chaves `ng:*` no `localStorage` (limpa-o no navegador para repor).
