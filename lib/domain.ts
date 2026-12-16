import type { Challenge, ChallengeStatus, Criterion } from "@/types";

export const statusLabels: Record<ChallengeStatus, string> = {
  rascunho: "Rascunho", revisao: "Em revisão", publicado: "Publicado", aberto: "Aberto",
  encerrado: "Encerrado", em_avaliacao: "Em avaliação", resultados_publicados: "Resultados publicados",
  concluido: "Concluído", cancelado: "Cancelado",
};

/** Transições permitidas entre estados de um desafio (back-office). */
export const allowedTransitions: Record<ChallengeStatus, ChallengeStatus[]> = {
  rascunho: ["revisao", "cancelado"],
  revisao: ["rascunho", "publicado", "cancelado"],
  publicado: ["aberto", "cancelado"],
  aberto: ["encerrado", "cancelado"],
  encerrado: ["em_avaliacao"],
  em_avaliacao: ["resultados_publicados"],
  resultados_publicados: ["concluido"],
  concluido: [],
  cancelado: [],
};

export function canTransition(from: ChallengeStatus, to: ChallengeStatus) {
  return allowedTransitions[from].includes(to);
}

export function msLeft(deadline: string, now = Date.now()) {
  return new Date(deadline).getTime() - now;
}

export function isOpenForSubmission(c: Pick<Challenge, "status" | "deadline">, now = Date.now()) {
  return c.status === "aberto" && msLeft(c.deadline, now) > 0;
}

export function timeLeftLabel(deadline: string, now = Date.now()) {
  const ms = msLeft(deadline, now);
  if (ms <= 0) return "Prazo terminado";
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  return d > 0 ? `${d} dias · ${h} h` : `${h} h`;
}

/** Pontuação final (0-100) a partir de notas 0-10 por critério e respetivos pesos. */
export function weightedScore(scores: Record<string, number>, criteria: Criterion[]) {
  const total = criteria.reduce((s, c) => s + c.weight, 0);
  if (total === 0) return 0;
  const sum = criteria.reduce((s, c) => s + (Math.min(10, Math.max(0, scores[c.name] ?? 0)) / 10) * c.weight, 0);
  return Math.round((sum / total) * 1000) / 10;
}

export function weightsAreValid(criteria: Criterion[]) {
  return criteria.reduce((s, c) => s + c.weight, 0) === 100;
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-AO", { day: "2-digit", month: "short", year: "numeric" });
}
