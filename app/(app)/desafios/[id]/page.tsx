"use client";
import { useEffect, useState } from "react";
import { Bookmark, Clock, FileText, Trophy } from "lucide-react";
import { Mascot } from "@/components/Mascot";
import { CoverBand } from "@/components/ChallengeCard";
import { Badge, Button, Card, DemoTag, Tabs } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/lib/auth";
import { demoGet, demoSet } from "@/lib/demoDb";
import { formatDate, statusLabels, timeLeftLabel } from "@/lib/domain";
import { ChallengeGate, Crumbs } from "@/features/challenges/ChallengeGate";
import { getParticipation } from "@/services/challenges";
import type { Challenge, PrizeStatus } from "@/types";

const prizeLabel: Record<PrizeStatus, [string, "gray" | "gold" | "ok" | "brand"]> = { por_confirmar: ["Financiamento por confirmar", "gray"], financiado: ["Prémio financiado", "ok"], em_entrega: ["Em entrega", "gold"], entregue: ["Entregue (confirmado)", "ok"] };
const tabs = [{ id: "desc", label: "Descrição" }, { id: "regras", label: "Regras" }, { id: "criterios", label: "Critérios" }, { id: "premios", label: "Prémios" }, { id: "faq", label: "FAQ" }, { id: "atualizacoes", label: "Atualizações" }];

function Detail({ c }: { c: Challenge }) {
  const { user } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState("desc");
  const [joined, setJoined] = useState(false);
  const [saved, setSaved] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  useEffect(() => { setSaved(demoGet<string[]>("saved", []).includes(c.id)); if (user) getParticipation(user.id, c.id).then((p) => setJoined(!!p)).catch(() => {}); }, [c.id, user]);
  const toggleSave = () => { const l = demoGet<string[]>("saved", []); const n = l.includes(c.id) ? l.filter((x) => x !== c.id) : [...l, c.id]; demoSet("saved", n); setSaved(n.includes(c.id)); toast(n.includes(c.id) ? "Desafio guardado." : "Removido dos guardados.", "info"); };
  const open = c.status === "aberto";
  const results = c.status === "resultados_publicados" || c.status === "concluido";
  const [pl, pt] = prizeLabel[c.prizeStatus];

  return (
    <>
      <Crumbs items={[["Desafios", "/desafios"], [c.category], [c.title]]} />
      <div className="overflow-hidden rounded-card border border-line bg-white shadow-card">
        <CoverBand style={c.cover} label={c.category} className="h-24" />
        <div className="p-6"><div className="mb-2 flex flex-wrap gap-2"><Badge tone={open ? "ok" : "gray"}>{statusLabels[c.status]}</Badge><Badge>{c.level}</Badge><Badge tone="gray">{c.mode === "ambos" ? "Individual ou equipa" : c.mode === "equipa" ? "Equipa" : "Individual"}</Badge><DemoTag /></div>
          <h1 className="text-2xl font-extrabold text-brand-dark sm:text-3xl">{c.title}</h1><p className="mt-1 text-sm text-muted">Organizado por NguevinhaTech · Patrocinador: {c.sponsor} · {c.participants} participantes</p></div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <Tabs tabs={tabs} value={tab} onChange={setTab} />
          {tab === "desc" && <Card><h2 className="font-semibold text-brand-dark">O problema a resolver</h2><p className="mt-2 text-sm leading-relaxed">{c.description}</p><h3 className="mt-5 font-semibold text-brand-dark">Entregáveis esperados</h3><ul className="mt-2 space-y-2 text-sm">{c.deliverables.map((d) => <li key={d} className="flex gap-2"><FileText className="mt-0.5 h-4 w-4 shrink-0 text-brand" />{d}</li>)}</ul></Card>}
          {tab === "regras" && <Card><ul className="list-disc space-y-2 pl-5 text-sm">{c.rules.map((r) => <li key={r}>{r}</li>)}</ul></Card>}
          {tab === "criterios" && <Card><table className="w-full text-sm"><thead><tr className="text-left text-muted"><th className="pb-2">Critério</th><th className="pb-2 text-right">Peso</th></tr></thead><tbody>{c.criteria.map((k) => <tr key={k.name} className="border-t border-line"><td className="py-2">{k.name}</td><td className="py-2 text-right font-semibold">{k.weight}%</td></tr>)}</tbody></table></Card>}
          {tab === "premios" && <Card><div className="space-y-2 text-sm">{(["first", "second", "third"] as const).map((k, i) => <div key={k} className="flex items-center justify-between rounded-lg bg-brand-soft p-3"><span className="flex items-center gap-2"><Trophy className="h-4 w-4 text-gold-hover" />{i + 1}.º lugar</span><strong>{c.prizes[k]}</strong></div>)}</div><div className="mt-3"><Badge tone={pt}>{pl}</Badge></div><p className="mt-2 text-xs text-muted">Valores de exemplo. Os prémios são financiados previamente pelo patrocinador; a plataforma não processa pagamentos nesta fase.</p></Card>}
          {tab === "faq" && <div className="space-y-2">{c.faq.map((f, i) => <Card key={f.q} className="p-0"><button className="flex w-full justify-between p-4 text-left text-sm font-medium" aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? null : i)}>{f.q}<span>{openFaq === i ? "−" : "+"}</span></button>{openFaq === i && <p className="px-4 pb-4 text-sm text-muted">{f.a}</p>}</Card>)}</div>}
          {tab === "atualizacoes" && <Card><p className="text-sm text-muted">Sem atualizações por agora. Quando a organização publicar novidades, aparecem aqui.</p></Card>}
        </div>
        <aside className="space-y-4">
          <Card>
            <div className="space-y-2 text-sm">{(["first", "second", "third"] as const).map((k, i) => <div key={k} className="flex justify-between"><span>{i + 1}.º lugar</span><strong>{c.prizes[k]}</strong></div>)}</div>
            <div className="mt-4 flex items-center gap-2 text-sm"><Clock className="h-4 w-4 text-brand" />{open ? <>Termina em <strong>{timeLeftLabel(c.deadline)}</strong></> : <>Prazo: {formatDate(c.deadline)}</>}</div>
            <div className="mt-4 space-y-2">
              {joined ? <Button href={`/desafios/${c.id}/trabalho`} variant="gold" className="w-full">Ir para a área de trabalho</Button>
                : <Button href={user ? `/desafios/${c.id}/participar` : `/entrar?next=/desafios/${c.id}/participar`} variant="gold" className="w-full" disabled={!open}>{open ? "Participar no desafio" : "Inscrições encerradas"}</Button>}
              {results && <Button href={`/desafios/${c.id}/resultados`} className="w-full">Ver resultados</Button>}
              <Button variant="outline" className="w-full" onClick={toggleSave}><Bookmark className={`h-4 w-4 ${saved ? "fill-brand" : ""}`} />{saved ? "Guardado" : "Guardar"}</Button>
              <p className="text-center text-xs text-muted">Participação gratuita.</p>
            </div>
          </Card>
          <Card><p className="text-xs text-muted">Patrocinador / organizador</p><p className="font-semibold">{c.sponsor}</p></Card>
          <Card className="flex items-center gap-3 bg-brand-soft"><Mascot pose="ideia" className="h-24 w-auto" /><p className="text-sm">Dúvidas? Vê as regras e a FAQ antes de participar.</p></Card>
        </aside>
      </div>
    </>
  );
}
export default function Page() { return <ChallengeGate>{(c) => <Detail c={c} />}</ChallengeGate>; }
