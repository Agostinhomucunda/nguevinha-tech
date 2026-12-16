"use client";
import { useState } from "react";
import { Mascot } from "@/components/Mascot";
import { EmptyState } from "@/components/EmptyState";
import { Badge, Button, Card, DemoTag } from "@/components/ui";
import { ChallengeGate, Crumbs } from "@/features/challenges/ChallengeGate";
import { juryNotes, winners } from "@/lib/mock";
import type { Challenge, PrizeStatus } from "@/types";

const prizeTxt: Record<PrizeStatus, string> = { por_confirmar: "Por confirmar", financiado: "Financiado", em_entrega: "Em entrega", entregue: "Entregue" };

function Results({ c }: { c: Challenge }) {
  const [sel, setSel] = useState<string | null>(null);
  if (c.status !== "resultados_publicados" && c.status !== "concluido") return <EmptyState pose="pensando" title="Resultados ainda não publicados" text="Os resultados só ficam visíveis depois de validados e publicados pela organização." action={<Button href={`/desafios/${c.id}`} variant="outline">Voltar ao desafio</Button>} />;
  const podium = winners.filter((w) => w.challenge === c.title && w.edition === "2026" && w.place > 0).sort((a, b) => a.place - b.place).slice(0, 3);
  if (!podium.length) return <EmptyState pose="pensando" title="Sem resultados para este desafio" text="Ainda não existem vencedores publicados para este desafio." action={<Button href={`/desafios/${c.id}`} variant="outline">Voltar ao desafio</Button>} />;
  const keys = ["first", "second", "third"] as const;
  return (
    <>
      <Crumbs items={[["Desafios", "/desafios"], [c.title, `/desafios/${c.id}`], ["Resultados"]]} />
      <div className="mb-6 flex items-center justify-between overflow-hidden rounded-card bg-brand-dark p-6 text-white"><div><Badge tone="gold">Resultados oficiais · Edição 2026</Badge> <DemoTag /><h1 className="mt-2 text-2xl font-extrabold">{c.title}</h1><p className="text-sm text-white/70">{c.participants} participantes</p></div><Mascot pose="trofeu" className="hidden h-36 w-auto sm:block" /></div>
      <div className="grid gap-4 sm:grid-cols-3">
        {podium.map((w, i) => (
          <Card key={w.id} className={i === 0 ? "border-gold sm:order-2" : i === 1 ? "sm:order-1" : "sm:order-3"}>
            <p className="text-sm text-muted">{w.place}.º lugar</p>
            <p className="text-lg font-bold text-brand-dark">{w.consent ? w.name : "Participante (nome não publicado)"}</p>
            <p className="text-sm font-semibold text-brand">{c.prizes[keys[w.place - 1]]}</p>
            <Button variant="ghost" size="sm" className="mt-2" onClick={() => setSel(sel === w.id ? null : w.id)}>{sel === w.id ? "Ocultar" : "Ver justificação"}</Button>
            {sel === w.id && <ul className="mt-2 space-y-1 text-xs text-muted">{juryNotes.map((n) => <li key={n.juror}><strong>{n.juror}:</strong> {n.note}</li>)}</ul>}
          </Card>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card><h2 className="font-semibold">Critérios de avaliação</h2><ul className="mt-2 space-y-1 text-sm">{c.criteria.map((k) => <li key={k.name} className="flex justify-between"><span>{k.name}</span><strong>{k.weight}%</strong></li>)}</ul></Card>
        <Card><h2 className="font-semibold">Entrega de prémios</h2><table className="mt-2 w-full text-sm"><tbody>{keys.map((k, i) => <tr key={k} className="border-t border-line first:border-0"><td className="py-1.5">{i + 1}.º lugar</td><td>{c.prizes[k]}</td><td className="text-right"><Badge tone={c.prizeStatus === "entregue" ? "ok" : "gold"}>{prizeTxt[c.prizeStatus]}</Badge></td></tr>)}</tbody></table><p className="mt-2 text-xs text-muted">“Entregue” só aparece quando confirmado pelo administrador.</p></Card>
      </div>
    </>
  );
}
export default function Page() { return <ChallengeGate>{(c) => <Results c={c} />}</ChallengeGate>; }
