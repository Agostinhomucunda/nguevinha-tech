import Link from "next/link";
import { Award, Clock, Medal, Trophy, Users } from "lucide-react";
import type { Challenge } from "@/types";
import { Badge, DemoTag } from "./ui";
import { statusLabels, timeLeftLabel } from "@/lib/domain";

const cx = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(" ");

export function CoverBand({ style, label, className }: { style: Challenge["cover"]; label?: string; className?: string }) {
  const bg = style === "stripes" ? "pattern-stripes text-brand-deep" : style === "dots" ? "bg-brand pattern-dots text-white" : style === "rings" ? "bg-brand-dark pattern-dots text-white" : "bg-brand-deep text-white";
  return <div className={cx("relative flex items-end justify-between overflow-hidden rounded-t-card p-3", bg, className)}><div className="absolute -right-4 -top-8 h-28 w-28 rounded-full border-[12px] border-white/15" /><div className="absolute right-8 top-4 h-12 w-12 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm" /><div className="relative z-10">{label && <span className="rounded-full bg-white/90 px-2 py-0.5 text-xs font-medium text-brand-dark">{label}</span>}</div><Trophy className="relative z-10 h-9 w-9 text-white/80" aria-hidden /></div>;
}

export function ChallengeCard({ c }: { c: Challenge }) {
  const open = c.status === "aberto";
  return (
    <Link href={`/desafios/${c.id}`} className="group flex flex-col overflow-hidden rounded-card border border-white/70 bg-white/75 shadow-card backdrop-blur-md transition-all hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl">
      <CoverBand style={c.cover} label={c.category} className="h-20" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap gap-1.5"><Badge tone={open ? "ok" : "gray"}>{statusLabels[c.status]}</Badge><Badge tone="brand">{c.level}</Badge><DemoTag /></div>
        <h3 className="font-semibold leading-snug text-brand-dark group-hover:text-brand">{c.title}</h3>
        <p className="line-clamp-2 text-sm text-muted">{c.summary}</p>
        <div className="mt-auto flex items-center justify-between pt-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />{c.participants}</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{open ? timeLeftLabel(c.deadline) : "—"}</span>
        </div>
        <div className="mt-1 grid grid-cols-3 gap-1.5 rounded-xl border border-brand/10 bg-brand-soft/70 p-2 text-center"><Prize icon={<Trophy className="h-3.5 w-3.5" />} label="1.º" value={c.prizes.first} tone="text-gold-hover" /><Prize icon={<Medal className="h-3.5 w-3.5" />} label="2.º" value={c.prizes.second} tone="text-brand" /><Prize icon={<Award className="h-3.5 w-3.5" />} label="3.º" value={c.prizes.third} tone="text-muted" /></div>
        <p className="text-xs font-semibold text-brand">Ver detalhes completos →</p>
      </div>
    </Link>
  );
}

function Prize({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone: string }) {
  return <div className="min-w-0"><div className={cx("mx-auto mb-0.5 flex w-fit items-center gap-1", tone)}>{icon}<span className="text-[10px] font-semibold">{label}</span></div><p className="truncate text-[11px] font-bold text-brand-dark" title={value}>{value}</p></div>;
}
