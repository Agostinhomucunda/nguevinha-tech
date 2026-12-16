"use client";
import Link from "next/link";
import { Award, CalendarDays, ChevronRight, Medal, Trophy } from "lucide-react";
import { ChallengeCard } from "@/components/ChallengeCard";
import { Mascot } from "@/components/Mascot";
import { MembershipCard } from "@/components/MembershipCard";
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
  const featured = ch.find((c) => c.demo && c.featured) ?? ch.find((c) => c.featured) ?? ch[0];
  const soon = ch.filter((c) => c.status === "aberto" && c.id !== featured?.id).slice(0, 3);
  const first = (user?.name ?? "").split(" ")[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <div><h1 className="text-3xl font-extrabold text-brand-dark">Bom dia, {first}!</h1><p className="text-muted">Tens {parts.length} participação(ões) e {soon.length + 1} desafios abertos a explorar.</p></div>
        <MembershipCard variant="dashboard" name={user?.name ?? "Membro"} level="Iniciante" xp={1240} />
        {featured && (
          <Card className="shine-card relative overflow-hidden border-white/70 bg-gradient-to-br from-white via-brand-soft/80 to-[#f7efff] p-0 shadow-xl backdrop-blur-md">
            <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-brand/10 blur-2xl" />
            <div className="relative grid items-center gap-3 p-3 sm:gap-5 sm:p-6 sm:grid-cols-[180px_1fr]">
              <div className="relative flex min-h-16 items-center justify-center overflow-hidden rounded-xl bg-brand-deep/95 sm:min-h-36 sm:rounded-2xl"><div className="pattern-dots absolute inset-0 opacity-30" /><Mascot pose="apontando" className="relative z-10 h-16 w-auto drop-shadow-xl sm:h-36" /></div>
              <div className="min-w-0"><div className="flex flex-wrap items-center gap-1.5 sm:gap-2"><Badge tone="gold">Desafio em destaque</Badge><Badge>{featured.category}</Badge></div><h2 className="mt-1.5 text-lg font-bold leading-tight text-brand-dark sm:mt-2 sm:text-2xl">{featured.title}</h2><p className="mt-1 max-w-2xl text-xs leading-4 text-muted sm:text-sm sm:leading-6">{featured.summary}</p><div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-muted sm:mt-3 sm:text-xs"><span className="inline-flex items-center gap-1"><CalendarDays className="h-4 w-4 text-brand" />Termina em {timeLeftLabel(featured.deadline)}</span><span>{featured.participants} participantes</span></div>
                <div className="mt-2 grid w-full max-w-xl grid-cols-3 gap-1.5 rounded-2xl border border-brand/10 bg-white/70 p-1.5 shadow-sm backdrop-blur sm:mt-4 sm:gap-2 sm:p-2"><Prize icon={<Trophy className="h-4 w-4" />} label="1.º lugar" value={featured.prizes.first} tone="text-gold-hover" /><Prize icon={<Medal className="h-4 w-4" />} label="2.º lugar" value={featured.prizes.second} tone="text-brand" /><Prize icon={<Award className="h-4 w-4" />} label="3.º lugar" value={featured.prizes.third} tone="text-muted" /></div>
                <div className="mt-3 flex flex-wrap gap-2 sm:mt-4"><Button href={`/desafios/${featured.id}/participar`} variant="gold" size="sm" className="px-2 text-[10px] sm:px-3 sm:text-sm">Participar agora</Button><Button href={`/desafios/${featured.id}`} variant="outline" size="sm" className="px-2 text-[10px] sm:px-3 sm:text-sm">Ver todos os detalhes <ChevronRight className="h-4 w-4" /></Button></div>
              </div>
            </div>
          </Card>
        )}
        <section><div className="mb-3 flex items-center justify-between"><div><h2 className="text-lg font-bold text-brand-dark">A terminar em breve</h2><p className="text-sm text-muted">Escolhe um desafio e começa a construir o teu próximo resultado.</p></div><Link href="/desafios" className="text-sm font-semibold text-brand hover:underline">Ver todos</Link></div><div className="grid grid-cols-3 items-stretch gap-2 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">{soon.map((c) => <ChallengeCard key={c.id} c={c} compactMobile demo={c.demo ?? true} />)}</div></section>
        <section><h2 className="mb-3 text-lg font-bold text-brand-dark">Atividade nas tuas comunidades</h2><Card className="divide-y divide-line p-0">{com.slice(0, 3).map((c) => <Link key={c.id} href={`/comunidades/${c.id}`} className="flex items-center justify-between p-4 hover:bg-brand-soft"><div><p className="font-medium">{c.name}</p><p className="text-xs text-muted">{c.members} membros</p></div><span className="text-xs text-brand">Abrir</span></Link>)}</Card></section>
      </div>
      <aside className="grid grid-cols-3 items-stretch gap-2 lg:block lg:space-y-4">
        <Card className="min-w-0 p-2 lg:p-5"><h2 className="text-[10px] font-semibold leading-tight text-brand-dark sm:text-base">O teu progresso</h2><p className="mt-1 text-sm">Nível 2 · 1 240 XP</p><div className="my-2"><ProgressBar value={62} label="Progresso de nível" /></div><p className="text-xs text-muted">Faltam 760 XP para o nível 3.</p><Button href="/participacoes" variant="outline" size="sm" className="mt-3">Ver conquistas</Button></Card>
        <Card className="min-w-0 p-2 lg:p-5"><h2 className="mb-2 text-[10px] font-semibold leading-tight text-brand-dark sm:text-base">Comunidades recomendadas</h2>{com.slice(1, 3).map((c) => <Link key={c.id} href={`/comunidades/${c.id}`} className="block rounded-lg p-2 text-sm hover:bg-brand-soft">{c.name}</Link>)}</Card>
        <Card className="min-w-0 p-2 lg:p-5"><h2 className="mb-2 text-[10px] font-semibold leading-tight text-brand-dark sm:text-base">Pessoas com interesses em comum</h2>{ppl.slice(0, 3).map((p) => <Link key={p.id} href={`/perfil/${p.id}`} className="flex items-center gap-2 rounded-lg p-2 text-sm hover:bg-brand-soft"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{p.name[0]}</span><span>{p.name}<span className="block text-xs text-muted">{p.area}</span></span></Link>)}</Card>
        <Card className="flex min-w-0 flex-col items-center gap-1 bg-brand-soft p-2 text-center lg:flex-row lg:gap-3 lg:p-5 lg:text-left"><Mascot pose="ideia" className="h-10 w-auto lg:h-24" /><div><p className="text-sm font-semibold">Próximos eventos</p><Link href="/comunidades" className="text-xs text-brand hover:underline">Ver agenda das comunidades</Link></div></Card>
      </aside>
    </div>
  );
}

function Prize({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone: string }) {
  return <div className="min-w-0 rounded-xl border border-white/80 bg-white/80 px-1 py-1.5 text-center shadow-sm sm:px-2 sm:py-2"><div className={`flex items-center justify-center gap-0.5 ${tone}`}><span className="scale-75 sm:scale-100">{icon}</span><span className="text-[8px] font-semibold leading-tight sm:text-[11px]">{label}</span></div><p className="mt-1 break-words text-[9px] font-bold leading-tight text-brand-dark sm:truncate sm:text-xs" title={value}>{value}</p></div>;
}
