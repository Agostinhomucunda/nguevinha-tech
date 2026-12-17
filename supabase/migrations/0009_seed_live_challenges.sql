-- Torna os desafios principais visíveis no site em registos reais do Supabase.
-- Os inserts são idempotentes por slug para não duplicar desafios.
insert into public.challenges (slug, title, summary, description, category_id, level, mode, status, deadline, max_team, prize_first, prize_second, prize_third, prize_status, featured, cover_style)
select v.slug, v.title, v.summary, v.description, c.id, v.level, v.mode::challenge_mode, 'aberto'::challenge_status, v.deadline::timestamptz, v.max_team, v.prize_first, v.prize_second, v.prize_third, 'financiado'::prize_status, v.featured, v.cover_style
from (values
  ('app-bairro', 'Cria uma app para resolver um problema do teu bairro', 'Uma solução digital simples, útil e pensada para a comunidade.', 'Identifica um problema real do teu bairro e cria uma proposta de aplicação que o resolva de forma clara, acessível e segura.', 'Tecnologia', 'Intermédio', 'ambos', '2027-01-15T23:59:00+00', 4, '250 000 Kz', '150 000 Kz', '100 000 Kz', true, true, 'dots'),
  ('identidade-visual', 'Identidade visual para uma iniciativa comunitária', 'Cria uma identidade visual coerente para uma causa local.', 'Desenvolve uma identidade visual que ajude uma iniciativa comunitária a comunicar melhor e a mobilizar a sua comunidade.', 'Design', 'Iniciante', 'individual', '2027-01-08T23:59:00+00', null, '150 000 Kz', '90 000 Kz', '60 000 Kz', true, true, 'stripes'),
  ('video-30s', 'Vídeo de 30 segundos sobre uma solução para Angola', 'Conta uma ideia de impacto em apenas 30 segundos.', 'Produz um vídeo curto, original e mobilizador sobre uma solução que possa melhorar a vida de pessoas em Angola.', 'Conteúdo', 'Iniciante', 'individual', '2027-01-22T23:59:00+00', null, '180 000 Kz', '100 000 Kz', '70 000 Kz', true, false, 'rings'),
  ('ideia-negocio', 'Ideia de negócio para um serviço local', 'Transforma uma necessidade local numa oportunidade sustentável.', 'Apresenta uma ideia de negócio realista para um serviço local, explicando o problema, o público, a proposta de valor e a sustentabilidade.', 'Empreendedorismo', 'Intermédio', 'ambos', '2027-02-05T23:59:00+00', 4, '300 000 Kz', '175 000 Kz', '100 000 Kz', true, false, 'plain')
) as v(slug, title, summary, description, category, level, mode, deadline, max_team, prize_first, prize_second, prize_third, prize_status_unused, featured, cover_style)
join public.challenge_categories c on c.name = v.category
on conflict (slug) do update set title = excluded.title, summary = excluded.summary, description = excluded.description, category_id = excluded.category_id, level = excluded.level, mode = excluded.mode, status = excluded.status, deadline = excluded.deadline, max_team = excluded.max_team, prize_first = excluded.prize_first, prize_second = excluded.prize_second, prize_third = excluded.prize_third, prize_status = excluded.prize_status, featured = excluded.featured, cover_style = excluded.cover_style, updated_at = now();

insert into public.challenge_deliverables (challenge_id, position, text)
select c.id, x.position, x.text from (values
  ('app-bairro', 1, 'Briefing e problema identificado'), ('app-bairro', 2, 'Protótipo navegável'), ('app-bairro', 3, 'Vídeo ou apresentação da solução'),
  ('identidade-visual', 1, 'Logótipo e sistema visual'), ('identidade-visual', 2, 'Aplicações da identidade'), ('identidade-visual', 3, 'Memória descritiva'),
  ('video-30s', 1, 'Vídeo final até 30 segundos'), ('video-30s', 2, 'Guião e referências'), ('video-30s', 3, 'Declaração de originalidade'),
  ('ideia-negocio', 1, 'Resumo do problema e cliente'), ('ideia-negocio', 2, 'Proposta de valor'), ('ideia-negocio', 3, 'Plano simples de sustentabilidade')
) x(slug, position, text) join public.challenges c on c.slug = x.slug
where not exists (select 1 from public.challenge_deliverables d where d.challenge_id = c.id and d.position = x.position);

insert into public.challenge_rules (challenge_id, position, text)
select c.id, x.position, x.text from (values
  ('app-bairro', 1, 'A solução deve responder a uma necessidade real.'), ('app-bairro', 2, 'O trabalho deve ser original.'),
  ('identidade-visual', 1, 'A identidade deve respeitar a iniciativa representada.'), ('identidade-visual', 2, 'Usa apenas materiais com autorização.'),
  ('video-30s', 1, 'O vídeo deve ter no máximo 30 segundos.'), ('video-30s', 2, 'Respeita a privacidade das pessoas filmadas.'),
  ('ideia-negocio', 1, 'A proposta deve ser viável no contexto local.'), ('ideia-negocio', 2, 'Explica custos, público e sustentabilidade.')
) x(slug, position, text) join public.challenges c on c.slug = x.slug
where not exists (select 1 from public.challenge_rules r where r.challenge_id = c.id and r.position = x.position);

insert into public.challenge_criteria (challenge_id, name, weight)
select c.id, x.name, x.weight from (values
  ('app-bairro', 'Utilidade da solução', 40), ('app-bairro', 'Clareza do protótipo', 30), ('app-bairro', 'Impacto na comunidade', 30),
  ('identidade-visual', 'Conceito', 35), ('identidade-visual', 'Qualidade visual', 35), ('identidade-visual', 'Aplicabilidade', 30),
  ('video-30s', 'Mensagem', 35), ('video-30s', 'Criatividade', 35), ('video-30s', 'Execução', 30),
  ('ideia-negocio', 'Problema e cliente', 35), ('ideia-negocio', 'Proposta de valor', 35), ('ideia-negocio', 'Sustentabilidade', 30)
) x(slug, name, weight) join public.challenges c on c.slug = x.slug
where not exists (select 1 from public.challenge_criteria k where k.challenge_id = c.id and k.name = x.name);
