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
    <div className="grid grid-cols-3 items-stretch gap-2 sm:grid-cols-2 sm:gap-4">{data.map((o) => <Card key={o.id} className="min-w-0 p-2 sm:p-5"><div className="flex flex-wrap gap-1 [&>span]:px-1 [&>span]:text-[8px] sm:gap-2 sm:[&>span]:px-2 sm:[&>span]:text-xs"><Badge>{o.type}</Badge>{o.verified ? <Badge tone="ok">Verificada</Badge> : <Badge tone="gold">Em verificação</Badge>}</div><h2 className="mt-2 text-[10px] font-semibold leading-tight text-brand-dark sm:text-base">{o.title}</h2><p className="text-[9px] text-muted sm:text-xs">{o.org} · {o.location}</p><p className="mt-1 text-[9px] leading-3 sm:text-sm sm:leading-5">{o.description}</p><Button size="sm" className="mt-2 px-1 text-[9px] sm:mt-3 sm:px-3 sm:text-sm" disabled={!o.verified} onClick={() => toast("Interesse registado.")}>Tenho interesse</Button></Card>)}</div></>);
}
