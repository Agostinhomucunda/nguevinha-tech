"use client";
import { useMemo, useState } from "react";
import { ArrowUp, Medal, Trophy } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Mascot } from "@/components/Mascot";
import { Card, ErrorState, PageHeader, Spinner, Tabs } from "@/components/ui";
import { useAsync } from "@/lib/useAsync";
import { listRanking } from "@/services/content";

const periods = [{ id: "geral", label: "Geral" }, { id: "mensal", label: "Mensal" }, { id: "temporada", label: "Temporada" }];
const areas = ["Todas", "Tecnologia", "Design", "Conteúdo", "Música", "Educação", "Empreendedorismo"];
const podiumStyles = [
  { height: "h-28 sm:h-36", color: "bg-amber-100 text-amber-950", icon: "text-amber-600" },
  { height: "h-20 sm:h-28", color: "bg-slate-100 text-slate-800", icon: "text-slate-500" },
  { height: "h-16 sm:h-24", color: "bg-orange-100 text-orange-950", icon: "text-orange-700" },
];

export default function Page() {
  const { data, loading, error, reload } = useAsync(listRanking, []);
  const { user } = useAuth();
  const [p, setP] = useState("geral");
  const [a, setA] = useState("Todas");
  const factor = p === "mensal" ? 0.3 : p === "temporada" ? 0.7 : 1;
  const ranked = useMemo(() => (data ?? []).map((r) => ({ ...r, points: Math.round(r.points * factor) })).sort((x, y) => y.points - x.points).map((r, i) => ({ ...r, pos: i + 1 })), [data, factor]);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;

  const ownName = user?.name?.trim() || "Utilizador demo";
  const ownRow = ranked.find((r) => r.name.toLocaleLowerCase("pt-PT") === ownName.toLocaleLowerCase("pt-PT"));
  const rows = ranked.filter((r) => a === "Todas" || r.area === a).map((r, i) => ({ ...r, pos: i + 1 }));
  const podium = rows.slice(0, 3);
  const podiumOrder = [podium[1], podium[0], podium[2]].filter(Boolean);
  return (
    <>
      <PageHeader title="Classificações" subtitle="Pontos ganhos por participação, submissão e resultados oficiais." />
      <Tabs tabs={periods} value={p} onChange={setP} />
      <div className="mb-4 flex flex-wrap gap-2">{areas.map((x) => <button key={x} onClick={() => setA(x)} aria-pressed={a === x} className={`rounded-full border px-3 py-1 text-sm ${a === x ? "border-brand bg-brand text-white" : "border-line bg-white"}`}>{x}</button>)}</div>

      <Card className="mb-5 border-brand/20 bg-brand-soft p-4 sm:p-5" aria-label="A tua posição no ranking">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wide text-brand">A tua posição · {p === "geral" ? "Geral" : p === "mensal" ? "Mensal" : "Temporada"}</p><p className="mt-1 truncate text-lg font-bold text-brand-dark sm:text-xl">{ownName}</p><p className="text-xs text-muted">Posição geral — mantém-se visível ao filtrar áreas</p></div>
          <div className="flex shrink-0 items-center gap-2 rounded-xl bg-white px-3 py-2"><span className="text-2xl font-extrabold text-brand-dark">#{ownRow?.pos ?? "—"}</span>{ownRow && <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700"><ArrowUp className="h-4 w-4" aria-hidden="true" />2<span className="sr-only">Subiu 2 posições (movimento de demonstração)</span></span>}</div>
        </div>
        <p className="mt-2 text-sm font-medium text-brand-dark">{ownRow ? <>{ownRow.points.toLocaleString("pt-AO")} pontos <span className="font-normal text-muted">· movimento demo: +2 posições</span></> : <span className="font-normal text-muted">A tua posição ainda não aparece nos resultados demo.</span>}</p>
      </Card>

      {podium.length > 0 && <section aria-label="Pódio desta classificação" className="mb-5"><h2 className="mb-3 flex items-center gap-2 text-base font-bold text-brand-dark"><Trophy className="h-5 w-5 text-amber-600" /> Top 3 {a !== "Todas" ? `· ${a}` : ""}</h2><div className="grid grid-cols-3 items-end gap-2 sm:gap-4">{podiumOrder.map((r) => { const style = podiumStyles[r.pos - 1] ?? podiumStyles[2]; return <div key={r.name} className="min-w-0 text-center"><div className="mb-2 flex flex-col items-center"><Medal className={`mb-1 h-5 w-5 sm:h-6 sm:w-6 ${style.icon}`} aria-hidden="true" /><p className="w-full truncate text-xs font-semibold text-brand-dark sm:text-sm">{r.name}</p><p className="text-[11px] text-muted sm:text-xs">{r.points.toLocaleString("pt-AO")} pts</p></div><div className={`flex ${style.height} items-center justify-center rounded-t-xl ${style.color}`}><span className="text-2xl font-extrabold sm:text-3xl">#{r.pos}</span></div></div>; })}</div></section>}

      <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
        <Card className="overflow-x-auto p-0"><table className="w-full min-w-[480px] text-sm"><thead className="bg-brand-soft text-left text-muted"><tr><th className="p-3">#</th><th>Participante</th><th>Área</th><th className="text-right">Pontos</th><th className="pr-3 text-right">Medalhas</th></tr></thead><tbody>{rows.map((r) => <tr key={r.name} className={`border-t border-line ${r.name === ownRow?.name ? "bg-brand-soft/60 font-semibold" : ""}`}><td className="p-3">{r.pos}</td><td>{r.name}{r.name === ownRow?.name && <span className="ml-2 rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold text-white">Tu</span>}</td><td>{r.area}</td><td className="text-right">{r.points.toLocaleString("pt-AO")}</td><td className="pr-3 text-right">{"●".repeat(r.medals)}</td></tr>)}{rows.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-muted">Sem participantes nesta área.</td></tr>}</tbody></table></Card>
        <Card className="h-fit"><h2 className="font-semibold text-brand-dark">Como se ganham pontos</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm"><li>Participar num desafio</li><li>Submeter dentro do prazo</li><li>Ficar no pódio</li><li>Ajudar a comunidade</li></ul><div className="mt-3 flex justify-center"><Mascot pose="vitoria" className="h-28 w-auto" /></div></Card>
      </div>
    </>
  );
}
