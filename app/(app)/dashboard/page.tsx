"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, Database, Megaphone, Plus, Smartphone, Users } from "lucide-react";
import { ChallengeCard } from "@/components/ChallengeCard";
import { Mascot } from "@/components/Mascot";
import { MembershipCard } from "@/components/MembershipCard";
import { Button, Card, ErrorState, Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { publicPath } from "@/lib/paths";
import { avatarForName } from "@/lib/avatars";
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
  const soon = ch.filter((c) => c.status === "aberto").slice(0, 3);
  const communities = com.slice(1, 3);
  const people = ppl.slice(0, 3);

  return (
    <div className="space-y-6">
      <MembershipCard variant="dashboard" name={user?.name ?? "Membro"} avatar={avatarForName(user?.name ?? "Membro")} level="Iniciante" xp={1240} />
      <AnnouncementBanner />
      <section><div className="mb-3"><h2 className="text-lg font-bold text-brand-dark">A terminar em breve</h2><p className="text-sm text-muted">Escolhe um desafio e começa a construir o teu próximo resultado.</p></div><div className="grid grid-cols-3 items-stretch gap-2 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">{soon.map((c) => <ChallengeCard key={c.id} c={c} compactMobile demo={c.demo ?? true} />)}</div><Button href="/desafios" variant="outline" size="sm" className="mt-4 w-full">Ver mais</Button></section>

      <section>
        <h2 className="mb-4 text-xl font-bold text-brand-dark">Atividade nas tuas comunidades</h2>
        <div className="space-y-3">
          {communities.map((community, index) => <CommunityRow key={community.id} name={community.name} members={community.members} index={index} href={`/comunidades/${community.id}`} />)}
        </div>
      </section>

      <section className="grid grid-cols-3 gap-2 sm:gap-3">
        <Card className="community-panel flex min-h-[250px] flex-col items-center justify-between p-2 text-center sm:min-h-[270px] sm:p-5"><div className="w-full text-left"><p className="flex items-center gap-1 text-[10px] font-bold text-white sm:gap-2 sm:text-sm"><CalendarDays className="h-3 w-3 text-[#f8d66e] sm:h-4 sm:w-4" /> Próximos eventos</p></div><Mascot pose="celebrando" className="h-20 w-auto sm:h-32" /><div><p className="text-[10px] font-semibold leading-tight text-white sm:text-base">Ver agenda das comunidades</p><p className="mt-1 text-[9px] text-white/65 sm:text-xs">Próximo evento em breve</p><Button href="/comunidades" size="sm" variant="outline" className="mt-2 border-white/35 bg-white/10 px-2 text-[9px] text-white hover:bg-white/20 sm:mt-3 sm:px-3 sm:text-sm">Ver agenda</Button></div></Card>
        <Card className="community-panel min-h-[250px] p-2 sm:min-h-[270px] sm:p-5"><div className="rounded-xl border border-[#f2d68e]/70 bg-white/15 px-2 py-2 text-[10px] font-semibold leading-tight text-white sm:px-3 sm:text-sm">Comunidades recomendadas</div><div className="mt-2 space-y-2 sm:mt-3 sm:space-y-3">{communities.map((community) => <RecommendedCommunity key={community.id} name={community.name} href={`/comunidades/${community.id}`} />)}</div></Card>
        <Card className="community-panel min-h-[250px] p-2 sm:min-h-[270px] sm:p-5"><div className="text-[10px] font-semibold leading-tight text-white sm:text-sm">Pessoas com interesses em comum</div><div className="mt-2 space-y-2 sm:mt-3 sm:space-y-3">{people.map((person) => <Link key={person.id} href={`/perfil/${person.id}`} className="flex items-center gap-1 rounded-xl p-1 text-white hover:bg-white/10 sm:gap-3"><img src={avatarForName(person.name)} alt="" className="h-7 w-7 shrink-0 rounded-full border-2 border-[#f2d68e] object-cover sm:h-10 sm:w-10" /><span className="min-w-0"><strong className="block truncate text-[10px] sm:text-sm">{person.name}</strong><span className="block truncate text-[9px] text-white/65 sm:text-xs">{person.area}</span></span></Link>)}</div></Card>
      </section>
    </div>
  );
}

function CommunityRow({ name, members, index, href }: { name: string; members: number; index: number; href: string }) {
  const icons = [<Smartphone key="phone" className="h-7 w-7 text-[#eee5ff]" />, <Database key="database" className="h-7 w-7 text-[#eee5ff]" />];
  return <Link href={href} className="community-row group flex items-center gap-3 rounded-2xl border border-[#c9a7f1]/70 px-4 py-3 shadow-lg sm:gap-4"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#f2d68e]/80 bg-white/10 shadow-inner sm:h-16 sm:w-16">{icons[index]}</span><span className="min-w-0 flex-1"><strong className="block truncate text-base font-bold text-white sm:text-lg">{name}</strong><span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-white/70 sm:text-sm"><span>{members} membros</span>{index === 0 && <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5">Ativo</span>}</span></span><span className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-3 py-2 text-sm font-semibold text-white shadow-sm transition group-hover:bg-white/20 sm:px-4"><span className="hidden sm:inline">Abrir</span><ArrowRight className="h-4 w-4" /></span></Link>;
}

function RecommendedCommunity({ name, href }: { name: string; href: string }) {
  return <Link href={href} className="block rounded-xl border border-white/20 bg-white/10 p-3 text-white hover:bg-white/20"><span className="flex items-center justify-between gap-2 text-sm font-semibold"><span className="flex min-w-0 items-center gap-2"><Users className="h-4 w-4 shrink-0 text-[#f6d77c]" /><span className="truncate">{name}</span></span><span className="shrink-0 text-[#f6d77c]">+</span></span><span className="mt-2 inline-flex items-center gap-1 rounded-lg border border-white/20 px-2 py-1 text-xs text-white/80"><Plus className="h-3 w-3" /> Participar</span></Link>;
}

const bannerSlides = [
  { label: "Destaque", title: "Ganha com as tuas referências", description: "Partilha oportunidades e acompanha as tuas recompensas.", image: publicPath("/assets/banners/banner-referencias.webp"), accent: "bg-[#f5c84b]" },
  { label: "Anúncio", title: "Define o teu próximo objetivo", description: "Escolhe um desafio e transforma a tua ideia em resultado.", image: publicPath("/assets/banners/banner-objetivo.webp"), accent: "bg-[#8ee6d0]" },
  { label: "Destaque", title: "Não percas novos desafios", description: "Activa as notificações e acompanha as oportunidades.", image: publicPath("/assets/banners/banner-notificacoes.webp"), accent: "bg-[#ffb36c]" },
];

function AnnouncementBanner() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setActive((current) => (current + 1) % bannerSlides.length), 5000);
    return () => window.clearInterval(timer);
  }, []);
  const slide = bannerSlides[active];
  return <section aria-label="Anúncios e destaques" className="banner-rotator">
    <link rel="preload" as="image" href={bannerSlides[0].image} />
    <div className="relative aspect-[16/7] min-h-[8.5rem] overflow-hidden rounded-[1.35rem] bg-[#2b115b] p-4 shadow-lg sm:min-h-[11rem] sm:p-7 md:aspect-[16/5]">
      <img src={slide.image} alt="" className="banner-image" aria-hidden="true" loading={active === 0 ? "eager" : "lazy"} decoding="async" fetchPriority={active === 0 ? "high" : "auto"} />
      <div className="banner-image-shade" aria-hidden="true" />
      <div className="relative z-10 flex h-full min-h-[6.8rem] items-center justify-between gap-4 sm:min-h-[8.6rem]"><div className="banner-copy flex max-w-[68%] flex-col items-start gap-2 sm:max-w-[54%] sm:gap-3"><span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[.16em] text-white shadow-lg backdrop-blur-sm sm:text-xs"><Megaphone className="h-3.5 w-3.5" />{slide.label}</span><h3 className="text-base font-extrabold leading-tight text-white drop-shadow-sm sm:text-2xl">{slide.title}</h3><p className="hidden text-xs leading-5 text-white/80 sm:block sm:text-sm">{slide.description}</p><span className={`h-1.5 w-16 rounded-full ${slide.accent} shadow-[0_0_18px_rgba(255,255,255,.35)] sm:w-24`} /></div></div>
    </div>
    <div className="mt-3 flex justify-center gap-2" aria-label={`Slide ${active + 1} de ${bannerSlides.length}`}>{bannerSlides.map((item, index) => <button key={`${item.label}-${index}`} type="button" onClick={() => setActive(index)} aria-label={`Mostrar ${item.label.toLowerCase()} ${index + 1}`} aria-current={active === index ? "true" : undefined} className={`h-2.5 w-2.5 rounded-full border transition ${active === index ? "border-brand bg-brand" : "border-[#c9b2dd] bg-transparent"}`} />)}</div>
  </section>;
}
