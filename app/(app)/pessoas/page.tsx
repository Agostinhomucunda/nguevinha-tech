"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Award, SlidersHorizontal, Users } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { Badge, Button, Card, Chip, ErrorState, Input, PageHeader, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { interestOptions, winners } from "@/lib/mock";
import { useAsync } from "@/lib/useAsync";
import { listPeople } from "@/services/content";

const STORAGE_KEY = "nguevinha:pessoas:filtros";
type SavedFilters = { q: string; ints: string[]; collab: boolean };
const DEFAULT_FILTERS: SavedFilters = { q: "", ints: [], collab: false };

export default function Page() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(listPeople, []);
  const [filters, setFilters] = useState<SavedFilters>(DEFAULT_FILTERS);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<SavedFilters>;
        setFilters({ q: parsed.q ?? "", ints: Array.isArray(parsed.ints) ? parsed.ints : [], collab: parsed.collab ?? false });
      }
    } catch { /* filtros inválidos não impedem a descoberta */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(filters)); } catch { /* armazenamento opcional */ }
  }, [filters, ready]);

  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const query = filters.q.trim().toLowerCase();
  const list = data.filter((p) => (p.name + p.area + p.skills.join(" ") + p.location).toLowerCase().includes(query) && (!filters.ints.length || filters.ints.some((i) => p.interests.includes(i))) && (!filters.collab || p.openToCollab));
  const publishedNames = new Set(winners.filter((w) => w.consent).map((w) => w.name));
  const competed = data.filter((p) => publishedNames.has(p.name));
  return (
    <>
      <PageHeader title="Descobrir pessoas" subtitle="Encontra talentos por interesses, competências e localização." />
      <Input label="Pesquisar" placeholder="Nome, área, competência, cidade…" value={filters.q} onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))} />
      <div className="my-3 flex items-center gap-2 text-xs text-muted"><SlidersHorizontal className="h-4 w-4" /> Os filtros ficam guardados neste browser.</div>
      <div className="my-3 flex flex-wrap gap-2">{interestOptions.slice(0, 6).map((i) => <Chip key={i} active={filters.ints.includes(i)} onClick={() => setFilters((f) => ({ ...f, ints: f.ints.includes(i) ? f.ints.filter((x) => x !== i) : [...f.ints, i] }))}>{i}</Chip>)}<Chip active={filters.collab} onClick={() => setFilters((f) => ({ ...f, collab: !f.collab }))}>Aberto a colaborar</Chip><button className="px-2 text-xs text-brand underline" onClick={() => setFilters(DEFAULT_FILTERS)}>Limpar</button></div>
      {list.length === 0 ? <EmptyState title="Ninguém encontrado" text="Experimenta menos filtros." /> : <div className="grid grid-cols-3 items-stretch gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">{list.map((p) => (
        <Card key={p.id} className="min-w-0 p-2 sm:p-5"><div className="flex min-w-0 flex-col items-center gap-1 text-center sm:flex-row sm:gap-3 sm:text-left"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white sm:h-12 sm:w-12 sm:text-lg">{p.name[0]}</span><div className="min-w-0"><Link href={`/perfil/${p.id}`} className="block truncate text-[10px] font-semibold text-brand-dark hover:underline sm:text-base">{p.name}</Link><p className="truncate text-[9px] text-muted sm:text-xs">{p.area} · {p.location}</p></div></div><div className="mt-2 flex flex-wrap gap-1 sm:mt-3">{p.skills.map((s) => <Badge key={s} tone="gray">{s}</Badge>)}</div><div className="mt-2 flex flex-col gap-1 sm:mt-3 sm:flex-row sm:gap-2"><Button size="sm" variant="outline" className="px-1 text-[9px] sm:px-3 sm:text-sm" href={`/perfil/${p.id}`}>Perfil</Button><Button size="sm" className="px-1 text-[9px] sm:px-3 sm:text-sm" onClick={() => toast(`Pedido de ligação enviado a ${p.name}.`)}>Ligar</Button></div></Card>))}</div>}
      <section className="mt-8" aria-labelledby="competidores-title">
        <div className="mb-2 flex items-center gap-2"><Users className="h-5 w-5 text-brand" /><h2 id="competidores-title" className="text-lg font-bold text-brand-dark">Pessoas com quem já competiste</h2></div>
        <p className="mb-4 text-sm text-muted">Participantes que aparecem nos resultados de demonstração publicados.</p>
        {competed.length ? <div className="grid grid-cols-3 items-stretch gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">{competed.map((p) => {
          const results = winners.filter((w) => w.name === p.name && w.consent);
          return <Card key={p.id} className="min-w-0 p-2 sm:p-4"><div className="flex items-center gap-2"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand">{p.name[0]}</span><div className="min-w-0"><Link href={`/perfil/${p.id}`} className="block truncate text-xs font-semibold text-brand-dark hover:underline sm:text-sm">{p.name}</Link><p className="truncate text-[10px] text-muted">{p.area}</p></div></div><div className="mt-2 space-y-1">{results.slice(0, 2).map((r) => <p key={r.id} className="flex items-start gap-1 text-[10px] leading-snug text-muted sm:text-xs"><Award className="mt-0.5 h-3 w-3 shrink-0 text-gold-hover" /><span className="line-clamp-2">{r.challenge} · {r.edition}</span></p>)}</div></Card>;
        })}</div> : <Card className="p-4 text-sm text-muted">Ainda não há participantes em comum nos resultados publicados.</Card>}
      </section>
    </>
  );
}
