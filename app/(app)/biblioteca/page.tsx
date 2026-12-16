"use client";
import { useState } from "react";
import { EmptyState } from "@/components/EmptyState";
import { Badge, Card, ErrorState, PageHeader, Spinner, Tabs } from "@/components/ui";
import { useAsync } from "@/lib/useAsync";
import { listLibrary } from "@/services/content";

const tabs = [{ id: "todos", label: "Tudo" }, { id: "fotografia", label: "Fotografias" }, { id: "trabalho", label: "Trabalhos" }, { id: "edicao", label: "Edições" }, { id: "educativo", label: "Educativo" }];
export default function Page() {
  const { data, loading, error, reload } = useAsync(() => listLibrary(true), []);
  const [t, setT] = useState("todos");
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const list = data.filter((i) => t === "todos" || i.kind === t);
  return (<><PageHeader title="Biblioteca" subtitle="Só conteúdos autorizados e moderados." /><Tabs tabs={tabs} value={t} onChange={setT} />
    {list.length === 0 ? <EmptyState title="Sem conteúdos" pose="tablet" /> : <div className="grid grid-cols-3 items-stretch gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">{list.map((i) => <Card key={i.id} className="min-w-0 p-0"><div className="pattern-dots flex h-12 items-end rounded-t-card bg-brand p-2 sm:h-28 sm:p-3"><Badge tone="gold">{i.kind}</Badge></div><div className="p-2 sm:p-4"><h2 className="line-clamp-3 text-[10px] font-semibold sm:text-sm">{i.title}</h2><p className="mt-1 text-[9px] text-muted sm:text-xs">{i.author} · {i.edition}</p></div></Card>)}</div>}</>);
}
