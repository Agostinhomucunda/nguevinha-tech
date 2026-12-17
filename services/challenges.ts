import { supabase } from "@/lib/supabase/client";
import { challenges as mock } from "@/lib/mock";
import { demoGet, demoSet, uid, wait } from "@/lib/demoDb";
import { isOpenForSubmission } from "@/lib/domain";
import type { Challenge, ChallengeStatus, Participation, Submission } from "@/types";
import { createNotification } from "@/services/messages";

function withOverrides(list: Challenge[]): Challenge[] {
  const o = demoGet<Record<string, ChallengeStatus>>("status-overrides", {});
  return list.map((c) => (o[c.id] ? { ...c, status: o[c.id] } : c));
}

const SELECT = "id, slug, title, summary, description, level, mode, status, deadline, max_team, prize_first, prize_second, prize_third, prize_status, featured, cover_style, challenge_categories(name), sponsors(name), challenge_rules(position,text), challenge_criteria(name,weight), challenge_deliverables(position,text), challenge_faqs(question,answer), challenge_participants(count)";
const DEMO_PARTICIPATIONS: Participation[] = [
  { challengeId: "identidade-visual", mode: "individual", createdAt: "2026-12-04T10:00:00.000Z", checklist: { briefing: true, pesquisa: true }, status: "sob_analise" },
  { challengeId: "app-bairro", mode: "equipa", teamName: "Bairro Digital", members: ["Carlos Júnior", "Ana Mendes"], createdAt: "2026-12-01T10:00:00.000Z", checklist: { problema: true }, status: "sob_analise" },
];

/* eslint-disable @typescript-eslint/no-explicit-any */
function fromRow(r: any): Challenge {
  const sorted = (a: any[] | null) => [...(a ?? [])].sort((x, y) => x.position - y.position).map((i) => i.text);
  return {
    id: r.slug, dbId: r.id, title: r.title, summary: r.summary ?? "", description: r.description ?? "",
    category: r.challenge_categories?.name ?? "Geral", level: r.level, mode: r.mode, status: r.status, deadline: r.deadline,
    participants: r.challenge_participants?.[0]?.count ?? 0, sponsor: r.sponsors?.name ?? "—",
    prizes: { first: r.prize_first ?? "—", second: r.prize_second ?? "—", third: r.prize_third ?? "—" },
    prizeStatus: r.prize_status, rules: sorted(r.challenge_rules), deliverables: sorted(r.challenge_deliverables),
    criteria: r.challenge_criteria ?? [], faq: (r.challenge_faqs ?? []).map((f: any) => ({ q: f.question, a: f.answer })),
    featured: r.featured, demo: false, cover: r.cover_style ?? "plain", maxTeam: r.max_team ?? undefined,
  };
}

export async function listChallenges(): Promise<Challenge[]> {
  if (!supabase) { await wait(); return withOverrides([...demoGet<Challenge[]>("custom-challenges", []), ...mock]).filter((c) => c.status !== "rascunho"); }
  const { data, error } = await supabase.from("challenges").select(SELECT).neq("status", "rascunho").order("deadline");
  if (error) throw new Error(error.message);
  const live = (data ?? []).map(fromRow);
  const liveIds = new Set(live.map((challenge) => challenge.id));
  const examples = mock.filter((challenge) => !liveIds.has(challenge.id)).map((challenge) => ({ ...challenge, demo: true }));
  return withOverrides([...examples, ...live]).filter((challenge) => challenge.status !== "rascunho");
}

export async function listAllChallengesAdmin(): Promise<Challenge[]> {
  if (!supabase) { await wait(); return withOverrides([...demoGet<Challenge[]>("custom-challenges", []), ...mock]); }
  const { data, error } = await supabase.from("challenges").select(SELECT).order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(fromRow);
}

export async function getChallenge(id: string): Promise<Challenge | null> {
  if (!supabase) { const all = await listAllChallengesAdmin(); return all.find((c) => c.id === id) ?? null; }
  const { data, error } = await supabase.from("challenges").select(SELECT).eq("slug", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (data) return fromRow(data);
  const example = mock.find((challenge) => challenge.id === id);
  return example ? { ...example, demo: true } : null;
}

/* ---------- participações ---------- */
export async function listParticipations(userId?: string): Promise<Participation[]> {
  const local = typeof window !== "undefined" ? demoGet<Participation[]>("participations", []) : DEMO_PARTICIPATIONS;
  if (!supabase) { await wait(150); return local; }
  let query = supabase.from("challenge_participants").select("mode, created_at, status, category_answers, challenges(slug), teams(name)");
  if (userId?.trim()) query = query.eq("user_id", userId.trim());
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  const remote = (data ?? []).map((r: any) => ({ challengeId: r.challenges?.slug, mode: r.mode, teamName: r.teams?.name, createdAt: r.created_at, checklist: {}, status: r.status ?? "sob_analise", categoryAnswers: r.category_answers ?? {} }));
  return [...remote, ...local];
}

export async function getParticipation(userId: string, challengeId: string) {
  const participation = (await listParticipations(userId)).find((p) => p.challengeId === challengeId) ?? null;
  if (!participation || !supabase) return participation;
  const saved = demoGet<Record<string, Record<string, boolean>>>(`checklists:${userId}`, {});
  return { ...participation, checklist: saved[challengeId] ?? {} };
}

export async function participate(userId: string, challenge: Challenge, input: { mode: "individual" | "equipa"; teamName?: string; members?: string[]; keywordHash: string; categoryAnswers: Record<string, string> }): Promise<Participation> {
  if (challenge.status !== "aberto" || new Date(challenge.deadline).getTime() <= Date.now()) throw new Error("Este desafio já não está aberto a participações.");
  if (!supabase || !challenge.dbId) {
    await wait();
    const list = demoGet<Participation[]>("participations", DEMO_PARTICIPATIONS);
    if (list.some((p) => p.challengeId === challenge.id)) throw new Error("Já estás inscrito neste desafio.");
    const p: Participation = { challengeId: challenge.id, mode: input.mode, teamName: input.teamName, members: input.members, createdAt: new Date().toISOString(), checklist: {}, status: "sob_analise", categoryAnswers: input.categoryAnswers };
    demoSet("participations", [...list, p]);
    void createNotification(userId, `A tua inscrição em “${challenge.title}” foi registada. Já podes preparar e enviar o teu trabalho.`, `/desafios/${challenge.id}/trabalho`, "sucesso");
    return p;
  }
  let teamId: string | null = null;
  if (input.mode === "equipa") {
    const { data: t, error: te } = await supabase.from("teams").insert({ challenge_id: challenge.dbId, name: input.teamName, owner_id: userId }).select("id").single();
    if (te) throw new Error(te.message);
    teamId = t.id;
    const { error: memberError } = await supabase.from("team_members").insert({ team_id: teamId, user_id: userId, role: "lider" });
    if (memberError) {
      await supabase.from("teams").delete().eq("id", teamId);
      throw new Error(memberError.message);
    }
  }
  const { error } = await supabase.from("challenge_participants").insert({ challenge_id: challenge.dbId, user_id: userId, mode: input.mode, team_id: teamId, claim_keyword_hash: input.keywordHash, category_answers: input.categoryAnswers, status: "sob_analise" });
  if (error) throw new Error(error.code === "23505" ? "Já estás inscrito neste desafio." : error.message);
  void createNotification(userId, `A tua inscrição em “${challenge.title}” foi registada. Já podes preparar e enviar o teu trabalho.`, `/desafios/${challenge.id}/trabalho`, "sucesso");
  return { challengeId: challenge.id, mode: input.mode, teamName: input.teamName, createdAt: new Date().toISOString(), checklist: {}, status: "sob_analise", categoryAnswers: input.categoryAnswers };
}

export async function toggleChecklist(userId: string, challengeId: string, item: string) {
  const participation = await getParticipation(userId, challengeId);
  if (!participation) return null;
  const checklist = { ...participation.checklist, [item]: !participation.checklist[item] };
  if (supabase) {
    const saved = demoGet<Record<string, Record<string, boolean>>>(`checklists:${userId}`, {});
    demoSet(`checklists:${userId}`, { ...saved, [challengeId]: checklist });
  } else {
    const list = demoGet<Participation[]>("participations", DEMO_PARTICIPATIONS);
    demoSet("participations", list.map((p) => p.challengeId === challengeId ? { ...p, checklist } : p));
  }
  return { ...participation, checklist };
}

/* ---------- submissões ---------- */
export async function listSubmissions(userId?: string, challengeId?: string): Promise<Submission[]> {
  const local = typeof window !== "undefined" ? demoGet<Submission[]>("submissions", []) : [];
  if (!supabase) { await wait(150); return challengeId ? local.filter((s) => s.challengeId === challengeId) : local; }
  let q = supabase.from("submissions").select("id, user_id, title, description, links, version, status, submitted_at, challenges(slug), profiles(full_name), submission_files(name,size,path)");
  if (userId?.trim()) q = q.eq("user_id", userId.trim());
  if (challengeId?.trim()) q = q.eq("challenges.slug", challengeId.trim());
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  const remote = (data ?? []).map((r: any) => ({ id: r.id, challengeId: r.challenges?.slug, userId: r.user_id, userName: r.profiles?.full_name, title: r.title, description: r.description, links: r.links ?? [], files: r.submission_files ?? [], version: r.version, status: r.status, submittedAt: r.submitted_at }));
  const localFiltered = challengeId ? local.filter((s) => s.challengeId === challengeId) : local;
  return [...remote, ...localFiltered];
}

export async function getSubmissionFileUrl(path: string, fileName?: string) {
  if (!supabase) return null;
  const { data, error } = await supabase.storage.from("submissions").createSignedUrl(path, 60 * 60, fileName ? { download: fileName } : undefined);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}

export async function submitWork(userId: string, challenge: Challenge, input: { title: string; description: string; links: string[]; files: File[] }): Promise<Submission> {
  if (!isOpenForSubmission(challenge)) throw new Error("O prazo terminou: já não é possível submeter ou alterar.");
  const participation = await getParticipation(userId, challenge.id);
  if (!participation) throw new Error("Tens de estar inscrito neste desafio antes de submeter um trabalho.");
  const links = input.links.map((l) => l.trim()).filter(Boolean);
  if (!supabase || !challenge.dbId) {
    await wait(600);
    const all = demoGet<Submission[]>("submissions", []);
    const version = all.filter((s) => s.challengeId === challenge.id).length + 1;
    const s: Submission = { id: uid("sub"), challengeId: challenge.id, title: input.title, description: input.description, links, files: input.files.map((f) => ({ name: f.name, size: f.size })), version, status: "enviada", submittedAt: new Date().toISOString() };
    demoSet("submissions", [...all, s]);
    void createNotification(userId, `A submissão “${input.title}” foi recebida. Agora aguarda o resultado do júri.`, `/desafios/${challenge.id}/resultados`, "info");
    return s;
  }
  const { count } = await supabase.from("submissions").select("id", { count: "exact", head: true }).eq("challenge_id", challenge.dbId).eq("user_id", userId);
  const version = (count ?? 0) + 1;
  const { data, error } = await supabase.from("submissions").insert({ challenge_id: challenge.dbId, user_id: userId, title: input.title, description: input.description, links, version, status: "enviada" }).select("id, submitted_at").single();
  if (error) throw new Error(error.message);
  const uploadedPaths: string[] = [];
  try {
    for (const f of input.files) {
      const path = `${userId}/${data.id}/${Date.now()}-${f.name}`;
      const up = await supabase.storage.from("submissions").upload(path, f, { contentType: f.type });
      if (up.error) throw new Error(`Falha no upload de ${f.name}: ${up.error.message}`);
      uploadedPaths.push(path);
      const { error: fileError } = await supabase.from("submission_files").insert({ submission_id: data.id, path, name: f.name, size: f.size, mime: f.type });
      if (fileError) throw new Error(`Falha ao registar ${f.name}: ${fileError.message}`);
    }
  } catch (error) {
    if (uploadedPaths.length) await supabase.storage.from("submissions").remove(uploadedPaths);
    await supabase.from("submissions").delete().eq("id", data.id).eq("user_id", userId);
    throw error;
  }
  void createNotification(userId, `A submissão “${input.title}” foi recebida. Agora aguarda o resultado do júri.`, `/desafios/${challenge.id}/resultados`, "info");
  return { id: data.id, challengeId: challenge.id, userId, title: input.title, description: input.description, links, files: input.files.map((f) => ({ name: f.name, size: f.size })), version, status: "enviada", submittedAt: data.submitted_at };
}
