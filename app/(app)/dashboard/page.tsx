"use client";
import Link from "next/link";
import { ArrowRight, Award, CalendarDays, ChevronRight, Database, Medal, Plus, Smartphone, Trophy, Users } from "lucide-react";
import { ChallengeCard } from "@/components/ChallengeCard";
import { Mascot } from "@/components/Mascot";
import { MembershipCard } from "@/components/MembershipCard";
import { Badge, Button, Card, ErrorState, Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { timeLeftLabel } from "@/lib/domain";
import { useAsync } from "@/lib/useAsync";
import { listChallenges } from "@/services/challenges";
import { listCommunities } from "@/services/communities";
import { listPeople } from "@/services/content";

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(async () => {
    const [ch, com, ppl] = await Promise.all([listChallenges(), listCommunities(), listPeople()]);
    return { ch, com, ppl };
  }, [user?.id]);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? "Sem dados"} onRetry={reload} />;
  const { ch, com, ppl } = data;
  const featured = ch.find((c) => c.demo && c.featured) ?? ch.find((c) => c.featured) ?? ch[0];
  const soon = ch.filter((c) => c.status === "aberto" && c.id !== featured?.id).slice(0, 3);
  const communities = com.slice(0, 3);
  const people = ppl.slice(0, 3);

  return (
    <div className="space-y-6">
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
      <section><div className="mb-3"><h2 className="text-lg font-bold text-brand-dark">A terminar em breve</h2><p className="text-sm text-muted">Escolhe um desafio e começa a construir o teu próximo resultado.</p></div><div className="grid grid-cols-3 items-stretch gap-2 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">{soon.map((c) => <ChallengeCard key={c.id} c={c} compactMobile demo={c.demo ?? true} />)}</div><Button href="/desafios" variant="outline" size="sm" className="mt-4 w-full">Ver mais</Button></section>

      <section>
        <h2 className="mb-4 text-xl font-bold text-brand-dark">Atividade nas tuas comunidades</h2>
        <div className="space-y-3">
          {communities.map((community, index) => <CommunityRow key={community.id} name={community.name} members={community.members} index={index} href={`/comunidades/${community.id}`} />)}
        </div>
      </section>

      <section className="grid grid-cols-3 gap-2 sm:gap-3">
        <Card className="community-panel flex min-h-[250px] flex-col items-center justify-between p-2 text-center sm:min-h-[270px] sm:p-5"><div className="w-full text-left"><p className="flex items-center gap-1 text-[10px] font-bold text-white sm:gap-2 sm:text-sm"><CalendarDays className="h-3 w-3 text-[#f8d66e] sm:h-4 sm:w-4" /> Próximos eventos</p></div><Mascot pose="celebrando" className="h-20 w-auto sm:h-32" /><div><p className="text-[10px] font-semibold leading-tight text-white sm:text-base">Ver agenda das comunidades</p><p className="mt-1 text-[9px] text-white/65 sm:text-xs">Próximo evento em breve</p><Button href="/comunidades" size="sm" variant="outline" className="mt-2 border-white/35 bg-white/10 px-2 text-[9px] text-white hover:bg-white/20 sm:mt-3 sm:px-3 sm:text-sm">Ver agenda</Button></div></Card>
        <Card className="community-panel min-h-[250px] p-2 sm:min-h-[270px] sm:p-5"><div className="rounded-xl border border-[#f2d68e]/70 bg-white/15 px-2 py-2 text-[10px] font-semibold leading-tight text-white sm:px-3 sm:text-sm">Comunidades recomendadas</div><div className="mt-2 space-y-2 sm:mt-3 sm:space-y-3">{communities.slice(1, 3).map((community) => <RecommendedCommunity key={community.id} name={community.name} href={`/comunidades/${community.id}`} />)}</div></Card>
        <Card className="community-panel min-h-[250px] p-2 sm:min-h-[270px] sm:p-5"><div className="text-[10px] font-semibold leading-tight text-white sm:text-sm">Pessoas com interesses em comum</div><div className="mt-2 space-y-2 sm:mt-3 sm:space-y-3">{people.map((person) => <Link key={person.id} href={`/perfil/${person.id}`} className="flex items-center gap-1 rounded-xl p-1 text-white hover:bg-white/10 sm:gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#f2d68e] bg-[#6b4385] text-[10px] font-bold sm:h-10 sm:w-10 sm:text-sm">{person.name[0]}</span><span className="min-w-0"><strong className="block truncate text-[10px] sm:text-sm">{person.name}</strong><span className="block truncate text-[9px] text-white/65 sm:text-xs">{person.area}</span></span></Link>)}</div></Card>
      </section>
    </div>
  );
}

function CommunityRow({ name, members, index, href }: { name: string; members: number; index: number; href: string }) {
  const icons = [<img key="flag" src="/assets/flags/angola.svg" alt="Bandeira de Angola" className="h-8 w-12 rounded-md object-cover" />, <Smartphone key="phone" className="h-7 w-7 text-[#eee5ff]" />, <Database key="database" className="h-7 w-7 text-[#eee5ff]" />];
  return <Link href={href} className="community-row group flex items-center gap-3 rounded-2xl border border-[#c9a7f1]/70 px-4 py-3 shadow-lg sm:gap-4 sm:px-5 sm:py-4"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#f2d68e]/80 bg-white/10 shadow-inner sm:h-16 sm:w-16">{icons[index]}</span><span className="min-w-0 flex-1"><strong className="block truncate text-base font-bold text-white sm:text-lg">{name}</strong><span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-white/70 sm:text-sm"><span>{members} membros</span>{index === 1 && <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5">Ativo</span>}</span></span><span className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-3 py-2 text-sm font-semibold text-white shadow-sm transition group-hover:bg-white/20 sm:px-4"><span className="hidden sm:inline">Abrir</span><ArrowRight className="h-4 w-4" /></span></Link>;
}

function RecommendedCommunity({ name, href }: { name: string; href: string }) {
  return <Link href={href} className="block rounded-xl border border-white/20 bg-white/10 p-3 text-white hover:bg-white/20"><span className="flex items-center justify-between gap-2 text-sm font-semibold"><span className="flex min-w-0 items-center gap-2"><Users className="h-4 w-4 shrink-0 text-[#f6d77c]" /><span className="truncate">{name}</span></span><span className="shrink-0 text-[#f6d77c]">+</span></span><span className="mt-2 inline-flex items-center gap-1 rounded-lg border border-white/20 px-2 py-1 text-xs text-white/80"><Plus className="h-3 w-3" /> Participar</span></Link>;
}

function Prize({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone: string }) {
  return <div className="min-w-0 rounded-xl border border-white/80 bg-white/80 px-1 py-1.5 text-center shadow-sm sm:px-2 sm:py-2"><div className={`flex items-center justify-center gap-0.5 ${tone}`}><span className="scale-75 sm:scale-100">{icon}</span><span className="text-[8px] font-semibold leading-tight sm:text-[11px]">{label}</span></div><p className="mt-1 break-words text-[9px] font-bold leading-tight text-brand-dark sm:truncate sm:text-xs" title={value}>{value}</p></div>;
}
