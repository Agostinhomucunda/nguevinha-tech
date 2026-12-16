import Link from "next/link";
import { Clock, Users } from "lucide-react";
import type { Challenge } from "@/types";
import { Badge, DemoTag } from "./ui";
import { statusLabels, timeLeftLabel } from "@/lib/domain";

const cx = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(" ");

export function CoverBand({ style, label, className }: { style: Challenge["cover"]; label?: string; className?: string }) {
  const bg = style === "stripes" ? "pattern-stripes text-brand-deep" : style === "dots" ? "bg-brand pattern-dots text-white" : style === "rings" ? "bg-brand-dark pattern-dots text-white" : "bg-brand-deep text-white";
  return <div className={cx("flex items-end rounded-t-card p-3", bg, className)}>{label && <span className="rounded-full bg-white/90 px-2 py-0.5 text-xs font-medium text-brand-dark">{label}</span>}</div>;
}

export function ChallengeCard({ c }: { c: Challenge }) {
  const open = c.status === "aberto";
  return (
    <Link href={`/desafios/${c.id}`} className="group flex flex-col overflow-hidden rounded-card border border-line bg-white shadow-card transition-shadow hover:shadow-lg">
      <CoverBand style={c.cover} label={c.category} className="h-20" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap gap-1.5"><Badge tone={open ? "ok" : "gray"}>{statusLabels[c.status]}</Badge><Badge tone="brand">{c.level}</Badge><DemoTag /></div>
        <h3 className="font-semibold leading-snug text-brand-dark group-hover:text-brand">{c.title}</h3>
        <p className="line-clamp-2 text-sm text-muted">{c.summary}</p>
        <div className="mt-auto flex items-center justify-between pt-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />{c.participants}</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{open ? timeLeftLabel(c.deadline) : "—"}</span>
        </div>
        <p className="text-sm font-semibold text-brand">1.º lugar: {c.prizes.first}</p>
      </div>
    </Link>
  );
}
