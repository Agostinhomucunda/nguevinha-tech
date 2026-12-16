"use client";
import { useParams } from "next/navigation";
import { useState } from "react";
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
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(async () => ({ c: await getCommunity(id), posts: await listPosts(id) }), [id]);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [extra, setExtra] = useState<Post[]>([]);
  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data?.c) return <EmptyState title="Comunidade não encontrada" action={<Button href="/comunidades">Ver comunidades</Button>} />;
  const { c, posts } = data;
  async function publish() {
    if (text.trim().length < 3) return setErr("Escreve algo antes de publicar.");
    setErr(""); const p = await addPost(id, user?.name ?? "Eu", text.trim()); setExtra([p, ...extra]); setText(""); toast("Publicado!");
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="space-y-4">
        <Card><h1 className="text-2xl font-bold text-brand-dark">{c.name}</h1><p className="text-sm text-muted">{c.description} · {c.members} membros</p></Card>
        <Card><Textarea label="Partilha com a comunidade" value={text} onChange={(e) => setText(e.target.value)} error={err} rows={3} /><div className="mt-2 flex justify-end"><Button variant="gold" onClick={publish}>Publicar</Button></div></Card>
        {[...extra, ...posts].length === 0 && <EmptyState title="Ainda sem publicações" text="Sê o primeiro a partilhar algo." pose="megafone" />}
        {[...extra, ...posts].map((p) => (<Card key={p.id}><p className="text-sm font-semibold">{p.author} <span className="font-normal text-muted">· {p.time}</span></p><p className="mt-1 text-sm">{p.text}</p>{p.comments.map((k, i) => <p key={i} className="mt-2 rounded-lg bg-brand-soft p-2 text-xs"><strong>{k.author}:</strong> {k.text}</p>)}<div className="mt-2 flex gap-2 text-xs"><span className="text-muted">♥ {p.likes}</span><button className="text-bad hover:underline" onClick={() => { void createReport(`Post de ${p.author} em ${c.name}`, "Denúncia de utilizador"); toast("Denúncia enviada à moderação.", "info"); }}>Denunciar</button></div></Card>))}
      </div>
      <aside className="space-y-4"><Card><h2 className="font-semibold">Regras</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{c.rules.map((r) => <li key={r}>{r}</li>)}</ul></Card><Card><h2 className="font-semibold">Eventos</h2>{c.events.length ? c.events.map((e) => <p key={e.title} className="mt-1 text-sm">{e.title}<span className="block text-xs text-muted">{e.date}</span></p>) : <p className="mt-1 text-sm text-muted">Sem eventos agendados.</p>}</Card></aside>
    </div>
  );
}
