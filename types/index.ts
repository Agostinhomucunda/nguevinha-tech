export type Role = "visitante" | "membro" | "avaliador" | "moderador" | "administrador";

export type ChallengeStatus =
  | "rascunho" | "revisao" | "publicado" | "aberto" | "encerrado"
  | "em_avaliacao" | "resultados_publicados" | "concluido" | "cancelado";

export type Level = "Iniciante" | "Intermédio" | "Avançado";
export type Mode = "individual" | "equipa" | "ambos";
export type PrizeStatus = "por_confirmar" | "financiado" | "em_entrega" | "entregue";
export type CoverStyle = "dots" | "stripes" | "plain" | "rings";

export interface Criterion { name: string; weight: number }
export interface Faq { q: string; a: string }

export interface Challenge {
  id: string;
  title: string;
  category: string;
  level: Level;
  summary: string;
  description: string;
  mode: Mode;
  status: ChallengeStatus;
  deadline: string; // ISO
  participants: number;
  sponsor: string;
  prizes: { first: string; second: string; third: string };
  prizeStatus: PrizeStatus;
  rules: string[];
  deliverables: string[];
  criteria: Criterion[];
  faq: Faq[];
  featured?: boolean;
  demo?: boolean;
  cover: CoverStyle;
  maxTeam?: number;
  dbId?: string; // uuid na base de dados (modo Supabase)
}

export interface Person {
  id: string; name: string; avatar?: string; area: string; skills: string[]; interests: string[];
  location: string; level: string; xp: number; bio: string; badges: string[];
  openToCollab: boolean;
}

export interface Community {
  id: string; name: string; description: string; members: number;
  privacy: "publica" | "privada" | "convite"; tags: string[]; rules: string[];
  events: { title: string; date: string }[];
}

export interface Post { id: string; communityId: string; author: string; text: string; time: string; likes: number; comments: { author: string; text: string }[] }

export interface Conversation {
  id: string; title: string; group: boolean; members: string[];
  messages: { id: string; from: string; text: string; time: string }[];
}

export interface Notification { id: string; text: string; time: string; read: boolean; href?: string; kind?: "info" | "sucesso" | "erro" }
export interface NewsItem { id: string; title: string; summary: string; date: string; tag: string }
export interface Opportunity { id: string; title: string; org: string; type: string; location: string; verified: boolean; description: string }
export interface Sponsor { id: string; name: string; sector: string; challenges: number; budget: string; fundingStatus: PrizeStatus }
export interface LibraryItem { id: string; title: string; kind: "fotografia" | "trabalho" | "edicao" | "educativo"; author: string; edition: string; authorized: boolean; moderated: boolean }
export interface Winner { id: string; name: string; challenge: string; edition: string; category: string; place: 1 | 2 | 3 | 0; consent: boolean }
export interface RankingRow { pos: number; name: string; area: string; points: number; medals: number }

export interface Participation {
  challengeId: string; mode: "individual" | "equipa"; teamName?: string;
  members?: string[]; createdAt: string; checklist: Record<string, boolean>;
  status?: "sob_analise" | "aprovada" | "rejeitada";
  categoryAnswers?: Record<string, string>;
}

export interface Submission {
  id: string; challengeId: string; userId?: string; userName?: string; title: string; description: string;
  links: string[]; files: { name: string; size: number; path?: string }[]; version: number;
  status: "rascunho" | "enviada"; submittedAt: string;
}

export interface SessionUser { id: string; name: string; email: string; role: Role; onboardingComplete?: boolean }
