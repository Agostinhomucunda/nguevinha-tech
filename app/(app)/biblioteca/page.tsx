"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Camera, Image as ImageIcon, Laptop, Trophy, X } from "lucide-react";
import type { LibraryItem } from "@/types";
import { EmptyState } from "@/components/EmptyState";
import { Badge, Card, ErrorState, PageHeader, Spinner, Tabs } from "@/components/ui";
import { useAsync } from "@/lib/useAsync";
import { listLibrary } from "@/services/content";

const tabs = [{ id: "todos", label: "Tudo" }, { id: "fotografia", label: "Fotografias" }, { id: "trabalho", label: "Trabalhos" }, { id: "edicao", label: "Edições" }, { id: "educativo", label: "Educativo" }];
const coverFor: Record<LibraryItem["kind"], { src: string; alt: string; icon: typeof Camera }> = {
  fotografia: { src: "/assets/mascote/celular.webp", alt: "Mascote com um telemóvel, capa de fotografia", icon: Camera },
  trabalho: { src: "/assets/mascote/laptop.webp", alt: "Mascote com um computador, capa de trabalho", icon: Laptop },
  edicao: { src: "/assets/mascote/trofeu.webp", alt: "Mascote com um troféu, capa de edição", icon: Trophy },
  educativo: { src: "/assets/mascote/tablet.webp", alt: "Mascote com um tablet, capa educativa", icon: BookOpen },
};

export default function Page() {
  const { data, loading, error, reload } = useAsync(() => listLibrary(true), []);
  const [t, setT] = useState("todos");
  const [edition, setEdition] = useState("todas");
  const [selected, setSelected] = useState<LibraryItem | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      openerRef.current?.focus();
    };
  }, [selected]);

  const editions = useMemo(() => [...new Set((data ?? []).map((item) => item.edition).filter((value) => value && value !== "—"))].sort((a, b) => b.localeCompare(a, undefined, { numeric: true })), [data]);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const list = data.filter((item) => (t === "todos" || item.kind === t) && (edition === "todas" || item.edition === edition));
  const selectedCover = selected ? coverFor[selected.kind] : null;

  return <>
    <PageHeader title="Biblioteca" subtitle="Só conteúdos autorizados e moderados." />
    <Tabs tabs={tabs} value={t} onChange={setT} />
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <label htmlFor="biblioteca-edicao" className="text-xs font-medium text-muted">Filtrar por edição</label>
      <select id="biblioteca-edicao" value={edition} onChange={(event) => setEdition(event.target.value)} className="min-h-9 rounded-btn border border-line bg-white px-3 py-1.5 text-sm text-ink hover:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/30">
        <option value="todas">Todas as edições</option>
        {editions.map((value) => <option key={value} value={value}>{value}</option>)}
        {data.some((item) => item.edition === "—") && <option value="—">Sem edição</option>}
      </select>
      <span className="text-xs text-muted" aria-live="polite">{list.length} {list.length === 1 ? "conteúdo" : "conteúdos"}</span>
    </div>
    {list.length === 0 ? <EmptyState title="Sem conteúdos" pose="tablet" /> : <div className="grid grid-cols-3 items-stretch gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">{list.map((item) => {
      const cover = coverFor[item.kind];
      const Icon = cover.icon;
      return <Card key={item.id} className="min-w-0 overflow-hidden p-0">
        <button type="button" onClick={(event) => { openerRef.current = event.currentTarget; setSelected(item); }} aria-label={`Ver imagem e detalhes de ${item.title}`} className="group relative flex h-24 w-full items-center justify-center overflow-hidden rounded-t-card bg-gradient-to-br from-brand-soft via-[#f3eaff] to-[#fff3cc] p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand sm:h-36">
          <span className="absolute left-2 top-2 z-10"><Badge tone="gold">{item.kind}</Badge></span>
          <img src={cover.src} alt={cover.alt} className="h-full max-w-[75%] object-contain transition-transform duration-200 group-hover:scale-105" />
          <span className="absolute bottom-2 right-2 rounded-full bg-white/85 p-1.5 text-brand shadow-sm" aria-hidden="true"><Icon className="h-3.5 w-3.5" /></span>
          <span className="sr-only">Abrir visualizador em ecrã inteiro</span>
        </button>
        <div className="p-2 sm:p-4"><h2 className="line-clamp-3 text-[11px] font-semibold leading-snug sm:text-sm">{item.title}</h2><p className="mt-1 line-clamp-2 text-[9px] text-muted sm:text-xs">{item.author} · {item.edition === "—" ? "Sem edição" : item.edition}</p></div>
      </Card>;
    })}</div>}
    {selected && selectedCover && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-deep/90 p-3 backdrop-blur-sm sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="biblioteca-viewer-title" className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/20 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-line p-3 sm:p-4"><div className="min-w-0"><h2 id="biblioteca-viewer-title" className="line-clamp-2 text-sm font-bold text-brand-dark sm:text-lg">{selected.title}</h2><p className="mt-1 text-xs text-muted">{selected.author} · {selected.edition === "—" ? "Sem edição" : selected.edition}</p></div><button ref={closeRef} type="button" onClick={() => setSelected(null)} aria-label="Fechar visualizador" className="shrink-0 rounded-full border border-line bg-white p-2 text-brand-dark hover:bg-brand-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"><X className="h-5 w-5" /></button></div>
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-gradient-to-br from-brand-soft via-[#f3eaff] to-[#fff3cc] p-5 sm:p-10"><img src={selectedCover.src} alt={selectedCover.alt} className="max-h-[68vh] max-w-full object-contain" /></div>
        <div className="flex items-center gap-2 border-t border-line px-3 py-2.5 sm:px-4"><ImageIcon className="h-4 w-4 shrink-0 text-brand" /><Badge tone="gold">{selected.kind}</Badge><span className="ml-auto text-[10px] text-muted sm:text-xs">Prima Esc para fechar</span></div>
      </section>
    </div>}
  </>;
}
