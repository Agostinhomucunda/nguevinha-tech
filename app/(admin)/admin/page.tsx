"use client";
import { Card, ErrorState, PageHeader, Spinner } from "@/components/ui";
import { useAsync } from "@/lib/useAsync";
import { listAudit, listReports } from "@/services/admin";
import { listAllChallengesAdmin } from "@/services/challenges";
import { listSponsors } from "@/services/content";

export default function Page() {
  const { data, loading, error, reload } = useAsync(async () => ({ c: await listAllChallengesAdmin(), r: await listReports(), s: await listSponsors(), a: listAudit() }), []);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const stats = [["Desafios", data.c.length], ["Abertos", data.c.filter((c) => c.status === "aberto").length], ["Em avaliação", data.c.filter((c) => c.status === "em_avaliacao").length], ["Denúncias abertas", data.r.filter((r) => r.status === "aberta").length], ["Patrocinadores", data.s.length]] as const;
  return (<><PageHeader title="Painel do back-office" />
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">{stats.map(([l, n]) => <Card key={l}><p className="text-3xl font-extrabold text-brand">{n}</p><p className="text-xs text-muted">{l}</p></Card>)}</div>
    <Card className="mt-6"><h2 className="font-semibold">Registo de auditoria (demonstração)</h2>{data.a.length === 0 ? <p className="mt-2 text-sm text-muted">Sem ações registadas.</p> : <ul className="mt-2 divide-y divide-line text-sm">{data.a.slice(0, 10).map((x, i) => <li key={i} className="py-1.5"><strong>{x.action}</strong> — {x.detail} <span className="text-xs text-muted">({new Date(x.at).toLocaleString("pt-AO")})</span></li>)}</ul>}</Card></>);
}
