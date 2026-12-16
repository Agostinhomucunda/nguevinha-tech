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
      {list.length === 0 ? <EmptyState title="Ninguém encontrado" text="Experimenta menos filtros." /> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => (
        <Card key={p.id}><div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-lg font-bold text-white">{p.name[0]}</span><div><Link href={`/perfil/${p.id}`} className="font-semibold text-brand-dark hover:underline">{p.name}</Link><p className="text-xs text-muted">{p.area} · {p.location}</p></div></div><div className="mt-3 flex flex-wrap gap-1">{p.skills.map((s) => <Badge key={s} tone="gray">{s}</Badge>)}</div><div className="mt-3 flex gap-2"><Button size="sm" variant="outline" href={`/perfil/${p.id}`}>Ver perfil</Button><Button size="sm" onClick={() => toast(`Pedido de ligação enviado a ${p.name}.`)}>Ligar</Button></div></Card>))}</div>}
    </>
  );
}
