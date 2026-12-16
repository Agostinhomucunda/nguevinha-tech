"use client";
import { Badge, Button, Card, ErrorState, PageHeader, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useAsync } from "@/lib/useAsync";
import { listOpportunities } from "@/services/content";

export default function Page() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(listOpportunities, []);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  return (<><PageHeader title="Oportunidades" subtitle="Estágios, colaborações e formações. Só mostramos entidades verificadas como tal." />
    <div className="grid gap-4 sm:grid-cols-2">{data.map((o) => <Card key={o.id}><div className="flex gap-2"><Badge>{o.type}</Badge>{o.verified ? <Badge tone="ok">Verificada</Badge> : <Badge tone="gold">Em verificação</Badge>}</div><h2 className="mt-2 font-semibold text-brand-dark">{o.title}</h2><p className="text-xs text-muted">{o.org} · {o.location}</p><p className="mt-1 text-sm">{o.description}</p><Button size="sm" className="mt-3" disabled={!o.verified} onClick={() => toast("Interesse registado.")}>Tenho interesse</Button></Card>)}</div></>);
}
