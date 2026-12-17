import type { ReactNode } from "react";
import { Mascot, type Pose } from "./Mascot";
import { Card } from "./ui";

export function AuthCard({ title, subtitle, children, pose = "apontando" }: { title: string; subtitle?: string; children: ReactNode; pose?: Pose }) {
  return (
    <div className="auth-page-shell mx-auto w-full max-w-4xl px-4 py-8 sm:py-12">
      <div className="auth-card-shell grid items-stretch overflow-hidden rounded-[1.35rem] border border-line bg-white shadow-[0_18px_45px_rgba(43,20,75,.12)] md:grid-cols-[1.08fr_.92fr]">
        <Card className="auth-card-form rounded-none border-0 p-5 shadow-none sm:p-8">
          <div className="mb-6"><p className="mb-2 text-[.68rem] font-bold uppercase tracking-[.18em] text-brand">NguevinhaTech</p><h1 className="text-2xl font-bold text-brand-dark sm:text-[1.75rem]">{title}</h1>{subtitle && <p className="mt-2 max-w-sm text-sm leading-6 text-muted">{subtitle}</p>}</div>
          {children}
        </Card>
        <div className="auth-card-aside relative hidden overflow-hidden bg-gradient-to-br from-brand-deep via-brand to-[#9d55e9] p-7 text-white md:flex md:flex-col md:items-center md:justify-center">
          <div className="auth-card-orb auth-card-orb-one" />
          <div className="auth-card-orb auth-card-orb-two" />
          <div className="relative z-10 text-center"><p className="text-lg font-semibold">Participa e mostra o teu talento.</p><p className="mt-2 text-sm leading-6 text-white/75">Desafios, comunidade e oportunidades num só lugar.</p><Mascot pose={pose} className="mx-auto mt-4 h-52 w-auto" /></div>
        </div>
      </div>
    </div>
  );
}
