import { supabase } from "@/lib/supabase/client";
import { challenges as mock } from "@/lib/mock";
import { demoGet, demoSet, uid, wait } from "@/lib/demoDb";
import { isOpenForSubmission } from "@/lib/domain";
import type { Challenge, ChallengeStatus, Participation, Submission } from "@/types";

function withOverrides(list: Challenge[]): Challenge[] {
  const o = demoGet<Record<string, ChallengeStatus>>("status-overrides", {});
  return list.map((c) => (o[c.id] ? { ...c, status: o[c.id] } : c));
}

const SELECT = "id, slug, title, summary, description, level, mode, status, deadline, max_team, prize_first, prize_second, prize_third, prize_status, featured, cover_style, challenge_categories(name), sponsors(name), challenge_rules(position,text), challenge_criteria(name,weight), challenge_deliverables(position,text), challenge_faqs(question,answer), challenge_participants(count)";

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
    featured: r.featured, cover: r.cover_style ?? "plain", maxTeam: r.max_team ?? undefined,
  };
}

export async function listChallenges(): Promise<Challenge[]> {
  if (!supabase) { await wait(); return withOverrides([...demoGet<Challenge[]>("custom-challenges", []), ...mock]).filter((c) => c.status !== "rascunho"); }
  const { data, error } = await supabase.from("challenges").select(SELECT).neq("status", "rascunho").order("deadline");
  if (error) throw new Error(error.message);
  const rows = (data ?? []).map(fromRow);
  return rows.length ? rows : withOverrides([...demoGet<Challenge[]>("custom-challenges", []), ...mock]).filter((c) => c.status !== "rascunho");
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
  return withOverrides([...demoGet<Challenge[]>("custom-challenges", []), ...mock]).find((c) => c.id === id) ?? null;
}

/* ---------- participações ---------- */
export async function listParticipations(userId: string): Promise<Participation[]> {
  const demoParticipations: Participation[] = [
    { challengeId: "identidade-visual", mode: "individual", createdAt: "2026-12-04T10:00:00.000Z", checklist: { briefing: true, pesquisa: true } },
    { challengeId: "app-bairro", mode: "equipa", teamName: "Bairro Digital", members: ["Carlos Júnior", "Ana Mendes"], createdAt: "2026-12-01T10:00:00.000Z", checklist: { problema: true } },
  ];
  if (!supabase) { await wait(150); return demoGet<Participation[]>("participations", demoParticipations); }
  const { data, error } = await supabase.from("challenge_participants").select("mode, created_at, challenges(slug), teams(name)").eq("user_id", userId);
  if (error) throw new Error(error.message);
  const rows = (data ?? []).map((r: any) => ({ challengeId: r.challenges?.slug, mode: r.mode, teamName: r.teams?.name, createdAt: r.created_at, checklist: {} }));
  return rows.length ? rows : demoGet<Participation[]>("participations", demoParticipations);
}

export async function getParticipation(userId: string, challengeId: string) {
  return (await listParticipations(userId)).find((p) => p.challengeId === challengeId) ?? null;
}

export async function participate(userId: string, challenge: Challenge, input: { mode: "individual" | "equipa"; teamName?: string; members?: string[] }): Promise<Participation> {
  if (challenge.status !== "aberto") throw new Error("Este desafio não está aberto a participações.");
  if (!supabase || !challenge.dbId) {
    await wait();
    const list = demoGet<Participation[]>("participations", []);
    if (list.some((p) => p.challengeId === challenge.id)) throw new Error("Já estás inscrito neste desafio.");
    const p: Participation = { challengeId: challenge.id, mode: input.mode, teamName: input.teamName, members: input.members, createdAt: new Date().toISOString(), checklist: {} };
    demoSet("participations", [...list, p]);
    return p;
  }
  let teamId: string | null = null;
  if (input.mode === "equipa") {
    const { data: t, error: te } = await supabase.from("teams").insert({ challenge_id: challenge.dbId, name: input.teamName, owner_id: userId }).select("id").single();
    if (te) throw new Error(te.message);
    teamId = t.id;
    await supabase.from("team_members").insert({ team_id: teamId, user_id: userId, role: "lider" });
  }
  const { error } = await supabase.from("challenge_participants").insert({ challenge_id: challenge.dbId, user_id: userId, mode: input.mode, team_id: teamId });
  if (error) throw new Error(error.code === "23505" ? "Já estás inscrito neste desafio." : error.message);
  return { challengeId: challenge.id, mode: input.mode, teamName: input.teamName, createdAt: new Date().toISOString(), checklist: {} };
}

export async function toggleChecklist(challengeId: string, item: string) {
  // Checklist é um apoio local ao participante (não é dado oficial) — mantida em localStorage também em produção.
  const list = demoGet<Participation[]>("participations", []);
  const next = list.map((p) => (p.challengeId === challengeId ? { ...p, checklist: { ...p.checklist, [item]: !p.checklist[item] } } : p));
  demoSet("participations", next);
  return next.find((p) => p.challengeId === challengeId) ?? null;
}

/* ---------- submissões ---------- */
export async function listSubmissions(userId: string, challengeId?: string): Promise<Submission[]> {
  if (!supabase) { await wait(150); const all = demoGet<Submission[]>("submissions", []); return challengeId ? all.filter((s) => s.challengeId === challengeId) : all; }
  let q = supabase.from("submissions").select("id, title, description, links, version, status, submitted_at, challenges(slug), submission_files(name,size)").eq("user_id", userId);
  if (challengeId) q = q.eq("challenges.slug", challengeId);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data ?? []).map((r: any) => ({ id: r.id, challengeId: r.challenges?.slug, title: r.title, description: r.description, links: r.links ?? [], files: r.submission_files ?? [], version: r.version, status: r.status, submittedAt: r.submitted_at }));
}

export async function submitWork(userId: string, challenge: Challenge, input: { title: string; description: string; links: string[]; files: File[] }): Promise<Submission> {
  if (!isOpenForSubmission(challenge)) throw new Error("O prazo terminou: já não é possível submeter ou alterar.");
  const links = input.links.map((l) => l.trim()).filter(Boolean);
  if (!supabase || !challenge.dbId) {
    await wait(600);
    const all = demoGet<Submission[]>("submissions", []);
    const version = all.filter((s) => s.challengeId === challenge.id).length + 1;
    const s: Submission = { id: uid("sub"), challengeId: challenge.id, title: input.title, description: input.description, links, files: input.files.map((f) => ({ name: f.name, size: f.size })), version, status: "enviada", submittedAt: new Date().toISOString() };
    demoSet("submissions", [...all, s]);
    return s;
  }
  const { count } = await supabase.from("submissions").select("id", { count: "exact", head: true }).eq("challenge_id", challenge.dbId).eq("user_id", userId);
  const version = (count ?? 0) + 1;
  const { data, error } = await supabase.from("submissions").insert({ challenge_id: challenge.dbId, user_id: userId, title: input.title, description: input.description, links, version, status: "enviada" }).select("id, submitted_at").single();
  if (error) throw new Error(error.message);
  for (const f of input.files) {
    const path = `${userId}/${data.id}/${Date.now()}-${f.name}`;
    const up = await supabase.storage.from("submissions").upload(path, f, { contentType: f.type });
    if (up.error) throw new Error(`Falha no upload de ${f.name}: ${up.error.message}`);
    await supabase.from("submission_files").insert({ submission_id: data.id, path, name: f.name, size: f.size, mime: f.type });
  }
  return { id: data.id, challengeId: challenge.id, title: input.title, description: input.description, links, files: input.files.map((f) => ({ name: f.name, size: f.size })), version, status: "enviada", submittedAt: data.submitted_at };
}
