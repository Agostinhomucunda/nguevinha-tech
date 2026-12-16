"use client";
import { Badge, Button, Card, ErrorState, PageHeader, Spinner } from "@/components/ui";
import { EmptyState } from "@/components/EmptyState";
import { useToast } from "@/components/Toast";
import { useAsync } from "@/lib/useAsync";
import { listReports, resolveReport, type Report } from "@/services/admin";

export default function Page() {
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync<Report[]>(listReports, []);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const open = data.filter((r) => r.status === "aberta");
  return (<><PageHeader title="Moderação" subtitle="Denúncias de conteúdos e utilizadores." />
    {open.length === 0 ? <EmptyState title="Sem denúncias abertas" pose="joinha" /> : <div className="space-y-3">{open.map((r) => <Card key={r.id} className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-medium">{r.target}</p><p className="text-sm text-muted">Motivo: {r.reason}</p></div><div className="flex gap-2"><Badge tone="gold">Aberta</Badge><Button size="sm" variant="outline" onClick={async () => { setData(await resolveReport(r.id, "ignorada")); toast("Denúncia arquivada."); }}>Arquivar</Button><Button size="sm" variant="danger" onClick={async () => { setData(await resolveReport(r.id, "conteúdo removido")); toast("Conteúdo removido."); }}>Remover conteúdo</Button></div></Card>)}</div>}</>);
}
