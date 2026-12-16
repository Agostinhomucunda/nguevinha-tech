"use client";
import Link from "next/link";
import { useState } from "react";
import { Lock, Users } from "lucide-react";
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
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => { const inn = j.includes(c.id); return (
        <Card key={c.id} className="flex flex-col"><div className="flex items-center justify-between text-xs text-muted"><span className="inline-flex items-center gap-1"><Users className="h-4 w-4" />{c.members + (inn ? 1 : 0)}</span><Badge tone={c.privacy === "publica" ? "ok" : "gold"}>{c.privacy === "publica" ? "Pública" : <><Lock className="mr-1 h-3 w-3" />{c.privacy === "privada" ? "Privada" : "Por convite"}</>}</Badge></div>
          <Link href={`/comunidades/${c.id}`} className="mt-2 font-semibold text-brand-dark hover:underline">{c.name}</Link><p className="mt-1 flex-1 text-sm text-muted">{c.description}</p>
          <Button className="mt-3" size="sm" variant={inn ? "outline" : "primary"} onClick={async () => { setJoined(await toggleJoin(c.id)); toast(inn ? "Saíste da comunidade." : c.privacy === "publica" ? "Entraste na comunidade!" : "Pedido de entrada enviado.", "info"); }}>{inn ? "Sair" : c.privacy === "publica" ? "Entrar" : "Pedir entrada"}</Button></Card>); })}</div>
    </>
  );
}
