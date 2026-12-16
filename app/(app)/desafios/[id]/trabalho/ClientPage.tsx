"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { Mascot } from "@/components/Mascot";
import { EmptyState } from "@/components/EmptyState";
import { Button, Card, ProgressBar, Textarea } from "@/components/ui";
import { ChallengeGate, Crumbs } from "@/features/challenges/ChallengeGate";
import { demoGet, demoSet } from "@/lib/demoDb";
import { formatDate, timeLeftLabel } from "@/lib/domain";
import { useAuth } from "@/lib/auth";
import { getParticipation, toggleChecklist } from "@/services/challenges";
import type { Challenge, Participation } from "@/types";

function Workspace({ c }: { c: Challenge }) {
  const { user } = useAuth();
  const [part, setPart] = useState<Participation | null | undefined>(undefined);
  const [notes, setNotes] = useState("");
  const nk = `notes:${user?.id ?? "demo"}:${c.id}`;
  useEffect(() => { if (user) getParticipation(user.id, c.id).then(setPart).catch(() => setPart(null)); setNotes(demoGet<string>(nk, "")); }, [user, c.id, nk]);
  if (part === undefined) return null;
  if (!part) return <EmptyState title="Ainda não estás inscrito" text="Participa no desafio para abrir a tua área de trabalho." action={<Button href={`/desafios/${c.id}/participar`} variant="gold">Participar</Button>} />;
  const done = c.deliverables.filter((d) => part.checklist[d]).length;
  const pct = Math.round((done / Math.max(1, c.deliverables.length)) * 100);
  return (
    <>
      <Crumbs items={[["Desafios", "/desafios"], [c.title, `/desafios/${c.id}`], ["Área de trabalho"]]} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h1 className="text-2xl font-bold text-brand-dark">Área de trabalho</h1><span className="rounded-full bg-gold px-3 py-1 text-sm font-semibold text-brand-deep">Prazo: {timeLeftLabel(c.deadline)}</span></div>
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <Card><h2 className="mb-3 font-semibold">Checklist de entrega</h2>
            <ul className="space-y-2">{c.deliverables.map((d) => { const ok = !!part.checklist[d]; return <li key={d}><button onClick={async () => { if (user) setPart(await toggleChecklist(user.id, c.id, d)); }} aria-pressed={ok} className="flex w-full items-start gap-2 rounded-lg p-2 text-left text-sm hover:bg-brand-soft">{ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 text-ok" /> : <Circle className="mt-0.5 h-5 w-5 text-muted" />}<span className={ok ? "line-through opacity-60" : ""}>{d}</span></button></li>; })}</ul>
            <div className="mt-3"><ProgressBar value={pct} label="Progresso da entrega" /><p className="mt-1 text-xs text-muted">{done} de {c.deliverables.length} concluídos</p></div></Card>
          <Card><Textarea label="Rascunho / notas da solução (guardado neste dispositivo)" value={notes} onChange={(e) => { setNotes(e.target.value); demoSet(nk, e.target.value); }} rows={8} /></Card>
        </div>
        <aside className="space-y-4">
          <Card><h2 className="font-semibold">Resumo</h2><p className="mt-1 text-sm">{part.mode === "equipa" ? `Equipa: ${part.teamName}` : "Participação individual"}</p><p className="text-xs text-muted">Prazo final: {formatDate(c.deadline)}</p><Button href={`/desafios/${c.id}/submeter`} variant="gold" className="mt-4 w-full">Submeter trabalho</Button>{part.mode === "equipa" && <Button href={`/desafios/${c.id}/equipa`} variant="outline" className="mt-2 w-full">Gerir equipa</Button>}</Card>
          <Card className="flex items-center gap-3 bg-brand-soft"><Mascot pose="laptop" className="h-24 w-auto" /><p className="text-sm">Vai marcando o que já tens pronto.</p></Card>
        </aside>
      </div>
    </>
  );
}
export default function Page() { return <ChallengeGate>{(c) => <Workspace c={c} />}</ChallengeGate>; }
