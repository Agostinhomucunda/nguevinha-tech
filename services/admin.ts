import { challenges as mock } from "@/lib/mock";
import { demoGet, demoSet, uid, wait } from "@/lib/demoDb";
import { canTransition, weightedScore } from "@/lib/domain";
import { supabase } from "@/lib/supabase/client";
import type { Challenge, ChallengeStatus, Criterion } from "@/types";

// Back-office em demonstração. TODO(supabase): estas operações devem passar por RLS/funções SQL (ver docs/rls.md).
export async function createChallenge(input: Omit<Challenge, "id" | "participants" | "faq" | "dbId">): Promise<Challenge> {
  await wait(400);
  const id = input.title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").slice(0, 40) + "-" + uid("").slice(1, 4);
  const c: Challenge = { ...input, id, participants: 0, faq: [] };
  demoSet("custom-challenges", [c, ...demoGet<Challenge[]>("custom-challenges", [])]);
  return c;
}

export async function setChallengeStatus(id: string, to: ChallengeStatus) {
  const custom = demoGet<Challenge[]>("custom-challenges", []);
  const overrides = demoGet<Record<string, ChallengeStatus>>("status-overrides", {});
  const current = custom.find((c) => c.id === id)?.status ?? overrides[id] ?? mock.find((c) => c.id === id)?.status;
  if (!current) throw new Error("Desafio não encontrado.");
  if (!canTransition(current, to)) throw new Error(`Transição não permitida: ${current} → ${to}.`);
  if (custom.some((c) => c.id === id)) demoSet("custom-challenges", custom.map((c) => (c.id === id ? { ...c, status: to } : c)));
  else demoSet("status-overrides", { ...overrides, [id]: to });
  audit("challenge.status", `${id}: ${current} → ${to}`);
}

export interface Evaluation { submissionId: string; scores: Record<string, number>; comment: string; total: number }
export async function saveEvaluation(challengeId: string, criteria: Criterion[], submissionId: string, scores: Record<string, number>, comment: string): Promise<Evaluation> {
  if (comment.trim().length < 10) throw new Error("Justifica a avaliação (mín. 10 caracteres).");
  const e: Evaluation = { submissionId, scores, comment, total: weightedScore(scores, criteria) };
  const all = demoGet<Record<string, Evaluation>>("evaluations", {});
  demoSet("evaluations", { ...all, [`${challengeId}:${submissionId}`]: e });
  audit("evaluation.save", `${challengeId}/${submissionId} = ${e.total}`);
  return e;
}
export const getEvaluations = () => demoGet<Record<string, Evaluation>>("evaluations", {});

export async function publishResults(challengeId: string) {
  await wait(400);
  await setChallengeStatus(challengeId, "resultados_publicados");
  audit("results.publish", challengeId);
}

export interface Report { id: string; target: string; reason: string; status: "aberta" | "resolvida"; createdAt?: string; targetType?: string; }
const seedReports: Report[] = [
  { id: "r1", target: "Post em “Programadores de Angola”", reason: "Possível spam", status: "aberta" },
  { id: "r2", target: "Perfil de utilizador (demonstração)", reason: "Linguagem ofensiva", status: "aberta" },
];
export const listReports = async () => {
  if (!supabase) return demoGet<Report[]>("reports", seedReports);
  const { data, error } = await supabase.from("reports").select("id, target_type, reason, status, created_at").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => ({ id: r.id, target: r.target_type === "utilizador" ? "Perfil de utilizador" : "Publicação", reason: r.reason, status: r.status === "resolvida" ? "resolvida" as const : "aberta" as const, createdAt: r.created_at, targetType: r.target_type }));
};
export async function resolveReport(id: string, action: string) {
  if (supabase) {
    const { error } = await supabase.from("reports").update({ status: "resolvida" }).eq("id", id).select("id").single();
    if (error) throw new Error(error.message);
    await supabase.from("moderation_actions").insert({ report_id: id, action });
    return listReports();
  }
  const next = demoGet<Report[]>("reports", seedReports).map((r) => (r.id === id ? { ...r, status: "resolvida" as const } : r));
  demoSet("reports", next); audit("moderation", `${id}: ${action}`); return next;
}
export async function createReport(target: string, reason: string, targetType: "publicação" | "utilizador" = "publicação") {
  if (supabase) {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) throw new Error("Inicia sessão para denunciar.");
    const { error } = await supabase.from("reports").insert({ reporter_id: auth.user.id, target_type: targetType, target_id: null, reason: `${target}: ${reason}` });
    if (error) throw new Error(error.message);
    return;
  }
  demoSet("reports", [{ id: uid("r"), target, reason, status: "aberta" as const }, ...demoGet<Report[]>("reports", seedReports)]);
}

export function audit(action: string, detail: string) {
  demoSet("audit", [{ at: new Date().toISOString(), action, detail }, ...demoGet<unknown[]>("audit", [])].slice(0, 100));
}
export const listAudit = () => demoGet<{ at: string; action: string; detail: string }[]>("audit", []);
