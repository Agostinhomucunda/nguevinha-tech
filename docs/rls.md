# Resumo das políticas de segurança (RLS)

| Recurso | Quem lê | Quem escreve |
|---|---|---|
| Perfis | autenticados | o próprio (sem mudar `role`); admin |
| Desafios e seus detalhes | todos (exceto rascunhos) | administrador |
| Participação | o próprio e admin | o próprio, só em desafio `aberto` e antes do prazo |
| Submissões e ficheiros | dono, avaliador atribuído, admin | dono, só em desafio `aberto` e antes do prazo |
| Avaliações e notas | o avaliador autor e admin | avaliador atribuído ao desafio |
| Resultados | todos **só depois de** `published_at` | administrador |
| Prémios/Hall da Fama | quem deu `consent_publish`, o próprio, admin | administrador |
| Comunidades | públicas; privadas só membros | criador/moderador |
| Mensagens | membros da conversa | remetente membro |
| Biblioteca | só `autorizado e moderado` | autor cria; moderador aprova |
| Denúncias | quem denunciou e moderadores | moderadores resolvem |
| Auditoria | administrador | triggers/serviços |

Testa a RLS com utilizadores reais de cada papel antes de ir para produção.
