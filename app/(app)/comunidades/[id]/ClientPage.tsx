"use client";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarDays, Lock, MessageCircle, Pin, Send, ShieldCheck, Users } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { Button, Card, ErrorState, Spinner, Textarea } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/lib/auth";
import { useAsync } from "@/lib/useAsync";
import { addPost, getCommunity, listPosts } from "@/services/communities";
import { createReport } from "@/services/admin";
import type { Post } from "@/types";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(async () => ({ c: await getCommunity(id), posts: await listPosts(id) }), [id]);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [extra, setExtra] = useState<Post[]>([]);
  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data?.c) return <EmptyState title="Comunidade não encontrada" action={<Button href="/comunidades">Ver comunidades</Button>} />;
  const { c, posts } = data;
  const allPosts = [...extra, ...posts];
  const pinnedPost = allPosts[0];
  async function publish() {
    if (!user) { router.replace(`/entrar?next=${encodeURIComponent(`/comunidades/${id}#publicar`)}`); return; }
    if (text.trim().length < 3) return setErr("Escreve algo antes de publicar.");
    setErr(""); const p = await addPost(id, user.name, text.trim()); setExtra([p, ...extra]); setText(""); toast("Publicado!");
  }
  async function reportPost(author: string) {
    if (!user) { router.replace(`/entrar?next=${encodeURIComponent(`/comunidades/${id}`)}`); return; }
    try { await createReport(`Post de ${author} em ${c.name}`, "Publicação denunciada pela comunidade", "publicação"); toast("Denúncia enviada à moderação.", "info"); } catch (e) { toast(e instanceof Error ? e.message : "Não foi possível enviar a denúncia.", "error"); }
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="min-w-0 space-y-5">
        <div className="sticky top-16 z-30 -mx-2 rounded-2xl border border-white/70 bg-white/80 p-3 shadow-lg backdrop-blur-xl sm:-mx-3 sm:p-4"><div className="flex flex-wrap items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-deep via-brand to-[#a665ed] text-white"><Users className="h-6 w-6" /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h1 className="truncate text-lg font-bold text-brand-dark sm:text-xl">{c.name}</h1><span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">{c.tags[0]}</span></div><p className="truncate text-xs text-muted">{c.members.toLocaleString("pt-PT")} membros · {c.privacy === "publica" ? "Comunidade pública" : "Acesso controlado"}</p></div><div className="flex w-full gap-2 sm:w-auto"><Button href="/mensagens" size="sm" variant="outline" className="flex-1 sm:flex-none"><MessageCircle className="h-4 w-4" />Chat</Button><Button href="#publicar" size="sm" variant="gold" className="flex-1 sm:flex-none"><Send className="h-4 w-4" />Publicar</Button></div></div></div>
        <Card className="overflow-hidden border-white/70 bg-gradient-to-br from-brand-deep via-brand to-[#9b5de6] p-0 text-white shadow-xl"><div className="pattern-dots relative p-5 sm:p-7"><div className="relative z-10 max-w-2xl"><div className="mb-3 flex items-center gap-2 text-xs font-semibold text-white/75"><ShieldCheck className="h-4 w-4 text-gold" />Comunidade oficial NguevinhaTech</div><h2 className="text-2xl font-bold sm:text-3xl">{c.name}</h2><p className="mt-2 text-sm leading-6 text-white/80">{c.description}</p><div className="mt-4 flex flex-wrap gap-2"><span className="rounded-full bg-white/15 px-3 py-1 text-xs backdrop-blur">{c.members.toLocaleString("pt-PT")} membros</span><span className="rounded-full bg-white/15 px-3 py-1 text-xs backdrop-blur">{allPosts.length} publicações</span></div></div><div className="absolute -right-10 -top-16 h-48 w-48 rounded-full border-[24px] border-white/10" /></div></Card>
        <Card className="border-brand/20 bg-brand-soft/50 shadow-card"><div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-brand"><Pin className="h-4 w-4" />Publicação fixada</div>{pinnedPost ? <div className="flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white font-bold text-brand">{pinnedPost.author.charAt(0)}</span><div className="min-w-0"><div className="flex flex-wrap items-baseline justify-between gap-2"><p className="text-sm font-semibold text-brand-dark">{pinnedPost.author}</p><span className="text-xs text-muted">{pinnedPost.time}</span></div><p className="mt-2 text-sm leading-6 text-ink">{pinnedPost.text}</p></div></div> : <p className="text-sm text-muted">Ainda não há publicações para fixar. Sê o primeiro a partilhar uma ideia.</p>}</Card>
        <Card className="border-gold/40 bg-gradient-to-br from-amber-50 to-white shadow-card"><div className="mb-3 flex items-center gap-2"><CalendarDays className="h-5 w-5 text-brand" /><h2 className="font-semibold text-brand-dark">Eventos da comunidade</h2></div>{c.events.length ? <div className="grid gap-2 sm:grid-cols-2">{c.events.map((e) => <div key={e.title} className="rounded-xl border border-brand/10 bg-white/80 p-3"><p className="text-sm font-semibold text-brand-dark">{e.title}</p><p className="mt-1 text-xs text-muted">{e.date}</p></div>)}</div> : <p className="text-sm text-muted">Sem eventos agendados. Fica atento a novidades.</p>}</Card>
        <Card id="publicar" className="scroll-mt-36 border-brand/15 bg-white/80 shadow-card backdrop-blur"><div className="mb-3 flex items-center justify-between"><div><h2 className="font-semibold text-brand-dark">Partilha com a comunidade</h2><p className="text-xs text-muted">Faz uma pergunta, publica uma ideia ou pede feedback.</p></div><Send className="h-5 w-5 text-brand" /></div><Textarea label="Mensagem" value={text} onChange={(e) => setText(e.target.value)} error={err} rows={3} placeholder="O que queres partilhar hoje?" /><div className="mt-3 flex justify-end"><Button variant="gold" onClick={publish}>Publicar</Button></div></Card>
        {allPosts.length === 0 && <EmptyState title="Ainda sem publicações" text="Sê o primeiro a partilhar algo." pose="megafone" />}
        <div className="flex items-center justify-between"><div><h2 className="text-lg font-bold text-brand-dark">Publicações da comunidade</h2><p className="text-sm text-muted">Ideias, perguntas e conversas recentes.</p></div><span className="text-xs text-muted">{allPosts.length} publicações</span></div>
        {allPosts.map((p) => (<Card key={p.id} className="border-white/70 bg-white/80 shadow-card backdrop-blur"><div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft font-bold text-brand">{p.author.charAt(0)}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-baseline justify-between gap-2"><p className="text-sm font-semibold text-brand-dark">{p.author}</p><span className="text-xs text-muted">{p.time}</span></div><p className="mt-2 text-sm leading-6 text-ink">{p.text}</p>{p.comments.map((k, i) => <p key={i} className="mt-3 rounded-xl border border-brand/10 bg-brand-soft/60 p-3 text-xs leading-5"><strong>{k.author}</strong><span className="mx-1 text-muted">respondeu</span>{k.text}</p>)}<div className="mt-3 flex items-center gap-4 text-xs"><span className="text-muted">{p.likes} gostos</span><button className="text-bad hover:underline" onClick={() => reportPost(p.author)}>Denunciar</button></div></div></div></Card>))}
      </div>
      <aside className="space-y-4"><Card className="border-white/70 bg-white/80 shadow-card backdrop-blur"><h2 className="font-semibold text-brand-dark">Sobre esta comunidade</h2><div className="mt-3 space-y-3 text-sm text-muted"><p className="flex gap-2"><Users className="h-4 w-4 shrink-0 text-brand" />{c.members.toLocaleString("pt-PT")} membros</p><p className="flex gap-2"><Lock className="h-4 w-4 shrink-0 text-brand" />{c.privacy === "publica" ? "Qualquer pessoa pode entrar" : "Acesso controlado pela comunidade"}</p></div></Card><Card className="border-white/70 bg-white/80 shadow-card backdrop-blur"><h2 className="font-semibold text-brand-dark">Regras da comunidade</h2><ul className="mt-3 space-y-2 text-sm text-muted">{c.rules.map((r) => <li key={r} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />{r}</li>)}</ul></Card><Card className="border-white/70 bg-white/80 shadow-card backdrop-blur"><h2 className="font-semibold text-brand-dark">Próximo evento</h2>{c.events.length ? c.events.map((e) => <p key={e.title} className="mt-3 flex gap-2 text-sm"><CalendarDays className="h-4 w-4 shrink-0 text-brand" /><span>{e.title}<span className="block text-xs text-muted">{e.date}</span></span></p>) : <p className="mt-1 text-sm text-muted">Sem eventos agendados.</p>}</Card></aside>
    </div>
  );
}
