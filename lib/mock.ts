// DADOS DE DEMONSTRAÇÃO — fictícios. Para os remover, ver docs/seed-e-demo.md
import type { Challenge, Community, Conversation, LibraryItem, NewsItem, Notification, Opportunity, Person, Post, RankingRow, Sponsor, Winner } from "@/types";

const std = {
  rules: [
    "Participação gratuita e aberta a maiores de 16 anos residentes em Angola.",
    "Trabalho original: não é permitido plágio nem conteúdo gerado sem indicação da fonte.",
    "Respeitar o prazo; após o prazo não são aceites alterações.",
    "Decisões do júri são finais e justificadas por critério.",
  ],
  faq: [
    { q: "Posso participar em equipa?", a: "Sim, quando o desafio permite equipa. Cria a equipa na página de participação." },
    { q: "Há algum custo de inscrição?", a: "Não. A participação é gratuita; os prémios são financiados pelo patrocinador." },
    { q: "Posso editar a submissão?", a: "Sim, até ao prazo. Cada edição cria uma nova versão." },
  ],
};

export const challenges: Challenge[] = [
  { id: "app-bairro", title: "Cria uma app para resolver um problema do teu bairro", category: "Tecnologia", level: "Intermédio",
    summary: "Identifica um problema real na tua comunidade e propõe uma app com protótipo funcional.",
    description: "Todos os dias vemos problemas no bairro que a tecnologia pode ajudar a resolver: recolha de lixo, transporte, segurança, abastecimento de água. Escolhe um problema, entende quem é afetado e propõe uma app simples, útil e realista.",
    mode: "ambos", status: "aberto", deadline: "2027-01-15T23:59:00", participants: 87, sponsor: "Empresa exemplo (demonstração)",
    prizes: { first: "250 000 Kz", second: "150 000 Kz", third: "75 000 Kz" }, prizeStatus: "financiado", featured: true, cover: "dots", maxTeam: 4,
    deliverables: ["Protótipo ou app funcional (link ou vídeo)", "Documento de 1 página com o problema e a solução", "Captura de ecrãs ou vídeo de até 2 minutos"],
    criteria: [{ name: "Relevância do problema", weight: 30 }, { name: "Qualidade da solução", weight: 30 }, { name: "Facilidade de uso", weight: 25 }, { name: "Clareza da apresentação", weight: 15 }], ...std },
  { id: "identidade-visual", title: "Identidade visual para uma iniciativa comunitária", category: "Design", level: "Iniciante",
    summary: "Cria logótipo, paleta e aplicações para um projeto comunitário.", description: "Escolhe uma iniciativa comunitária real ou imaginária e cria a sua identidade visual: logótipo, cores, tipografia e três aplicações.",
    mode: "individual", status: "aberto", deadline: "2027-01-08T23:59:00", participants: 54, sponsor: "Estúdio exemplo (demonstração)",
    prizes: { first: "120 000 Kz", second: "70 000 Kz", third: "40 000 Kz" }, prizeStatus: "financiado", cover: "stripes",
    deliverables: ["Logótipo em PNG e SVG", "Mini-manual de marca (PDF)", "3 aplicações (cartaz, rede social, camisola)"],
    criteria: [{ name: "Originalidade", weight: 35 }, { name: "Coerência visual", weight: 30 }, { name: "Aplicabilidade", weight: 20 }, { name: "Apresentação", weight: 15 }], ...std },
  { id: "video-30s", title: "Vídeo de 30 segundos sobre uma solução para Angola", category: "Conteúdo", level: "Iniciante",
    summary: "Conta em 30 segundos uma ideia que melhora a vida de alguém.", description: "Grava um vídeo curto, com boa narrativa e som claro, a apresentar uma solução simples para um problema local.",
    mode: "individual", status: "aberto", deadline: "2027-01-22T23:59:00", participants: 41, sponsor: "Media exemplo (demonstração)",
    prizes: { first: "100 000 Kz", second: "60 000 Kz", third: "30 000 Kz" }, prizeStatus: "financiado", cover: "plain",
    deliverables: ["Vídeo MP4 até 30 segundos", "Texto de apoio (até 100 palavras)"],
    criteria: [{ name: "Mensagem", weight: 40 }, { name: "Criatividade", weight: 30 }, { name: "Qualidade técnica", weight: 30 }], ...std },
  { id: "ideia-negocio", title: "Ideia de negócio para um serviço local", category: "Empreendedorismo", level: "Intermédio",
    summary: "Desenha um modelo de negócio simples para um serviço do teu município.", description: "Apresenta uma ideia de negócio com cliente, proposta de valor, custos e receitas, pensada para a realidade local.",
    mode: "ambos", status: "aberto", deadline: "2027-02-05T23:59:00", participants: 33, sponsor: "Banco exemplo (demonstração)",
    prizes: { first: "200 000 Kz", second: "100 000 Kz", third: "50 000 Kz" }, prizeStatus: "por_confirmar", cover: "rings", maxTeam: 5,
    deliverables: ["Canvas do modelo de negócio", "Pitch de 3 minutos (vídeo ou slides)"],
    criteria: [{ name: "Viabilidade", weight: 35 }, { name: "Impacto local", weight: 30 }, { name: "Inovação", weight: 20 }, { name: "Pitch", weight: 15 }], ...std },
  { id: "beat-semtitulo", title: "Produz um beat com som de Luanda", category: "Música", level: "Avançado",
    summary: "Um beat original de 1 a 2 minutos com identidade angolana.", description: "Mistura instrumentos, ritmos e samples que representem a tua cidade. Obrigatório indicar todas as fontes de samples.",
    mode: "individual", status: "em_avaliacao", deadline: "2026-12-05T23:59:00", participants: 29, sponsor: "Label exemplo (demonstração)",
    prizes: { first: "90 000 Kz", second: "50 000 Kz", third: "25 000 Kz" }, prizeStatus: "financiado", cover: "dots",
    deliverables: ["Ficheiro de áudio WAV/MP3", "Ficha técnica com fontes dos samples"],
    criteria: [{ name: "Identidade sonora", weight: 40 }, { name: "Produção", weight: 40 }, { name: "Originalidade", weight: 20 }], ...std },
  { id: "ciencia-3min", title: "Explica um conceito de ciência em 3 minutos", category: "Educação", level: "Iniciante",
    summary: "Torna um conceito científico fácil para um colega de 12 anos.", description: "Explica um conceito de ciência com exemplos do dia a dia, em vídeo ou apresentação de até 3 minutos.",
    mode: "individual", status: "resultados_publicados", deadline: "2026-11-10T23:59:00", participants: 62, sponsor: "Fundação exemplo (demonstração)",
    prizes: { first: "80 000 Kz", second: "45 000 Kz", third: "25 000 Kz" }, prizeStatus: "em_entrega", cover: "stripes",
    deliverables: ["Vídeo ou slides (até 3 minutos)"],
    criteria: [{ name: "Clareza", weight: 40 }, { name: "Exatidão", weight: 30 }, { name: "Exemplos", weight: 30 }], ...std },
];

export const categories = ["Tecnologia", "Design", "Conteúdo", "Empreendedorismo", "Música", "Educação"];

export const people: Person[] = [
  { id: "ana-mendes", name: "Ana Mendes", area: "Design", skills: ["UI", "Branding", "Figma"], interests: ["Design", "Educação"], location: "Luanda", level: "Nível 4", xp: 2140, bio: "Designer apaixonada por soluções para a comunidade.", badges: ["1.º lugar Identidade 2026", "Mentora"], openToCollab: true },
  { id: "carlos-junior", name: "Carlos Júnior", area: "Tecnologia", skills: ["React", "Node", "Supabase"], interests: ["Tecnologia", "Empreendedorismo"], location: "Luanda", level: "Nível 5", xp: 2340, bio: "Programador full-stack. Gosto de construir com equipas pequenas.", badges: ["Campeão App 2026"], openToCollab: true },
  { id: "maria-sebastiao", name: "Maria Sebastião", area: "Conteúdo", skills: ["Vídeo", "Edição", "Guião"], interests: ["Conteúdo", "Música"], location: "Benguela", level: "Nível 3", xp: 1820, bio: "Conto histórias curtas em vídeo.", badges: ["3.º lugar Vídeo 2026"], openToCollab: true },
  { id: "paulo-gomes", name: "Paulo Gomes", area: "Tecnologia", skills: ["Python", "Dados"], interests: ["Tecnologia", "Educação"], location: "Huambo", level: "Nível 3", xp: 1610, bio: "Analista de dados em formação.", badges: [], openToCollab: false },
  { id: "rita-costa", name: "Rita Costa", area: "Design", skills: ["Ilustração", "Motion"], interests: ["Design", "Música"], location: "Lobito", level: "Nível 2", xp: 1290, bio: "Ilustradora e animadora.", badges: ["Menção honrosa"], openToCollab: true },
  { id: "nuno-batista", name: "Nuno Batista", area: "Música", skills: ["Produção", "Mistura"], interests: ["Música"], location: "Luanda", level: "Nível 4", xp: 1980, bio: "Produtor de beats.", badges: ["Beat do ano"], openToCollab: true },
  { id: "luisa-pedro", name: "Luísa Pedro", area: "Educação", skills: ["Divulgação científica", "Slides"], interests: ["Educação", "Conteúdo"], location: "Malanje", level: "Nível 2", xp: 1100, bio: "Professora e criadora de conteúdo educativo.", badges: ["1.º lugar Ciência"], openToCollab: true },
  { id: "bruno-dias", name: "Bruno Dias", area: "Empreendedorismo", skills: ["Finanças", "Pitch"], interests: ["Empreendedorismo"], location: "Luanda", level: "Nível 3", xp: 1500, bio: "Estudante de gestão, a criar o primeiro negócio.", badges: [], openToCollab: true },
];

export const communities: Community[] = [
  { id: "programadores-angola", name: "Programadores de Angola", description: "Partilha de código, dúvidas e oportunidades para quem programa.", members: 1240, privacy: "publica", tags: ["Tecnologia"], rules: ["Respeito acima de tudo", "Sem spam nem publicidade", "Partilha fontes quando ajudares"], events: [{ title: "Encontro online: boas práticas em React", date: "2027-01-10" }] },
  { id: "design-identidade", name: "Design & Identidade Visual", description: "Críticas construtivas, referências e feedback de portfólio.", members: 860, privacy: "publica", tags: ["Design"], rules: ["Feedback sempre construtivo", "Credita o trabalho de outros"], events: [{ title: "Workshop de branding", date: "2027-01-18" }] },
  { id: "jovens-empreendedores", name: "Jovens Empreendedores", description: "Ideias, parcerias e aprendizagem para quem quer começar um negócio.", members: 540, privacy: "convite", tags: ["Empreendedorismo"], rules: ["Entrada por convite", "Sem esquemas financeiros"], events: [] },
  { id: "criadores-video", name: "Criadores de Vídeo", description: "Técnicas de filmagem, edição e narrativa curta.", members: 410, privacy: "publica", tags: ["Conteúdo"], rules: ["Partilha apenas conteúdo teu ou com permissão"], events: [{ title: "Desafio relâmpago: 15 segundos", date: "2027-01-25" }] },
  { id: "beatmakers", name: "Beatmakers Luanda", description: "Produtores de música a trocar samples, dicas e colaborações.", members: 190, privacy: "privada", tags: ["Música"], rules: ["Indica sempre a origem dos samples"], events: [] },
];

export const posts: Post[] = [
  { id: "p1", communityId: "programadores-angola", author: "Ana Mendes", text: "Alguém já testou o Supabase Realtime para chat de grupo? Procuro dicas de estrutura de tabelas.", time: "há 2 h", likes: 14, comments: [{ author: "Carlos Júnior", text: "Uma tabela de mensagens com conversation_id e RLS por membro resolve bem." }] },
  { id: "p2", communityId: "programadores-angola", author: "Paulo Gomes", text: "Partilho uma lista de recursos gratuitos para aprender TypeScript.", time: "ontem", likes: 32, comments: [] },
  { id: "p3", communityId: "design-identidade", author: "Rita Costa", text: "Pedido de feedback: logótipo para uma associação de bairro. O que melhorariam?", time: "há 5 h", likes: 9, comments: [] },
];

export const conversations: Conversation[] = [
  { id: "c1", title: "Ana Mendes", group: false, members: ["Ana Mendes"], messages: [{ id: "m1", from: "Ana Mendes", text: "Olá! Vi o teu perfil, queres formar equipa para o desafio da app?", time: "09:12" }, { id: "m2", from: "eu", text: "Boa! Claro, tenho experiência com React.", time: "09:20" }] },
  { id: "c2", title: "Equipa Bairro Digital", group: true, members: ["Carlos Júnior", "Ana Mendes"], messages: [{ id: "m3", from: "Carlos Júnior", text: "Dividimos as tarefas hoje à noite?", time: "ontem" }] },
  { id: "c3", title: "Maria Sebastião", group: false, members: ["Maria Sebastião"], messages: [{ id: "m4", from: "Maria Sebastião", text: "Obrigada pelas dicas de edição!", time: "seg" }] },
];

export const notifications: Notification[] = [
  { id: "n1", text: "O desafio “Identidade visual” termina em 3 dias.", time: "há 1 h", read: false, href: "/desafios/identidade-visual" },
  { id: "n2", text: "Ana Mendes convidou-te para a equipa “Bairro Digital”.", time: "há 3 h", read: false, href: "/mensagens" },
  { id: "n3", text: "Resultados publicados: “Explica um conceito de ciência em 3 minutos”.", time: "ontem", read: true, href: "/desafios/ciencia-3min/resultados" },
  { id: "n4", text: "Nova oportunidade verificada: estágio em design.", time: "seg", read: true, href: "/oportunidades" },
];

export const news: NewsItem[] = [
  { id: "ns1", title: "Abertas as inscrições para o desafio das apps de bairro", summary: "Participação gratuita e prémios financiados por patrocinador.", date: "2026-12-10", tag: "Desafios" },
  { id: "ns2", title: "Vencedores do desafio de Ciência já conhecidos", summary: "Veja a galeria e as justificações do júri.", date: "2026-11-20", tag: "Resultados" },
  { id: "ns3", title: "Nova funcionalidade: comunidades por convite", summary: "Cria espaços privados para a tua equipa ou turma.", date: "2026-11-02", tag: "Plataforma" },
];

export const opportunities: Opportunity[] = [
  { id: "o1", title: "Estágio em design de produto (exemplo)", org: "Estúdio exemplo", type: "Estágio", location: "Luanda", verified: true, description: "Oportunidade de demonstração para ilustrar a página." },
  { id: "o2", title: "Colaboração: app para cooperativa (exemplo)", org: "Cooperativa exemplo", type: "Colaboração", location: "Remoto", verified: true, description: "Procura-se dupla de dev e designer para um protótipo." },
  { id: "o3", title: "Bolsa de formação em dados (exemplo)", org: "Fundação exemplo", type: "Formação", location: "Benguela", verified: false, description: "Em verificação pela equipa." },
];

export const sponsors: Sponsor[] = [
  { id: "s1", name: "Empresa exemplo", sector: "Telecomunicações", challenges: 2, budget: "325 000 Kz", fundingStatus: "financiado" },
  { id: "s2", name: "Banco exemplo", sector: "Finanças", challenges: 1, budget: "350 000 Kz", fundingStatus: "por_confirmar" },
  { id: "s3", name: "Fundação exemplo", sector: "Educação", challenges: 1, budget: "150 000 Kz", fundingStatus: "em_entrega" },
];

export const library: LibraryItem[] = [
  { id: "l1", title: "Cerimónia de prémios — Ciência 2026", kind: "fotografia", author: "NguevinhaTech", edition: "2026", authorized: true, moderated: true },
  { id: "l2", title: "Identidade “Mercado Vivo”", kind: "trabalho", author: "Ana Mendes", edition: "2026", authorized: true, moderated: true },
  { id: "l3", title: "Guia: como gravar vídeo com o telemóvel", kind: "educativo", author: "NguevinhaTech", edition: "—", authorized: true, moderated: true },
  { id: "l4", title: "Pódio do desafio de Vídeo", kind: "edicao", author: "NguevinhaTech", edition: "2025", authorized: true, moderated: true },
  { id: "l5", title: "App “Lixo Zero” (pendente)", kind: "trabalho", author: "Paulo Gomes", edition: "2026", authorized: false, moderated: false },
];

export const winners: Winner[] = [
  { id: "w1", name: "Luísa Pedro", challenge: "Explica um conceito de ciência em 3 minutos", edition: "2026", category: "Educação", place: 1, consent: true },
  { id: "w2", name: "Bruno Dias", challenge: "Explica um conceito de ciência em 3 minutos", edition: "2026", category: "Educação", place: 2, consent: true },
  { id: "w3", name: "Rita Costa", challenge: "Explica um conceito de ciência em 3 minutos", edition: "2026", category: "Educação", place: 3, consent: false },
  { id: "w4", name: "Carlos Júnior", challenge: "App de transporte urbano", edition: "2025", category: "Tecnologia", place: 1, consent: true },
  { id: "w5", name: "Ana Mendes", challenge: "Identidade visual para feira local", edition: "2025", category: "Design", place: 1, consent: true },
  { id: "w6", name: "Maria Sebastião", challenge: "Vídeo de 30 segundos", edition: "2025", category: "Conteúdo", place: 3, consent: true },
];

export const ranking: RankingRow[] = [
  { pos: 1, name: "Carlos Júnior", area: "Tecnologia", points: 2340, medals: 3 },
  { pos: 2, name: "Ana Mendes", area: "Design", points: 2140, medals: 3 },
  { pos: 3, name: "Nuno Batista", area: "Música", points: 1980, medals: 2 },
  { pos: 4, name: "Maria Sebastião", area: "Conteúdo", points: 1820, medals: 2 },
  { pos: 5, name: "Paulo Gomes", area: "Tecnologia", points: 1610, medals: 1 },
  { pos: 6, name: "Bruno Dias", area: "Empreendedorismo", points: 1500, medals: 1 },
  { pos: 7, name: "Rita Costa", area: "Design", points: 1290, medals: 1 },
  { pos: 8, name: "Luísa Pedro", area: "Educação", points: 1100, medals: 1 },
];

export const juryNotes = [
  { juror: "Jurado 1", note: "Excelente clareza e bons exemplos do quotidiano." },
  { juror: "Jurado 2", note: "Exatidão científica sólida; poderia usar mais visuais." },
  { juror: "Jurado 3", note: "Ótima energia e ritmo na apresentação." },
];

export const interestOptions = ["Tecnologia", "Design", "Música", "Vídeo", "Empreendedorismo", "Educação", "Fotografia", "Escrita", "Jogos", "Desporto"];
export const skillOptions = ["React", "Python", "Figma", "Edição de vídeo", "Pitch", "Produção musical", "Ilustração", "Dados", "Guião", "Gestão de projetos"];

export const challengeById = (id: string) => challenges.find((c) => c.id === id);
export const personById = (id: string) => people.find((p) => p.id === id);
export const communityById = (id: string) => communities.find((c) => c.id === id);
