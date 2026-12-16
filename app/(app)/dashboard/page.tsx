"use client";
import Link from "next/link";
import { ChallengeCard } from "@/components/ChallengeCard";
import { Mascot } from "@/components/Mascot";
import { Badge, Button, Card, ErrorState, ProgressBar, Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { timeLeftLabel } from "@/lib/domain";
import { useAsync } from "@/lib/useAsync";
import { listChallenges, listParticipations } from "@/services/challenges";
import { listCommunities } from "@/services/communities";
import { listPeople } from "@/services/content";

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(async () => {
    const [ch, com, ppl, parts] = await Promise.all([listChallenges(), listCommunities(), listPeople(), listParticipations(user?.id ?? "")]);
    return { ch, com, ppl, parts };
  }, [user?.id]);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? "Sem dados"} onRetry={reload} />;
  const { ch, com, ppl, parts } = data;
  const featured = ch.find((c) => c.featured) ?? ch[0];
  const soon = ch.filter((c) => c.status === "aberto" && c.id !== featured?.id).slice(0, 3);
  const first = (user?.name ?? "").split(" ")[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <div><h1 className="text-3xl font-extrabold text-brand-dark">Bom dia, {first}!</h1><p className="text-muted">Tens {parts.length} participação(ões) e {soon.length + 1} desafios abertos a explorar.</p></div>
        {featured && (
          <Card className="grid items-center gap-4 bg-brand-soft sm:grid-cols-[auto_1fr]">
            <Mascot pose="apontando" className="mx-auto h-40 w-auto" />
            <div><Badge tone="gold">Desafio em destaque · {featured.category}</Badge><h2 className="mt-2 text-xl font-bold text-brand-dark">{featured.title}</h2><p className="text-sm text-muted">Termina em {timeLeftLabel(featured.deadline)} · {featured.participants} participantes</p><div className="mt-3 flex gap-2"><Button href={`/desafios/${featured.id}/participar`} variant="gold" size="sm">Participar</Button><Button href={`/desafios/${featured.id}`} variant="outline" size="sm">Detalhes</Button></div></div>
          </Card>
        )}
        <section><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold text-brand-dark">A terminar em breve</h2><Link href="/desafios" className="text-sm text-brand hover:underline">Ver todos</Link></div><div className="grid gap-4 sm:grid-cols-3">{soon.map((c) => <ChallengeCard key={c.id} c={c} />)}</div></section>
        <section><h2 className="mb-3 text-lg font-bold text-brand-dark">Atividade nas tuas comunidades</h2><Card className="divide-y divide-line p-0">{com.slice(0, 3).map((c) => <Link key={c.id} href={`/comunidades/${c.id}`} className="flex items-center justify-between p-4 hover:bg-brand-soft"><div><p className="font-medium">{c.name}</p><p className="text-xs text-muted">{c.members} membros</p></div><span className="text-xs text-brand">Abrir</span></Link>)}</Card></section>
      </div>
      <aside className="space-y-4">
        <Card><h2 className="font-semibold text-brand-dark">O teu progresso</h2><p className="mt-1 text-sm">Nível 2 · 1 240 XP</p><div className="my-2"><ProgressBar value={62} label="Progresso de nível" /></div><p className="text-xs text-muted">Faltam 760 XP para o nível 3.</p><Button href="/participacoes" variant="outline" size="sm" className="mt-3">Ver conquistas</Button></Card>
        <Card><h2 className="mb-2 font-semibold text-brand-dark">Comunidades recomendadas</h2>{com.slice(1, 3).map((c) => <Link key={c.id} href={`/comunidades/${c.id}`} className="block rounded-lg p-2 text-sm hover:bg-brand-soft">{c.name}</Link>)}</Card>
        <Card><h2 className="mb-2 font-semibold text-brand-dark">Pessoas com interesses em comum</h2>{ppl.slice(0, 3).map((p) => <Link key={p.id} href={`/perfil/${p.id}`} className="flex items-center gap-2 rounded-lg p-2 text-sm hover:bg-brand-soft"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{p.name[0]}</span><span>{p.name}<span className="block text-xs text-muted">{p.area}</span></span></Link>)}</Card>
        <Card className="flex items-center gap-3 bg-brand-soft"><Mascot pose="ideia" className="h-24 w-auto" /><div><p className="text-sm font-semibold">Próximos eventos</p><Link href="/comunidades" className="text-xs text-brand hover:underline">Ver agenda das comunidades</Link></div></Card>
      </aside>
    </div>
  );
}
