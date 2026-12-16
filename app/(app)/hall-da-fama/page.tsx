"use client";
import { useState } from "react";
import { Award, Medal, Trophy } from "lucide-react";
import { Mascot } from "@/components/Mascot";
import { Badge, Card, ErrorState, PageHeader, Select, Spinner } from "@/components/ui";
import { useAsync } from "@/lib/useAsync";
import { listWinners } from "@/services/content";

export default function Page() {
  const { data, loading, error, reload } = useAsync(listWinners, []);
  const [year, setYear] = useState("Todas");
  const [cat, setCat] = useState("Todas");
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const list = data.filter((w) => (year === "Todas" || w.edition === year) && (cat === "Todas" || w.category === cat));
  return (
    <>
      <PageHeader title="Hall da Fama" subtitle="Vencedores e menções de todas as edições. Só aparecem nomes de quem deu consentimento." />
      <div className="mb-6 flex items-center justify-between rounded-card bg-brand-deep p-5 text-white"><div className="grid max-w-md grid-cols-2 gap-3 text-brand-deep"><Select label="Edição" options={["Todas", "2026", "2025"]} value={year} onChange={(e) => setYear(e.target.value)} /><Select label="Categoria" options={["Todas", "Tecnologia", "Design", "Conteúdo", "Educação"]} value={cat} onChange={(e) => setCat(e.target.value)} /></div><Mascot pose="trofeu" className="hidden h-32 w-auto sm:block" /></div>
      <div className="grid grid-cols-3 items-stretch gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">{list.map((w) => <Card key={w.id} className="min-w-0 p-2 sm:p-5"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand sm:h-11 sm:w-11 sm:rounded-2xl">{w.place === 1 ? <Trophy className="h-4 w-4 text-gold-hover sm:h-6 sm:w-6" /> : w.place === 2 ? <Medal className="h-4 w-4 sm:h-6 sm:w-6" /> : <Award className="h-4 w-4 text-muted sm:h-6 sm:w-6" />}</div><h2 className="mt-2 line-clamp-2 text-[10px] font-semibold leading-tight text-brand-dark sm:mt-3 sm:text-base">{w.consent ? w.name : "Participante (nome não publicado)"}</h2><p className="mt-1 line-clamp-3 text-[9px] leading-3 text-muted sm:text-sm sm:leading-normal">{w.challenge}</p><div className="mt-2 flex flex-wrap gap-1 [&>span]:px-1 [&>span]:py-0.5 [&>span]:text-[8px] sm:gap-2 sm:[&>span]:px-2 sm:[&>span]:text-xs"><Badge>{w.category}</Badge><Badge tone="gray">{w.edition}</Badge></div></Card>)}</div>
      {list.length === 0 && <p className="text-sm text-muted">Sem registos para estes filtros.</p>}
    </>
  );
}
