"use client";
import { useEffect, useState } from "react";
import { Button, Card, Input, Select, Spinner } from "@/components/ui";
import { EmptyState } from "@/components/EmptyState";
import { useToast } from "@/components/Toast";
import { ChallengeGate, Crumbs } from "@/features/challenges/ChallengeGate";
import { demoGet, demoSet } from "@/lib/demoDb";
import { useAuth } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { people } from "@/lib/mock";
import { getParticipation } from "@/services/challenges";
import type { Challenge, Participation } from "@/types";

interface Member { name: string; role: string }
function Team({ c }: { c: Challenge }) {
  const { user } = useAuth();
  const toast = useToast();
  const [part, setPart] = useState<Participation | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [q, setQ] = useState("");
  const [remoteLoading, setRemoteLoading] = useState(isSupabaseConfigured);
  const [remoteError, setRemoteError] = useState("");
  const key = `team:${c.id}`;
  useEffect(() => {
    let active = true;
    if (!user) { setRemoteLoading(false); return; }
    setRemoteError(""); setRemoteLoading(true);
    void getParticipation(user.id, c.id).then((p) => {
      if (!active) return;
      setPart(p);
      if (!isSupabaseConfigured && p) setMembers(demoGet<Member[]>(key, [{ name: user.name, role: "Líder" }, ...(p.members ?? []).map((m) => ({ name: m, role: "Membro" }))]));
      if (isSupabaseConfigured && p?.mode === "equipa") setMembers([{ name: user.name, role: "Líder" }]);
    }).catch((err) => { if (active) setRemoteError(err instanceof Error ? err.message : "Não foi possível carregar a equipa."); }).finally(() => { if (active) setRemoteLoading(false); });
    return () => { active = false; };
  }, [c.id, key, user, user?.id, user?.name]);
  const save = (m: Member[]) => { setMembers(m); demoSet(key, m); };
  if (remoteLoading) return <Spinner label="A carregar a participação…" />;
  if (isSupabaseConfigured && remoteError) return <Card className="text-sm text-bad"><p role="alert">{remoteError}</p></Card>;
  if (!part || part.mode !== "equipa") return <EmptyState title="Sem equipa neste desafio" text="Participa em equipa para gerir membros e funções." action={<Button href={`/desafios/${c.id}/participar`}>Participar</Button>} />;
  const max = c.maxTeam ?? 4;
  const add = (name: string) => { if (members.length >= max) return toast(`Máximo de ${max} membros.`, "error"); save([...members, { name, role: "Membro" }]); setQ(""); toast(`${name} convidado(a).`); };
  const found = people.filter((p) => q && p.name.toLowerCase().includes(q.toLowerCase()) && !members.some((m) => m.name === p.name));
  if (isSupabaseConfigured) {
    if (remoteLoading) return <Spinner label="A carregar a participação…" />;
    if (remoteError) return <Card className="text-sm text-bad"><p role="alert">{remoteError}</p></Card>;
    if (!part || part.mode !== "equipa") return <EmptyState title="Sem equipa neste desafio" text="Ainda não existe uma participação de equipa associada à tua conta." action={<Button href={`/desafios/${c.id}/participar`}>Participar</Button>} />;
    return <><Crumbs items={[["Desafios", "/desafios"], [c.title, `/desafios/${c.id}`], ["Equipa"]]} /><Card><h1 className="text-xl font-bold text-brand-dark">Equipa “{part.teamName ?? "sem nome"}”</h1><p className="mt-2 text-sm text-muted">A participação de equipa está guardada na tua conta. A gestão de convites e funções ainda não está ligada ao backend; não apresentamos nem gravamos membros de demonstração nesta conta.</p><Button href={`/desafios/${c.id}`} variant="outline" className="mt-4">Voltar ao desafio</Button></Card></>;
  }
  return (
    <>
      <Crumbs items={[["Desafios", "/desafios"], [c.title, `/desafios/${c.id}`], ["Equipa"]]} />
      <h1 className="mb-4 text-2xl font-bold text-brand-dark">Equipa “{part.teamName}”</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card><h2 className="mb-3 font-semibold">Membros ({members.length}/{max})</h2><ul className="space-y-2">{members.map((m, i) => (
          <li key={m.name} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line p-2 text-sm"><span>{m.name}</span><span className="flex items-center gap-2"><select aria-label={`Função de ${m.name}`} className="rounded-lg border border-line px-2 py-1 text-xs" value={m.role} onChange={(e) => save(members.map((x, j) => (j === i ? { ...x, role: e.target.value } : x)))}>{["Líder", "Desenvolvimento", "Design", "Conteúdo", "Membro"].map((r) => <option key={r}>{r}</option>)}</select>{i > 0 && <Button size="sm" variant="ghost" onClick={() => save(members.filter((_, j) => j !== i))}>Remover</Button>}</span></li>))}</ul></Card>
        <Card><h2 className="mb-3 font-semibold">Convidar</h2><Input label="Pesquisar pessoas" value={q} onChange={(e) => setQ(e.target.value)} />{found.map((p) => <button key={p.id} onClick={() => add(p.name)} className="mt-2 flex w-full justify-between rounded-lg border border-line p-2 text-sm hover:bg-brand-soft">{p.name}<span className="text-brand">Convidar</span></button>)}<div className="mt-4"><Select label="Função por defeito" options={["Membro", "Design", "Desenvolvimento", "Conteúdo"]} onChange={() => {}} /></div></Card>
      </div>
    </>
  );
}
export default function Page() { return <ChallengeGate>{(c) => <Team c={c} />}</ChallengeGate>; }
