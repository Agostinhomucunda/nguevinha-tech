import type { ReactNode } from "react";
import { Mascot, type Pose } from "./Mascot";
import { Card } from "./ui";

export function AuthCard({ title, subtitle, children, pose = "apontando" }: { title: string; subtitle?: string; children: ReactNode; pose?: Pose }) {
  return (
    <div className="mx-auto grid max-w-5xl items-stretch gap-0 overflow-hidden rounded-[2rem] border border-line bg-white shadow-xl md:grid-cols-[1.05fr_.95fr]">
      <Card className="rounded-none border-0 p-6 shadow-none sm:p-9">
        <div className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-brand">NguevinhaTech</p><h1 className="text-2xl font-bold text-brand-dark sm:text-3xl">{title}</h1>{subtitle && <p className="mt-2 text-sm leading-6 text-muted">{subtitle}</p>}</div>
        {children}
      </Card>
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-deep via-brand to-[#9d55e9] p-8 text-white md:flex md:flex-col md:items-center md:justify-center">
        <div className="pattern-dots absolute inset-0 opacity-30" />
        <div className="relative z-10 text-center"><p className="text-lg font-semibold">Entra na comunidade que está a criar oportunidades.</p><p className="mt-2 text-sm leading-6 text-white/75">Participa em desafios, mostra o teu trabalho e encontra pessoas com os mesmos interesses.</p><Mascot pose={pose} className="mx-auto mt-5 h-64 w-auto" /></div>
      </div>
    </div>
  );
}
