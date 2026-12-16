"use client";
import { useState } from "react";
import { Share2 } from "lucide-react";
import { Mascot } from "@/components/Mascot";
import { EmptyState } from "@/components/EmptyState";
import { Badge, Button, Card, DemoTag } from "@/components/ui";
import { ChallengeGate, Crumbs } from "@/features/challenges/ChallengeGate";
import { juryNotes, winners } from "@/lib/mock";
import type { Challenge, PrizeStatus } from "@/types";

const prizeTxt: Record<PrizeStatus, string> = { por_confirmar: "Por confirmar", financiado: "Financiado", em_entrega: "Em entrega", entregue: "Entregue" };

function Results({ c }: { c: Challenge }) {
  const [sel, setSel] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  async function share() { try { if (navigator.share) await navigator.share({ title: `Resultados: ${c.title}`, url: window.location.href }); else { await navigator.clipboard.writeText(window.location.href); setCopied(true); window.setTimeout(() => setCopied(false), 2500); } } catch { /* partilha cancelada pelo utilizador */ } }
  if (c.status !== "resultados_publicados" && c.status !== "concluido") return <EmptyState pose="pensando" title="Resultados ainda não publicados" text="Os resultados só ficam visíveis depois de validados e publicados pela organização." action={<Button href={`/desafios/${c.id}`} variant="outline">Voltar ao desafio</Button>} />;
  const podium = winners.filter((w) => w.challenge === c.title && w.edition === "2026" && w.place > 0).sort((a, b) => a.place - b.place).slice(0, 3);
  if (!podium.length) return <EmptyState pose="pensando" title="Sem resultados para este desafio" text="Ainda não existem vencedores publicados para este desafio." action={<Button href={`/desafios/${c.id}`} variant="outline">Voltar ao desafio</Button>} />;
  const keys = ["first", "second", "third"] as const;
  return (
    <>
      <Crumbs items={[["Desafios", "/desafios"], [c.title, `/desafios/${c.id}`], ["Resultados"]]} />
      <div className="mb-6 flex items-center justify-between gap-3 overflow-hidden rounded-card bg-brand-dark p-4 text-white sm:p-6"><div className="min-w-0"><Badge tone="gold">Resultados oficiais · Edição 2026</Badge> <DemoTag /><h1 className="mt-2 text-xl font-extrabold sm:text-2xl">{c.title}</h1><p className="text-sm text-white/70">{c.participants} participantes</p></div><Mascot pose="trofeu" className="h-16 w-auto shrink-0 sm:h-36" /></div>
      <div className="mb-4 flex justify-end"><Button variant="outline" size="sm" onClick={share}><Share2 className="h-4 w-4" />{copied ? "Ligação copiada" : "Partilhar a minha conquista"}</Button></div>
      <div className="grid gap-4 sm:grid-cols-3">
        {podium.map((w, i) => (
          <Card key={w.id} className={`transition-transform motion-safe:animate-[bounce_.8s_ease-in-out_1] ${i === 0 ? "border-gold sm:order-2 sm:scale-[1.03]" : i === 1 ? "sm:order-1" : "sm:order-3"}`}>
            <p className="text-sm text-muted">{w.place}.º lugar</p>
            <p className="text-lg font-bold text-brand-dark">{w.consent ? w.name : "Participante (nome não publicado)"}</p>
            <p className="text-sm font-semibold text-brand">{c.prizes[keys[w.place - 1]]}</p>
            <Button variant="ghost" size="sm" className="mt-2" onClick={() => setSel(sel === w.id ? null : w.id)}>{sel === w.id ? "Ocultar" : "Ver justificação"}</Button>
            {sel === w.id && <ul className="mt-2 space-y-1 text-xs text-muted">{c.criteria.map((criterion, i) => <li key={criterion.name} className="rounded-lg bg-brand-soft p-2"><strong>{criterion.name} · {criterion.weight}%</strong><br />{juryNotes[i % juryNotes.length].note}</li>)}</ul>}
          </Card>
        ))}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{sel ? `Justificação do júri aberta para ${podium.find(w=>w.id===sel)?.place}.º lugar` : ""}</p>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card><h2 className="font-semibold">Critérios de avaliação</h2><ul className="mt-2 space-y-1 text-sm">{c.criteria.map((k) => <li key={k.name} className="flex justify-between"><span>{k.name}</span><strong>{k.weight}%</strong></li>)}</ul></Card>
        <Card><h2 className="font-semibold">Entrega de prémios</h2><table className="mt-2 w-full text-sm"><tbody>{keys.map((k, i) => <tr key={k} className="border-t border-line first:border-0"><td className="py-1.5">{i + 1}.º lugar</td><td>{c.prizes[k]}</td><td className="text-right"><Badge tone={c.prizeStatus === "entregue" ? "ok" : "gold"}>{prizeTxt[c.prizeStatus]}</Badge></td></tr>)}</tbody></table><p className="mt-2 text-xs text-muted">“Entregue” só aparece quando confirmado pelo administrador.</p></Card>
      </div>
    </>
  );
}
export default function Page() { return <ChallengeGate>{(c) => <Results c={c} />}</ChallengeGate>; }
