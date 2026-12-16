-- Dados mínimos de referência (opcional). Não inclui utilizadores: crie-os pelo Auth do Supabase.
insert into challenge_categories (name, slug) values
 ('Tecnologia','tecnologia'),('Design','design'),('Conteúdo','conteudo'),('Empreendedorismo','empreendedorismo'),('Música','musica'),('Educação','educacao')
on conflict do nothing;
insert into interests (name) values ('Tecnologia'),('Design'),('Música'),('Vídeo'),('Empreendedorismo'),('Educação'),('Fotografia'),('Escrita'),('Jogos'),('Desporto') on conflict do nothing;
insert into skills (name) values ('React'),('Python'),('Figma'),('Edição de vídeo'),('Pitch'),('Produção musical'),('Ilustração'),('Dados'),('Guião'),('Gestão de projetos') on conflict do nothing;
-- Para promover o primeiro administrador (substitua o e-mail):
-- update profiles set role = 'administrador' where id = (select id from auth.users where email = 'o-teu-email@exemplo.com');
