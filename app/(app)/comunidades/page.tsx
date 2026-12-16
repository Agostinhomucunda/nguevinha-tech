"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, Code2, GraduationCap, Lock, MessageCircle, Music2, Palette, Sparkles, Users, Video } from "lucide-react";
import { Badge, Button, Card, ErrorState, Input, PageHeader, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useAsync } from "@/lib/useAsync";
import { listCommunities, listJoined, toggleJoin } from "@/services/communities";

type CommunityTab = "mine" | "discover" | "invites";
const PAGE_SIZE = 9;

export default function Page() {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<CommunityTab>("discover");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const { data, loading, error, reload } = useAsync(async () => ({ c: await listCommunities(), j: await listJoined() }), []);
  const [joined, setJoined] = useState<string[] | null>(null);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const j = joined ?? data.j;
  const query = q.trim().toLowerCase();
  const tabList = data.c.filter((c) => {
    if (tab === "mine") return j.includes(c.id);
    if (tab === "invites") return !j.includes(c.id) && c.privacy !== "publica";
    return true;
  });
  const list = tabList.filter((c) => (c.name + c.description + c.tags.join(" ")).toLowerCase().includes(query));
  const tabs: { id: CommunityTab; label: string; count: number }[] = [
    { id: "mine", label: "As minhas", count: data.c.filter((c) => j.includes(c.id)).length },
    { id: "discover", label: "Descobrir", count: data.c.length },
    { id: "invites", label: "Convites", count: data.c.filter((c) => !j.includes(c.id) && c.privacy !== "publica").length },
  ];
  const shown = list.slice(0, visibleCount);
  return (
    <>
      <PageHeader title="Comunidades" subtitle="Conversa, aprende e colabora." actions={<Button href="/comunidades/criar" variant="gold">Criar comunidade</Button>} />
      <div className="mb-4 flex gap-2 overflow-x-auto border-b border-line" role="tablist" aria-label="Vistas de comunidades">
        {tabs.map((item) => <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} onClick={() => { setTab(item.id); setVisibleCount(PAGE_SIZE); }} className={`shrink-0 border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors ${tab === item.id ? "border-brand text-brand-dark" : "border-transparent text-muted hover:text-brand-dark"}`}>{item.label}<span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${tab === item.id ? "bg-brand-soft text-brand" : "bg-slate-100 text-muted"}`}>{item.count}</span></button>)}
      </div>
      <Input label="Pesquisar" value={q} onChange={(e) => { setQ(e.target.value); setVisibleCount(PAGE_SIZE); }} />
      {tab === "invites" && <p className="mt-3 text-xs text-muted">Comunidades de acesso controlado que podes solicitar para aderir.</p>}
      {list.length === 0 ? <Card className="mt-5 text-center"><p className="font-semibold text-brand-dark">{tab === "mine" ? "Ainda não aderiste a nenhuma comunidade" : tab === "invites" ? "Não tens convites disponíveis" : "Nenhuma comunidade encontrada"}</p><p className="mt-1 text-sm text-muted">{query ? "Experimenta outro termo de pesquisa." : tab === "mine" ? "Explora comunidades e entra nas que te interessam." : "Volta mais tarde para descobrir novas comunidades."}</p></Card> : <div className="mt-5 grid grid-cols-3 items-stretch gap-2 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">{shown.map((c) => { const inn = j.includes(c.id); return (
        <Card key={c.id} className="group relative flex min-w-0 flex-col overflow-hidden p-0 transition-all hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl"><CommunityCover category={c.tags[0]} compact /><div className="flex flex-1 flex-col p-2 sm:p-5"><div className="flex flex-wrap items-center justify-between gap-1"><span className="inline-flex items-center gap-1 text-[9px] font-semibold text-muted sm:gap-1.5 sm:text-xs"><Users className="h-3 w-3 shrink-0 text-brand sm:h-4 sm:w-4" />{(c.members + (inn ? 1 : 0)).toLocaleString("pt-PT")} membros</span><Badge tone={c.privacy === "publica" ? "ok" : "gold"}>{c.privacy === "publica" ? "Pública" : <><Lock className="mr-1 h-3 w-3" />{c.privacy === "privada" ? "Privada" : "Por convite"}</>}</Badge></div>
          <Link href={`/comunidades/${c.id}`} className="mt-2 flex items-start justify-between gap-1 text-[11px] font-bold leading-tight text-brand-dark hover:text-brand sm:mt-3 sm:gap-3 sm:text-lg">{c.name}<ArrowUpRight className="mt-0.5 h-5 w-5 shrink-0 text-brand opacity-0 transition-opacity group-hover:opacity-100" /></Link><p className="mt-2 flex-1 text-[9px] leading-3 text-muted sm:text-sm sm:leading-6">{c.description}</p><div className="mt-4 flex flex-wrap gap-1.5">{c.tags.map((tag) => <Badge key={tag}>{tag}</Badge>)}<Badge tone="gray"><MessageCircle className="mr-1 h-3 w-3" />Ativa</Badge></div><div className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-xs text-muted"><CalendarDays className="h-4 w-4 text-brand" />{c.events[0]?.title ?? "Conversas e partilhas"}</div>
          <Button className="mt-2 w-full px-1 text-[9px] sm:mt-4 sm:px-3 sm:text-sm" size="sm" variant={inn ? "outline" : "primary"} onClick={async () => { const next = await toggleJoin(c.id); setJoined(next); toast(inn ? "Saíste da comunidade." : c.privacy === "publica" ? "Entraste na comunidade!" : "Pedido de entrada enviado.", "info"); }}>{inn ? "Sair da comunidade" : c.privacy === "publica" ? "Entrar na comunidade" : "Pedir entrada"}</Button></div></Card>); })}</div>}
      {list.length > shown.length && <div className="mt-5 flex justify-center"><Button variant="outline" onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}>Ver mais ({list.length - shown.length})</Button></div>}
    </>
  );
}

function CommunityCover({ category, compact = false }: { category: string; compact?: boolean }) {
  const meta: Record<string, { icon: React.ReactNode; gradient: string }> = {
    Tecnologia: { icon: <Code2 className="h-8 w-8" />, gradient: "from-[#32106f] via-brand to-[#a665ed]" },
    Design: { icon: <Palette className="h-8 w-8" />, gradient: "from-[#5c1b85] via-[#b744a8] to-[#f08b9d]" },
    Conteúdo: { icon: <Video className="h-8 w-8" />, gradient: "from-[#143a70] via-[#2678bb] to-[#55c5d7]" },
    Empreendedorismo: { icon: <BriefcaseBusiness className="h-8 w-8" />, gradient: "from-[#713500] via-[#d98617] to-[#f5cb5c]" },
    Música: { icon: <Music2 className="h-8 w-8" />, gradient: "from-[#241348] via-[#5f3bb0] to-[#bc92ff]" },
    Educação: { icon: <GraduationCap className="h-8 w-8" />, gradient: "from-[#075d64] via-[#159b8c] to-[#7ad8b4]" },
  };
  const item = meta[category] ?? { icon: <Sparkles className="h-8 w-8" />, gradient: "from-brand-deep via-brand to-[#a665ed]" };
  return <div className={`relative flex ${compact ? "h-12 p-2 sm:h-32 sm:p-5" : "h-32 p-5"} items-end overflow-hidden bg-gradient-to-br ${item.gradient} text-white`}><div className="pattern-dots absolute inset-0 opacity-20" /><div className="absolute -right-7 -top-10 h-36 w-36 rounded-full border-[18px] border-white/10" /><div className="relative z-10 flex items-center gap-3"><span className={`flex items-center justify-center rounded-2xl bg-white/15 backdrop-blur ${compact ? "h-7 w-7 sm:h-14 sm:w-14" : "h-14 w-14"}`}>{item.icon}</span><span className={`${compact ? "text-[8px] sm:text-sm" : "text-sm"} font-semibold text-white/85`}>Comunidade oficial</span></div></div>;
}
