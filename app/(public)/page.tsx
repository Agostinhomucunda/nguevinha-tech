"use client";
import Link from "next/link";
import { ArrowRight, Compass, Medal, Send, Trophy, UserPlus, Users } from "lucide-react";
import { ChallengeCard, CoverBand } from "@/components/ChallengeCard";
import { Mascot } from "@/components/Mascot";
import { Badge, Button, Card, DemoTag } from "@/components/ui";
import { categories, challenges, communities, people, sponsors, winners } from "@/lib/mock";
import { timeLeftLabel } from "@/lib/domain";
import { useAuth } from "@/lib/auth";

const steps = [
  { icon: <UserPlus className="h-5 w-5" />, t: "Cria o teu perfil", d: "Diz-nos os teus interesses, competências e objetivos." },
  { icon: <Compass className="h-5 w-5" />, t: "Escolhe um desafio", d: "Participa gratuitamente, sozinho ou em equipa." },
  { icon: <Send className="h-5 w-5" />, t: "Submete o teu trabalho", d: "Entrega dentro do prazo e recebe avaliação justificada." },
  { icon: <Medal className="h-5 w-5" />, t: "Ganha e cresce", d: "Prémios, portfólio, conquistas e novas ligações." },
];

export default function Landing() {
  const { user, ready } = useAuth();
  const showPersonalSections = ready && !!user;
  const featured = challenges.find((c) => c.featured)!;
  const running = challenges.filter((c) => c.status === "aberto").slice(0, 3);
  return (
    <>
      <section className="bg-gradient-to-br from-brand-deep via-brand-dark to-brand text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-14 lg:grid-cols-2">
          <div>
            <Badge tone="gold">Participação gratuita · Prémios financiados</Badge>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl">Descobre pessoas. <span className="text-gold">Mostra o teu talento.</span> Vai mais longe.</h1>
            <p className="mt-4 max-w-xl text-white/80">A NguevinhaTech é a plataforma angolana de desafios e comunidades onde encontras pessoas com os mesmos interesses, constróis portfólio e crias novas oportunidades.</p>
            <div className="mt-6 flex flex-wrap gap-3"><Button href="/criar-conta" variant="gold">Criar conta grátis</Button><Button href="/desafios" variant="outline" className="!border-white !bg-transparent !text-white hover:!bg-white/10">Ver desafios</Button></div>
            <dl className="mt-8 grid max-w-md grid-cols-3 gap-4 text-center"><Stat n="5" l="desafios" /><Stat n="3 100+" l="membros (demo)" /><Stat n="5" l="comunidades" /></dl>
          </div>
          <div className="flex justify-center"><Mascot pose="celular" className="h-72 w-auto drop-shadow-2xl sm:h-96" /></div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="shine-card overflow-hidden rounded-card border border-line bg-white shadow-card md:grid md:grid-cols-[1fr_auto]">
          <div>
            <CoverBand style={featured.cover} label="Desafio em destaque" className="h-16" />
            <div className="p-6">
              <div className="mb-2 flex gap-2"><Badge tone="ok">Aberto</Badge><DemoTag /></div>
              <h2 className="text-2xl font-bold text-brand-dark">{featured.title}</h2>
              <p className="mt-2 max-w-2xl text-muted">{featured.summary}</p>
              <p className="mt-3 text-sm">Termina em <strong>{timeLeftLabel(featured.deadline)}</strong> · {featured.participants} participantes · 1.º lugar <strong>{featured.prizes.first}</strong></p>
              <div className="mt-4 flex gap-2"><Button href={`/desafios/${featured.id}`} variant="gold">Participar</Button><Button href={`/desafios/${featured.id}`} variant="outline">Saber mais</Button></div>
            </div>
          </div>
          <div className="hidden items-end bg-brand-soft px-6 md:flex"><Mascot pose="apontando" className="h-56 w-auto" /></div>
        </div>
      </section>

      <Section title="Desafios em curso" link={["/desafios", "Ver todos"]}>
        <div className="grid grid-cols-3 items-stretch gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">{running.map((c) => <ChallengeCard key={c.id} c={c} compactMobile />)}</div>
      </Section>

      <Section title="Categorias">
        <div className="flex flex-wrap gap-3">{categories.map((c) => <Link key={c} href={`/desafios?categoria=${encodeURIComponent(c)}`} className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-medium shadow-card hover:border-brand hover:text-brand">{c}</Link>)}</div>
      </Section>

      {showPersonalSections && <Section title="Pessoas recomendadas" link={["/pessoas", "Descobrir pessoas"]}>
        <div className="grid grid-cols-3 items-stretch gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {people.slice(0, 4).map((p) => (
            <Card key={p.id} className="min-w-0 p-2 sm:p-5"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-white sm:h-12 sm:w-12 sm:text-lg">{p.name[0]}</div><h3 className="mt-2 truncate text-[10px] font-semibold sm:mt-3 sm:text-base">{p.name}</h3><p className="truncate text-[9px] text-muted sm:text-sm">{p.area} · {p.location}</p><Link href={`/perfil/${p.id}`} className="mt-2 inline-flex items-center gap-1 text-[9px] font-medium text-brand sm:mt-3 sm:text-sm">Ver perfil <ArrowRight className="h-4 w-4" /></Link></Card>
          ))}
        </div>
      </Section>}

      {showPersonalSections && <Section title="Comunidades" link={["/comunidades", "Explorar comunidades"]}>
        <div className="grid grid-cols-3 items-stretch gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {communities.slice(0, 3).map((c) => (
            <Card key={c.id} className="min-w-0 p-2 sm:p-5"><div className="flex items-center gap-1 text-brand"><Users className="h-3 w-3 shrink-0 sm:h-5 sm:w-5" /><span className="truncate text-[9px] sm:text-sm">{c.members} membros</span></div><h3 className="mt-2 truncate text-[10px] font-semibold sm:text-base">{c.name}</h3><p className="mt-1 text-[9px] leading-3 text-muted sm:text-sm sm:leading-5">{c.description}</p><Link href={`/comunidades/${c.id}`} className="mt-2 inline-block text-[9px] font-medium text-brand sm:mt-3 sm:text-sm">Entrar</Link></Card>
          ))}
        </div>
      </Section>}

      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid items-center gap-6 rounded-card bg-brand-deep p-8 text-white md:grid-cols-[auto_1fr]">
          <Mascot pose="trofeu" className="mx-auto h-48 w-auto" />
          <div>
            <h2 className="text-2xl font-bold">Vencedores recentes</h2>
            <ul className="mt-3 space-y-2 text-sm text-white/85">{winners.filter((w) => w.place === 1 && w.consent).slice(0, 3).map((w) => <li key={w.id} className="flex items-center gap-2"><Trophy className="h-4 w-4 shrink-0 text-gold" aria-hidden /><strong>{w.name}</strong><span>— {w.challenge} ({w.edition})</span></li>)}</ul>
            <Button href="/hall-da-fama" variant="gold" className="mt-4">Visitar o Hall da Fama</Button>
          </div>
        </div>
      </section>

      <Section title="Como funciona" link={["/sobre", "Saber mais"]}>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{steps.map((s, i) => <li key={s.t}><Card className="h-full"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-brand">{s.icon}</div><p className="mt-3 text-xs font-semibold text-gold-hover">Passo {i + 1}</p><h3 className="font-semibold">{s.t}</h3><p className="mt-1 text-sm text-muted">{s.d}</p></Card></li>)}</ol>
      </Section>

      <Section title="Parceiros e patrocinadores" link={["/patrocinadores", "Propor um desafio"]}>
        <div className="flex flex-wrap gap-3">{sponsors.map((s) => <div key={s.id} className="rounded-xl border border-line bg-white px-6 py-3 text-sm font-semibold text-brand-dark">{s.name} <span className="font-normal text-muted">(demo)</span></div>)}</div>
      </Section>
    </>
  );
}

function Stat({ n, l }: { n: string; l: string }) { return <div><dt className="sr-only">{l}</dt><dd><span className="block text-2xl font-extrabold text-gold">{n}</span><span className="text-xs text-white/70">{l}</span></dd></div>; }
function Section({ title, link, children }: { title: string; link?: [string, string]; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-5 flex items-end justify-between"><h2 className="text-2xl font-bold text-brand-dark">{title}</h2>{link && <Link href={link[0]} className="text-sm font-medium text-brand hover:underline">{link[1]} →</Link>}</div>
      {children}
    </section>
  );
}
