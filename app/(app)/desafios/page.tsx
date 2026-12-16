"use client";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LayoutGrid, List, Search } from "lucide-react";
import { ChallengeCard } from "@/components/ChallengeCard";
import { EmptyState } from "@/components/EmptyState";
import { Badge, Button, Card, Chip, ErrorState, PageHeader, Select, Skeleton, Tabs } from "@/components/ui";
import { categories } from "@/lib/mock";
import { statusLabels, timeLeftLabel } from "@/lib/domain";
import { useAsync } from "@/lib/useAsync";
import { listChallenges } from "@/services/challenges";
import Link from "next/link";

const tabs = [{ id: "todos", label: "Todos" }, { id: "aberto", label: "A decorrer" }, { id: "em_avaliacao", label: "Em avaliação" }, { id: "resultados_publicados", label: "Com resultados" }];

function Explorer() {
  const sp = useSearchParams();
  const { data, loading, error, reload } = useAsync(listChallenges, []);
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("todos");
  const [cats, setCats] = useState<string[]>(sp.get("categoria") ? [sp.get("categoria") as string] : []);
  const [level, setLevel] = useState("Todos");
  const [mode, setMode] = useState("Todos");
  const [sort, setSort] = useState("Prazo mais próximo");
  const [view, setView] = useState<"grid" | "list">("grid");

  const list = useMemo(() => {
    let r = data ?? [];
    if (q) r = r.filter((c) => (c.title + c.summary + c.category).toLowerCase().includes(q.toLowerCase()));
    if (tab !== "todos") r = r.filter((c) => c.status === tab);
    if (cats.length) r = r.filter((c) => cats.includes(c.category));
    if (level !== "Todos") r = r.filter((c) => c.level === level);
    if (mode !== "Todos") r = r.filter((c) => c.mode === mode.toLowerCase() || c.mode === "ambos");
    r = [...r].sort((a, b) => sort === "Mais participantes" ? b.participants - a.participants : sort === "Maior prémio" ? parseInt(b.prizes.first.replace(/\D/g, "")) - parseInt(a.prizes.first.replace(/\D/g, "")) : new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
    return r;
  }, [data, q, tab, cats, level, mode, sort]);
  const reset = () => { setQ(""); setTab("todos"); setCats([]); setLevel("Todos"); setMode("Todos"); };

  return (
    <>
      <PageHeader title="Explorar desafios" subtitle="Participação gratuita. Escolhe o teu próximo desafio." actions={<div className="flex gap-1"><Button variant={view === "grid" ? "primary" : "outline"} size="sm" onClick={() => setView("grid")} aria-label="Vista em grelha"><LayoutGrid className="h-4 w-4" /></Button><Button variant={view === "list" ? "primary" : "outline"} size="sm" onClick={() => setView("list")} aria-label="Vista em lista"><List className="h-4 w-4" /></Button></div>} />
      <div className="relative mb-4"><Search className="absolute left-3 top-3 h-4 w-4 text-muted" aria-hidden /><input aria-label="Pesquisar desafios" placeholder="Pesquisar desafios…" value={q} onChange={(e) => setQ(e.target.value)} className="w-full rounded-btn border border-line bg-white py-2.5 pl-9 pr-3 text-sm" /></div>
      <Tabs tabs={tabs} value={tab} onChange={setTab} />
      <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
        <Card className="h-fit space-y-4">
          <div><p className="mb-2 text-sm font-semibold">Categoria</p><div className="flex flex-wrap gap-2">{categories.map((c) => <Chip key={c} active={cats.includes(c)} onClick={() => setCats((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]))}>{c}</Chip>)}</div></div>
          <Select label="Nível" options={["Todos", "Iniciante", "Intermédio", "Avançado"]} value={level} onChange={(e) => setLevel(e.target.value)} />
          <Select label="Participação" options={["Todos", "Individual", "Equipa"]} value={mode} onChange={(e) => setMode(e.target.value)} />
          <Select label="Ordenar por" options={["Prazo mais próximo", "Mais participantes", "Maior prémio"]} value={sort} onChange={(e) => setSort(e.target.value)} />
          <Button variant="ghost" size="sm" onClick={reset}>Limpar filtros</Button>
        </Card>
        <div>
          {loading && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-56" />)}</div>}
          {error && <ErrorState message={error} onRetry={reload} />}
          {!loading && !error && list.length === 0 && <EmptyState title="Sem resultados" text="Nenhum desafio corresponde aos filtros escolhidos." action={<Button variant="outline" onClick={reset}>Limpar filtros</Button>} />}
          {!loading && !error && list.length > 0 && (view === "grid"
            ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map((c) => <ChallengeCard key={c.id} c={c} />)}</div>
            : <div className="space-y-3">{list.map((c) => <Link key={c.id} href={`/desafios/${c.id}`}><Card className="flex flex-wrap items-center justify-between gap-2 hover:border-brand"><div><h3 className="font-semibold text-brand-dark">{c.title}</h3><p className="text-xs text-muted">{c.category} · {c.level} · {c.participants} participantes</p></div><div className="text-right text-xs"><Badge tone={c.status === "aberto" ? "ok" : "gray"}>{statusLabels[c.status]}</Badge><p className="mt-1 text-muted">{c.status === "aberto" ? timeLeftLabel(c.deadline) : ""}</p></div></Card></Link>)}</div>)}
        </div>
      </div>
    </>
  );
}
export default function Page() { return <Suspense fallback={null}><Explorer /></Suspense>; }
