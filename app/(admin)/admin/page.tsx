"use client";
import Link from "next/link";
import { Activity, AlertTriangle, ArrowRight, ClipboardCheck, Gift, ShieldAlert } from "lucide-react";
import { Card, ErrorState, PageHeader, Spinner } from "@/components/ui";
import { useAsync } from "@/lib/useAsync";
import { listAudit, listReports } from "@/services/admin";
import { listAllChallengesAdmin, listParticipations, listSubmissions } from "@/services/challenges";
import { listSponsors } from "@/services/content";

const dayFormatter = new Intl.DateTimeFormat("pt-AO", { weekday: "short", day: "numeric" });

function ParticipationChart({ participations }: { participations: Awaited<ReturnType<typeof listParticipations>> }) {
  const dated = participations.map((p) => new Date(p.createdAt)).filter((d) => Number.isFinite(d.getTime()));
  // Em dados demo, usar o dia mais recente do próprio conjunto permite visualizar o histórico disponível.
  const end = dated.length ? new Date(Math.max(...dated.map((d) => d.getTime()))) : new Date();
  end.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(end);
    date.setDate(end.getDate() - (6 - i));
    const count = dated.filter((d) => d.getFullYear() === date.getFullYear() && d.getMonth() === date.getMonth() && d.getDate() === date.getDate()).length;
    return { date, count };
  });
  const max = Math.max(1, ...days.map((d) => d.count));
  const bars = days.map((d, i) => {
    const height = d.count ? Math.max(5, (d.count / max) * 82) : 2;
    return <g key={d.date.toISOString()}><rect x={10 + i * 52} y={112 - height} width="28" height={height} rx="4" className={d.count ? "fill-brand" : "fill-line"}><title>{`${dayFormatter.format(d.date)}: ${d.count} participação(ões)`}</title></rect><text x={24 + i * 52} y="132" textAnchor="middle" className="fill-current text-[9px] text-muted">{dayFormatter.format(d.date).replace(".", "")}</text></g>;
  });
  return <Card className="min-w-0">
    <div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold text-brand-dark">Participações por dia</h2><p className="mt-0.5 text-xs text-muted">7 dias mais recentes disponíveis · {participations.length} no total</p></div><Activity className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" /></div>
    {participations.length === 0 ? <p className="mt-5 rounded-lg bg-brand-soft p-3 text-sm text-muted">Ainda não há participações com data disponível para apresentar.</p> : <div className="mt-3 overflow-hidden"><svg viewBox="0 0 360 140" role="img" aria-label="Gráfico de barras de participações por dia nos sete dias mais recentes disponíveis" className="h-36 w-full text-muted"><line x1="8" y1="112" x2="352" y2="112" className="stroke-line" strokeWidth="1" />{bars}</svg></div>}
    <p className="mt-1 text-[11px] text-muted">{participations.length > 0 ? "Série baseada nas datas de participação disponíveis; em modo demonstração, os dados são de exemplo." : "Os dados de demonstração também podem não conter participações."}</p>
  </Card>;
}

export default function Page() {
  const { data, loading, error, reload } = useAsync(async () => ({
    c: await listAllChallengesAdmin(), r: await listReports(), s: await listSponsors(), a: listAudit(),
    p: await listParticipations(), sub: await listSubmissions(),
  }), []);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const stats = [["Desafios", data.c.length], ["Abertos", data.c.filter((c) => c.status === "aberto").length], ["Em avaliação", data.c.filter((c) => c.status === "em_avaliacao").length], ["Denúncias abertas", data.r.filter((r) => r.status === "aberta").length], ["Patrocinadores", data.s.length]] as const;
  const reports = data.r.filter((r) => r.status === "aberta");
  const submissions = data.sub.filter((s) => s.status === "enviada");
  const prizes = data.c.filter((c) => c.prizeStatus === "por_confirmar");
  const totalPending = reports.length + submissions.length + prizes.length;
  return (<><PageHeader title="Painel do back-office" />
    <div className="grid grid-cols-3 gap-2 sm:gap-4 lg:grid-cols-5">{stats.map(([l, n]) => <Card key={l} className="min-w-0 p-2 sm:p-5"><p className="text-lg font-extrabold text-brand sm:text-3xl">{n}</p><p className="text-[9px] leading-tight text-muted sm:text-xs">{l}</p></Card>)}</div>
    <div className="mt-4 grid min-w-0 gap-4 lg:grid-cols-2"><ParticipationChart participations={data.p} />
      <Card className="min-w-0"><div className="flex items-center justify-between gap-2"><div><h2 className="font-semibold text-brand-dark">Fila de tarefas pendentes</h2><p className="text-xs text-muted">{totalPending} por tratar</p></div><ClipboardCheck className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" /></div>
        {totalPending === 0 ? <p className="mt-4 rounded-lg bg-brand-soft p-3 text-sm text-muted">Não há tarefas pendentes nos dados disponíveis.</p> : <ul className="mt-3 divide-y divide-line">
          {reports.slice(0, 4).map((r) => <li key={`report-${r.id}`}><Link href="/admin/moderacao" className="flex min-w-0 items-center gap-3 py-2.5 hover:text-brand"><ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">Denúncia: {r.target}</span><span className="block truncate text-xs text-muted">{r.reason}</span></span><ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link></li>)}
          {submissions.slice(0, 4).map((s) => <li key={`submission-${s.id}`}><Link href="/admin/participantes" className="flex min-w-0 items-center gap-3 py-2.5 hover:text-brand"><AlertTriangle className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">Avaliar: {s.title}</span><span className="block truncate text-xs text-muted">Submissão enviada · {s.challengeId}</span></span><ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link></li>)}
          {prizes.slice(0, 4).map((c) => <li key={`prize-${c.id}`}><Link href="/admin/levantamentos" className="flex min-w-0 items-center gap-3 py-2.5 hover:text-brand"><Gift className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">Confirmar prémio: {c.title}</span><span className="block truncate text-xs text-muted">Estado por confirmar</span></span><ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link></li>)}
        </ul>}
        <p className="mt-2 text-[11px] text-muted">Pendências calculadas a partir dos estados disponíveis; submissões e prémios podem ser dados de demonstração.</p>
      </Card>
    </div>
    <Card className="mt-4"><h2 className="font-semibold">Registo de auditoria (demonstração)</h2>{data.a.length === 0 ? <p className="mt-2 text-sm text-muted">Sem ações registadas.</p> : <ul className="mt-2 divide-y divide-line text-sm">{data.a.slice(0, 10).map((x, i) => <li key={i} className="py-1.5"><strong>{x.action}</strong> — {x.detail} <span className="text-xs text-muted">({new Date(x.at).toLocaleString("pt-AO")})</span></li>)}</ul>}</Card></>);
}
