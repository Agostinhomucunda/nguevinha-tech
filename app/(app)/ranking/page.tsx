"use client";
import { useState } from "react";
import { Mascot } from "@/components/Mascot";
import { Card, ErrorState, PageHeader, Spinner, Tabs } from "@/components/ui";
import { useAsync } from "@/lib/useAsync";
import { listRanking } from "@/services/content";

const periods = [{ id: "geral", label: "Geral" }, { id: "mensal", label: "Mensal" }, { id: "temporada", label: "Temporada" }];
const areas = ["Todas", "Tecnologia", "Design", "Conteúdo", "Música", "Educação", "Empreendedorismo"];
export default function Page() {
  const { data, loading, error, reload } = useAsync(listRanking, []);
  const [p, setP] = useState("geral");
  const [a, setA] = useState("Todas");
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const factor = p === "mensal" ? 0.3 : p === "temporada" ? 0.7 : 1;
  const rows = data.filter((r) => a === "Todas" || r.area === a).map((r, i) => ({ ...r, pos: i + 1, points: Math.round(r.points * factor) }));
  return (
    <>
      <PageHeader title="Classificações" subtitle="Pontos ganhos por participação, submissão e resultados oficiais." />
      <Tabs tabs={periods} value={p} onChange={setP} />
      <div className="mb-4 flex flex-wrap gap-2">{areas.map((x) => <button key={x} onClick={() => setA(x)} aria-pressed={a === x} className={`rounded-full border px-3 py-1 text-sm ${a === x ? "border-brand bg-brand text-white" : "border-line bg-white"}`}>{x}</button>)}</div>
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <Card className="overflow-x-auto p-0"><table className="w-full min-w-[480px] text-sm"><thead className="bg-brand-soft text-left text-muted"><tr><th className="p-3">#</th><th>Participante</th><th>Área</th><th className="text-right">Pontos</th><th className="pr-3 text-right">Medalhas</th></tr></thead><tbody>{rows.map((r) => <tr key={r.name} className="border-t border-line"><td className="p-3 font-semibold">{r.pos}</td><td>{r.name}</td><td>{r.area}</td><td className="text-right">{r.points.toLocaleString("pt-AO")}</td><td className="pr-3 text-right">{"●".repeat(r.medals)}</td></tr>)}{rows.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-muted">Sem participantes nesta área.</td></tr>}</tbody></table></Card>
        <Card className="h-fit"><h2 className="font-semibold text-brand-dark">Como se ganham pontos</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm"><li>Participar num desafio</li><li>Submeter dentro do prazo</li><li>Ficar no pódio</li><li>Ajudar a comunidade</li></ul><div className="mt-3 flex justify-center"><Mascot pose="vitoria" className="h-28 w-auto" /></div></Card>
      </div>
    </>
  );
}
