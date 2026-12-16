"use client";
import Link from "next/link";
import { Award, CalendarDays, CheckCircle2, Clock, Medal, Trophy, Users, X } from "lucide-react";
import { useState } from "react";
import type { Challenge } from "@/types";
import { useAuth } from "@/lib/auth";
import { Badge, Button, DemoTag } from "./ui";
import { isOpenForSubmission, statusLabels, timeLeftLabel } from "@/lib/domain";

const cx = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(" ");

export function CoverBand({ style, label, className, compact = false }: { style: Challenge["cover"]; label?: string; className?: string; compact?: boolean }) {
  const bg = style === "stripes" ? "pattern-stripes text-brand-deep" : style === "dots" ? "bg-brand pattern-dots text-white" : style === "rings" ? "bg-brand-dark pattern-dots text-white" : "bg-brand-deep text-white";
  return <div className={cx("relative flex items-end justify-between overflow-hidden rounded-t-card p-3", bg, className)}><div className="absolute -right-4 -top-8 h-28 w-28 rounded-full border-[12px] border-white/15" /><div className="absolute right-8 top-4 h-12 w-12 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm" /><div className="relative z-10 min-w-0">{label && <span className={`block max-w-full truncate rounded-full bg-white/90 font-medium text-brand-dark ${compact ? "px-1.5 py-0 text-[9px] sm:px-2 sm:py-0.5 sm:text-xs" : "px-2 py-0.5 text-xs"}`}>{label}</span>}</div><Trophy className="relative z-10 h-9 w-9 text-white/80" aria-hidden /></div>;
}

export function ChallengeCard({ c, compactMobile = false, demo = c.demo ?? true }: { c: Challenge; compactMobile?: boolean; demo?: boolean }) {
  const open = isOpenForSubmission(c);
  const [expanded, setExpanded] = useState(false);
  const { user } = useAuth();
  const participateHref = user ? `/desafios/${c.id}/participar` : `/entrar?next=${encodeURIComponent(`/desafios/${c.id}/participar`)}`;
  const toggle = () => setExpanded((value) => !value);
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggle(); } };
  return (
    <>
      <div role="button" tabIndex={0} onClick={toggle} onKeyDown={onKeyDown} aria-label={`Abrir informações sobre ${c.title}`} className={`shine-card group flex cursor-pointer flex-col overflow-hidden rounded-card border border-white/70 bg-white/75 shadow-card backdrop-blur-md transition-all hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl ${compactMobile ? "min-w-0" : ""}`}>
      <CoverBand style={c.cover} label={c.category} compact={compactMobile} className={compactMobile ? "h-12 rounded-t-card p-2 sm:h-20 sm:p-3" : "h-20"} />
      <div className={compactMobile ? "flex flex-1 flex-col gap-1.5 p-2 sm:gap-2 sm:p-4" : "flex flex-1 flex-col gap-2 p-4"}>
        <div className={`flex flex-wrap gap-1.5 ${compactMobile ? "[&>span]:px-1.5 [&>span]:text-[9px]" : ""}`}><Badge tone={open ? "ok" : "gray"}>{open ? statusLabels[c.status] : c.status === "aberto" ? "Prazo terminado" : statusLabels[c.status]}</Badge><Badge tone="brand">{c.level}</Badge>{demo && (compactMobile ? <><span aria-label="Conteúdo de demonstração" className="rounded-full bg-[#FFF3CC] px-1.5 py-0 text-[9px] font-medium text-[#7A5A00] sm:hidden">Demo</span><span className="hidden sm:inline-flex"><DemoTag /></span></> : <DemoTag />)}</div>
        <h3 className={`${compactMobile ? "line-clamp-2 text-[11px] sm:text-base" : "text-base"} font-semibold leading-snug text-brand-dark group-hover:text-brand`}>{c.title}</h3>
        <p className={`line-clamp-2 text-sm text-muted ${compactMobile ? "hidden sm:block" : ""}`}>{c.summary}</p>
        <div className={`${compactMobile ? "mt-auto flex-col items-start gap-1 pt-1 text-[10px] sm:flex-row sm:items-center sm:justify-between sm:pt-2 sm:text-xs" : "mt-auto flex items-center justify-between pt-2 text-xs"} flex text-muted`}>
          <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />{c.participants}</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{open ? timeLeftLabel(c.deadline) : "—"}</span>
        </div>
        <div className={`mt-1 grid grid-cols-3 gap-1 rounded-xl border border-brand/10 bg-brand-soft/70 text-center ${compactMobile ? "p-1 sm:gap-1.5 sm:p-2" : "gap-1.5 p-2"}`}><Prize icon={<Trophy className="h-3.5 w-3.5" />} label="1.º" value={c.prizes.first} tone="text-gold-hover" /><Prize icon={<Medal className="h-3.5 w-3.5" />} label="2.º" value={c.prizes.second} tone="text-brand" /><Prize icon={<Award className="h-3.5 w-3.5" />} label="3.º" value={c.prizes.third} tone="text-muted" /></div>
        <Button variant="gold" size="sm" className="mt-1 w-full px-1 text-[10px] sm:px-3 sm:text-sm" aria-label={`Abrir detalhes de ${c.title}`} onClick={(event) => { event.stopPropagation(); setExpanded(true); }}>{compactMobile ? <><span className="sm:hidden">Ver</span><span className="hidden sm:inline">Participar</span></> : "Participar"}</Button>
      </div>
      </div>
      {expanded && <ChallengeModal challenge={c} open={open} user={!!user} participateHref={participateHref} onClose={() => setExpanded(false)} />}
    </>
  );
}

function ChallengeModal({ challenge, open, user, participateHref, onClose }: { challenge: Challenge; open: boolean; user: boolean; participateHref: string; onClose: () => void }) {
  return <div className="fixed inset-0 z-[80] flex items-center justify-center bg-brand-deep/60 p-3 backdrop-blur-sm sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div role="dialog" aria-modal="true" aria-labelledby={`challenge-${challenge.id}`} className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[1.75rem] border border-white/60 bg-white/95 shadow-2xl backdrop-blur-xl">
      <div className="relative overflow-hidden bg-brand-deep p-5 text-white sm:p-7"><CoverBand style={challenge.cover} label={challenge.category} className="absolute inset-0 h-full rounded-none opacity-80" /><div className="relative z-10 flex items-start justify-between gap-4"><div><Badge tone="gold">{open ? statusLabels[challenge.status] : challenge.status === "aberto" ? "Prazo terminado" : statusLabels[challenge.status]}</Badge><h2 id={`challenge-${challenge.id}`} className="mt-3 text-2xl font-bold sm:text-3xl">{challenge.title}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-white/80">{challenge.description || challenge.summary}</p></div><button type="button" onClick={onClose} aria-label="Fechar informações do desafio" className="rounded-full bg-white/15 p-2 text-white hover:bg-white/25"><X className="h-5 w-5" /></button></div></div>
      <div className="space-y-5 p-5 sm:p-7"><div className="grid gap-3 sm:grid-cols-3"><Info icon={<CalendarDays className="h-4 w-4" />} label="Prazo" value={timeLeftLabel(challenge.deadline)} /><Info icon={<Users className="h-4 w-4" />} label="Participantes" value={`${challenge.participants}`} /><Info icon={<CheckCircle2 className="h-4 w-4" />} label="Modalidade" value={challenge.mode === "ambos" ? "Individual ou equipa" : challenge.mode === "equipa" ? "Equipas" : "Individual"} /></div>
        <div><h3 className="mb-3 text-lg font-bold text-brand-dark">Prémios</h3><div className="grid gap-2 sm:grid-cols-3"><PrizeDetail icon={<Trophy className="h-5 w-5" />} label="1.º lugar" value={challenge.prizes.first} tone="gold" /><PrizeDetail icon={<Medal className="h-5 w-5" />} label="2.º lugar" value={challenge.prizes.second} tone="brand" /><PrizeDetail icon={<Award className="h-5 w-5" />} label="3.º lugar" value={challenge.prizes.third} tone="gray" /></div></div>
        <div className="grid gap-5 sm:grid-cols-2"><InfoBlock title="O que vais entregar" items={challenge.deliverables.slice(0, 4)} /><InfoBlock title="Como será avaliado" items={challenge.criteria.slice(0, 4).map((criterion) => `${criterion.name} · ${criterion.weight}%`)} /></div>
        <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">{!user && open && <Link href={`/criar-conta?next=${encodeURIComponent(`/desafios/${challenge.id}/participar`)}`} onClick={onClose} className="text-center text-sm font-medium text-brand hover:underline">Ainda não tens conta? Criar conta</Link>}<Button href={open ? participateHref : `/desafios/${challenge.id}`} variant={open ? "gold" : "outline"} onClick={onClose} className="w-full sm:w-auto">{open ? "Participar" : "Ver desafio"}</Button></div>
      </div>
    </div>
  </div>;
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) { return <div className="flex items-center gap-3 rounded-xl border border-line bg-page/70 p-3"><span className="text-brand">{icon}</span><div><p className="text-xs text-muted">{label}</p><p className="text-sm font-semibold text-brand-dark">{value}</p></div></div>; }
function InfoBlock({ title, items }: { title: string; items: string[] }) { return <div><h3 className="mb-2 font-semibold text-brand-dark">{title}</h3>{items.length ? <ul className="space-y-2 text-sm text-muted">{items.map((item) => <li key={item} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ok" />{item}</li>)}</ul> : <p className="text-sm text-muted">Informação a definir.</p>}</div>; }
function PrizeDetail({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone: "gold" | "brand" | "gray" }) { const styles = { gold: "border-gold/40 bg-[#FFF8DE] text-gold-hover", brand: "border-brand/20 bg-brand-soft text-brand", gray: "border-line bg-page text-muted" }; return <div className={`rounded-2xl border p-4 ${styles[tone]}`}><div className="flex items-center gap-2">{icon}<span className="text-sm font-semibold">{label}</span></div><p className="mt-2 text-lg font-bold text-brand-dark">{value}</p></div>; }

function Prize({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone: string }) {
  return <div className="min-w-0"><div className={cx("mx-auto mb-0.5 flex w-fit items-center gap-1", tone)}>{icon}<span className="text-[10px] font-semibold">{label}</span></div><p className="truncate text-[11px] font-bold text-brand-dark" title={value}>{value}</p></div>;
}
