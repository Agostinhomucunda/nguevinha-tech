"use client";
import Link from "next/link";
import { Award, Medal, Trophy } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Card, ErrorState, PageHeader, Spinner, Tabs } from "@/components/ui";
import { EmptyState } from "@/components/EmptyState";
import { Mascot } from "@/components/Mascot";
import { useAuth } from "@/lib/auth";
import { statusLabels } from "@/lib/domain";
import { useAsync } from "@/lib/useAsync";
import { listChallenges, listParticipations, listSubmissions } from "@/services/challenges";

const tabs = [{ id: "todas", label: "Todas" }, { id: "prep", label: "Em preparação" }, { id: "sub", label: "Submetidas" }, { id: "aval", label: "Em avaliação" }, { id: "res", label: "Resultados" }];

export default function Page() {
  const { user } = useAuth();
  const [tab, setTab] = useState("todas");
  const { data, loading, error, reload } = useAsync(async () => {
    const [p, s, c] = await Promise.all([listParticipations(user?.id ?? ""), listSubmissions(user?.id ?? ""), listChallenges()]);
    return { p, s, c };
  }, [user?.id]);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const rows = data.p.map((p) => { const c = data.c.find((x) => x.id === p.challengeId); const sub = data.s.filter((s) => s.challengeId === p.challengeId); return { p, c, sub }; }).filter((r) => r.c);
  const filtered = rows.filter((r) => tab === "todas" || (tab === "prep" && r.sub.length === 0 && r.c!.status === "aberto") || (tab === "sub" && r.sub.length > 0) || (tab === "aval" && r.c!.status === "em_avaliacao") || (tab === "res" && ["resultados_publicados", "concluido"].includes(r.c!.status)));
  return (
    <>
      <PageHeader title="Minhas participações" actions={<Button href="/desafios" variant="gold">Explorar desafios</Button>} />
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div><Tabs tabs={tabs} value={tab} onChange={setTab} />
          {filtered.length === 0 ? <EmptyState title="Nada por aqui" text="Ainda não tens participações neste estado." pose="laptop" action={<Button href="/desafios" variant="outline">Ver desafios</Button>} /> : (
            <div className="space-y-3">{filtered.map(({ p, c, sub }) => (
              <Card key={p.challengeId} className="flex flex-wrap items-center justify-between gap-3"><div><Link href={`/desafios/${c!.id}`} className="font-semibold text-brand-dark hover:underline">{c!.title}</Link><p className="text-xs text-muted">{p.mode === "equipa" ? `Equipa ${p.teamName}` : "Individual"} · {sub.length ? `${sub.length} versão(ões) enviada(s)` : "Sem submissão"}</p></div>
                <div className="flex items-center gap-2"><Badge tone={sub.length ? "ok" : p.status === "sob_analise" ? "gold" : "gray"}>{sub.length ? "Submetida" : p.status === "sob_analise" ? "Sob análise" : statusLabels[c!.status]}</Badge><Button size="sm" variant="outline" href={`/desafios/${c!.id}/trabalho`}>Abrir área do desafio</Button></div></Card>))}</div>)}
        </div>
        <aside className="space-y-4"><Card><h2 className="font-semibold text-brand-dark">Conquistas</h2><div className="mt-3 flex gap-2" aria-label="Medalhas"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF3CC] text-gold-hover"><Trophy className="h-5 w-5" /></span><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand"><Medal className="h-5 w-5" /></span><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-muted"><Award className="h-5 w-5" /></span></div><p className="mt-2 text-xs text-muted">As medalhas aparecem quando ganhares um desafio.</p></Card><Card><h2 className="font-semibold text-brand-dark">Histórico</h2><dl className="mt-2 grid grid-cols-3 text-center text-sm"><div><dd className="text-xl font-bold text-brand">{rows.length}</dd><dt className="text-xs text-muted">Participações</dt></div><div><dd className="text-xl font-bold text-brand">{data.s.length}</dd><dt className="text-xs text-muted">Submissões</dt></div><div><dd className="text-xl font-bold text-brand">0</dd><dt className="text-xs text-muted">Prémios</dt></div></dl></Card><div className="flex justify-center"><Mascot pose="ideia" className="h-32 w-auto" /></div></aside>
      </div>
    </>
  );
}
