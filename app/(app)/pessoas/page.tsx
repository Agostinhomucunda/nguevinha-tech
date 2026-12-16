"use client";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/EmptyState";
import { Badge, Button, Card, Chip, ErrorState, Input, PageHeader, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { interestOptions } from "@/lib/mock";
import { useAsync } from "@/lib/useAsync";
import { listPeople } from "@/services/content";

export default function Page() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(listPeople, []);
  const [q, setQ] = useState("");
  const [ints, setInts] = useState<string[]>([]);
  const [collab, setCollab] = useState(false);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const list = data.filter((p) => (p.name + p.area + p.skills.join(" ") + p.location).toLowerCase().includes(q.toLowerCase()) && (!ints.length || ints.some((i) => p.interests.includes(i))) && (!collab || p.openToCollab));
  return (
    <>
      <PageHeader title="Descobrir pessoas" subtitle="Encontra talentos por interesses, competências e localização." />
      <Input label="Pesquisar" placeholder="Nome, área, competência, cidade…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="my-4 flex flex-wrap gap-2">{interestOptions.slice(0, 6).map((i) => <Chip key={i} active={ints.includes(i)} onClick={() => setInts((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))}>{i}</Chip>)}<Chip active={collab} onClick={() => setCollab(!collab)}>Aberto a colaborar</Chip></div>
      {list.length === 0 ? <EmptyState title="Ninguém encontrado" text="Experimenta menos filtros." /> : <div className="grid grid-cols-3 items-stretch gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">{list.map((p) => (
        <Card key={p.id} className="min-w-0 p-2 sm:p-5"><div className="flex min-w-0 flex-col items-center gap-1 text-center sm:flex-row sm:gap-3 sm:text-left"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white sm:h-12 sm:w-12 sm:text-lg">{p.name[0]}</span><div className="min-w-0"><Link href={`/perfil/${p.id}`} className="block truncate text-[10px] font-semibold text-brand-dark hover:underline sm:text-base">{p.name}</Link><p className="truncate text-[9px] text-muted sm:text-xs">{p.area} · {p.location}</p></div></div><div className="mt-2 flex flex-wrap gap-1 sm:mt-3">{p.skills.map((s) => <Badge key={s} tone="gray">{s}</Badge>)}</div><div className="mt-2 flex flex-col gap-1 sm:mt-3 sm:flex-row sm:gap-2"><Button size="sm" variant="outline" className="px-1 text-[9px] sm:px-3 sm:text-sm" href={`/perfil/${p.id}`}>Perfil</Button><Button size="sm" className="px-1 text-[9px] sm:px-3 sm:text-sm" onClick={() => toast(`Pedido de ligação enviado a ${p.name}.`)}>Ligar</Button></div></Card>))}</div>}
    </>
  );
}
