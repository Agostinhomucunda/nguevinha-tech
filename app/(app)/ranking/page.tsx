"use client";
import { useMemo, useState } from "react";
import { ArrowUp, Award, Crown, Medal, Trophy } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Card, ErrorState, PageHeader, Spinner, Tabs } from "@/components/ui";
import { useAsync } from "@/lib/useAsync";
import { listRanking } from "@/services/content";

const periods = [{ id: "geral", label: "Geral" }, { id: "mensal", label: "Mensal" }, { id: "temporada", label: "Temporada" }];
const areas = ["Todas", "Tecnologia", "Design", "Conteúdo", "Música", "Educação", "Empreendedorismo"];
const placeConfig = {
  1: { card: "ranking-place-first", trophy: "text-[#ffe28b]", base: "bg-gradient-to-b from-[#dba62d] to-[#8c5314]" },
  2: { card: "ranking-place-second", trophy: "text-[#e8edf5]", base: "bg-gradient-to-b from-[#aeb9cb] to-[#657287]" },
  3: { card: "ranking-place-third", trophy: "text-[#ffc187]", base: "bg-gradient-to-b from-[#c77a42] to-[#7a3e25]" },
} as const;
type Place = keyof typeof placeConfig;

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
  const podiumOrder = [podium.find((r) => r.pos === 2), podium.find((r) => r.pos === 1), podium.find((r) => r.pos === 3)].filter(Boolean);

  return (
    <div className="space-y-5">
      <PageHeader title="Classificações" subtitle="Os participantes que mais estão a construir, participar e conquistar." />
      <Tabs tabs={periods} value={p} onChange={setP} />
      <div className="mb-2 flex flex-wrap gap-2">{areas.map((x) => <button key={x} onClick={() => setA(x)} aria-pressed={a === x} className={`rounded-full border px-3 py-1.5 text-sm ${a === x ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand"}`}>{x}</button>)}</div>

      <Card className="ranking-own-card border-brand/20 p-4 sm:p-5" aria-label="A tua posição no ranking"><div className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-[.14em] text-brand">A tua posição · {p === "geral" ? "Geral" : p === "mensal" ? "Mensal" : "Temporada"}</p><p className="mt-1 truncate text-lg font-bold text-brand-dark sm:text-xl">{ownName}</p><p className="text-xs text-muted">Continua a participar para subir no ranking.</p></div><div className="shrink-0 text-right"><p className="text-xs text-muted">Posição</p><strong className="text-2xl font-black text-brand-dark">{ownRow?.pos ? `${ownRow.pos}.º` : "—"}</strong>{ownRow && <span className="ml-2 inline-flex items-center gap-1 text-xs font-bold text-emerald-700"><ArrowUp className="h-3.5 w-3.5" />2</span>}</div></div></Card>

      {podium.length > 0 && <section aria-label="Pódio desta classificação" className="ranking-stage overflow-hidden rounded-[1.5rem] border border-[#bda0e4]/70 p-4 shadow-xl sm:p-7"><div className="ranking-stage-glow" aria-hidden="true" /><div className="relative z-10 mb-5 flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#e9d4ff]">Top 3</p><h2 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">Quem está no pódio</h2></div><div className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-white/75 sm:flex"><Trophy className="h-4 w-4 text-[#ffe28b]" /> {a === "Todas" ? "Classificação geral" : a}</div></div><div className="relative z-10 grid grid-cols-3 items-end gap-2 sm:gap-5">{podiumOrder.map((r) => { if (!r) return null; const place = r.pos as Place; const config = placeConfig[place] ?? placeConfig[3]; return <article key={r.name} className={`ranking-place ${config.card} ${place === 1 ? "ranking-place-raised" : ""}`}><div className="flex min-h-[11rem] flex-col items-center justify-end px-2 pb-3 pt-4 text-center sm:min-h-[14rem] sm:px-4"><div className={`ranking-trophy ${config.trophy}`}>{place === 1 && <Crown className="absolute -top-3 h-5 w-5 text-[#ffe28b]" aria-hidden="true" />}<Trophy className="h-9 w-9 sm:h-12 sm:w-12" strokeWidth={1.5} aria-hidden="true" /></div><p className="mt-3 w-full truncate text-xs font-bold text-white sm:text-base">{r.name}</p><p className="mt-0.5 text-[10px] text-white/65 sm:text-xs">{r.points.toLocaleString("pt-AO")} pontos</p></div><div className={`flex h-9 items-center justify-center rounded-b-xl text-xl font-black text-white sm:h-11 sm:text-2xl ${config.base}`}>{place}.º</div></article>; })}</div></section>}

      <Card className="overflow-hidden p-0"><div className="flex items-center justify-between border-b border-line bg-white px-4 py-4 sm:px-5"><div><h2 className="font-bold text-brand-dark">Classificação completa</h2><p className="text-xs text-muted">Pontuação e conquistas dos participantes.</p></div><Award className="h-5 w-5 text-brand" /></div><div className="overflow-x-auto"><table className="w-full min-w-[560px] text-sm"><thead className="bg-page text-left text-xs uppercase tracking-wide text-muted"><tr><th className="p-3 sm:p-4">Lugar</th><th>Participante</th><th>Área</th><th className="text-right">Pontos</th><th className="pr-4 text-right">Conquistas</th></tr></thead><tbody>{rows.map((r) => <tr key={r.name} className={`border-t border-line ${r.name === ownRow?.name ? "bg-brand-soft/60 font-semibold" : ""}`}><td className="p-3 sm:p-4"><span className={`inline-flex min-w-9 justify-center rounded-lg px-2 py-1 text-xs font-bold ${r.pos <= 3 ? "bg-brand text-white" : "bg-page text-muted"}`}>{r.pos}.º</span></td><td>{r.name}{r.name === ownRow?.name && <span className="ml-2 rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold text-white">Tu</span>}</td><td className="text-muted">{r.area}</td><td className="text-right font-semibold">{r.points.toLocaleString("pt-AO")}</td><td className="pr-4 text-right text-muted">{r.medals} {r.medals === 1 ? "medalha" : "medalhas"}</td></tr>)}{rows.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-muted">Sem participantes nesta área.</td></tr>}</tbody></table></div></Card>

      <Card className="border-brand/15 bg-gradient-to-r from-brand-soft/70 to-white p-4 sm:p-5"><div className="flex items-start gap-3"><Medal className="mt-0.5 h-5 w-5 shrink-0 text-brand" /><div><h2 className="font-bold text-brand-dark">Como subir no ranking</h2><p className="mt-1 text-sm text-muted">Participa em desafios, entrega trabalhos dentro do prazo e conquista resultados oficiais. Cada conquista fica registada no teu perfil.</p></div></div></Card>
    </div>
  );
}
