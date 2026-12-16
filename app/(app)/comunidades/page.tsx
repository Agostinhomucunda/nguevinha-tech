"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, Code2, GraduationCap, Lock, MessageCircle, Music2, Palette, Sparkles, Users, Video } from "lucide-react";
import { Badge, Button, Card, ErrorState, Input, PageHeader, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useAsync } from "@/lib/useAsync";
import { listCommunities, listJoined, toggleJoin } from "@/services/communities";

export default function Page() {
  const toast = useToast();
  const [q, setQ] = useState("");
  const { data, loading, error, reload } = useAsync(async () => ({ c: await listCommunities(), j: await listJoined() }), []);
  const [joined, setJoined] = useState<string[] | null>(null);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const j = joined ?? data.j;
  const list = data.c.filter((c) => (c.name + c.description + c.tags.join(" ")).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeader title="Comunidades" subtitle="Conversa, aprende e colabora." actions={<Button href="/comunidades/criar" variant="gold">Criar comunidade</Button>} />
      <Input label="Pesquisar" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => { const inn = j.includes(c.id); return (
        <Card key={c.id} className="group relative flex flex-col overflow-hidden p-0 transition-all hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl"><CommunityCover category={c.tags[0]} /><div className="flex flex-1 flex-col p-5"><div className="flex items-center justify-between gap-2"><span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted"><Users className="h-4 w-4 text-brand" />{(c.members + (inn ? 1 : 0)).toLocaleString("pt-PT")} membros</span><Badge tone={c.privacy === "publica" ? "ok" : "gold"}>{c.privacy === "publica" ? "Pública" : <><Lock className="mr-1 h-3 w-3" />{c.privacy === "privada" ? "Privada" : "Por convite"}</>}</Badge></div>
          <Link href={`/comunidades/${c.id}`} className="mt-3 flex items-start justify-between gap-3 text-lg font-bold text-brand-dark hover:text-brand">{c.name}<ArrowUpRight className="mt-0.5 h-5 w-5 shrink-0 text-brand opacity-0 transition-opacity group-hover:opacity-100" /></Link><p className="mt-2 flex-1 text-sm leading-6 text-muted">{c.description}</p><div className="mt-4 flex flex-wrap gap-1.5">{c.tags.map((tag) => <Badge key={tag}>{tag}</Badge>)}<Badge tone="gray"><MessageCircle className="mr-1 h-3 w-3" />Ativa</Badge></div><div className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-xs text-muted"><CalendarDays className="h-4 w-4 text-brand" />{c.events[0]?.title ?? "Conversas e partilhas"}</div>
          <Button className="mt-4 w-full" size="sm" variant={inn ? "outline" : "primary"} onClick={async () => { setJoined(await toggleJoin(c.id)); toast(inn ? "Saíste da comunidade." : c.privacy === "publica" ? "Entraste na comunidade!" : "Pedido de entrada enviado.", "info"); }}>{inn ? "Sair da comunidade" : c.privacy === "publica" ? "Entrar na comunidade" : "Pedir entrada"}</Button></div></Card>); })}</div>
    </>
  );
}

function CommunityCover({ category }: { category: string }) {
  const meta: Record<string, { icon: React.ReactNode; gradient: string }> = {
    Tecnologia: { icon: <Code2 className="h-8 w-8" />, gradient: "from-[#32106f] via-brand to-[#a665ed]" },
    Design: { icon: <Palette className="h-8 w-8" />, gradient: "from-[#5c1b85] via-[#b744a8] to-[#f08b9d]" },
    Conteúdo: { icon: <Video className="h-8 w-8" />, gradient: "from-[#143a70] via-[#2678bb] to-[#55c5d7]" },
    Empreendedorismo: { icon: <BriefcaseBusiness className="h-8 w-8" />, gradient: "from-[#713500] via-[#d98617] to-[#f5cb5c]" },
    Música: { icon: <Music2 className="h-8 w-8" />, gradient: "from-[#241348] via-[#5f3bb0] to-[#bc92ff]" },
    Educação: { icon: <GraduationCap className="h-8 w-8" />, gradient: "from-[#075d64] via-[#159b8c] to-[#7ad8b4]" },
  };
  const item = meta[category] ?? { icon: <Sparkles className="h-8 w-8" />, gradient: "from-brand-deep via-brand to-[#a665ed]" };
  return <div className={`relative flex h-32 items-end overflow-hidden bg-gradient-to-br ${item.gradient} p-5 text-white`}><div className="pattern-dots absolute inset-0 opacity-20" /><div className="absolute -right-7 -top-10 h-36 w-36 rounded-full border-[18px] border-white/10" /><div className="relative z-10 flex items-center gap-3"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">{item.icon}</span><span className="text-sm font-semibold text-white/85">Comunidade oficial</span></div></div>;
}
