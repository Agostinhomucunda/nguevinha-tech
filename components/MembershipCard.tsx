import { Award, ChevronRight, Crown, Sparkles, Users, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui";
import { ReferralCoin } from "@/components/ReferralCoin";

type MembershipCardProps = {
  variant: "dashboard" | "profile";
  name: string;
  level?: string;
  xp?: number;
  actions?: ReactNode;
};

export function MembershipCard({ variant, name, level = "Iniciante", xp = 0, actions }: MembershipCardProps) {
  const isDashboard = variant === "dashboard";

  if (isDashboard) {
    return (
      <section aria-label="Membro Premium" className="membership-card membership-card-dashboard shine-card relative overflow-hidden rounded-[1.35rem] border border-[#f3d37b]/70 p-3 text-white shadow-xl sm:p-4">
        <ReferralCoin />
        <div className="membership-grid absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="membership-glow absolute -right-10 -top-16 h-48 w-48 rounded-full bg-[#f6ca54]/25 blur-2xl" aria-hidden="true" />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold sm:text-2xl">{name}</h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#f7df9a]/70 bg-[#8e6830]/60 px-2.5 py-1 text-xs font-bold text-[#ffe9a8] shadow-sm">
                <Crown className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> Premium
              </span>
            </div>
            <p className="mt-1 text-sm text-white/75">{level} Premium · Nível 1</p>
          </div>
          <div className="hidden h-20 w-20 items-center justify-center rounded-full border border-[#f6d67f]/35 bg-[#f6d67f]/10 sm:flex" aria-hidden="true">
            <Sparkles className="h-9 w-9 text-[#ffe28b]" />
          </div>
        </div>
        <div className="relative z-10 mt-3 flex items-center gap-2 text-sm font-semibold">
          <Zap className="h-5 w-5 fill-[#ffd75e] text-[#ffd75e]" aria-hidden="true" />
          <span>{xp.toLocaleString("pt-PT")} XP · {level}</span>
        </div>
        <div className="relative z-10 mt-3 h-2 overflow-hidden rounded-full bg-white/25">
          <div className="h-full w-[24%] rounded-full bg-gradient-to-r from-[#ed4ee2] via-[#a9e7ff] to-[#fbd45d]" />
        </div>
        <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2 text-xs text-white/90">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1"><Users className="h-3.5 w-3.5" aria-hidden="true" /> 0 participações</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1"><Award className="h-3.5 w-3.5" aria-hidden="true" /> 4 desafios abertos</span>
          </div>
          <Button href="/participacoes" variant="gold" size="sm" className="shrink-0"><Crown className="h-4 w-4" aria-hidden="true" /> Ver benefícios <ChevronRight className="h-4 w-4" aria-hidden="true" /></Button>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Perfil Premium" className="membership-card membership-card-profile shine-card relative overflow-hidden rounded-[1.35rem] border border-[#e5c76f]/70 p-4 text-white shadow-xl sm:p-5">
      <ReferralCoin />
      <div className="membership-grid absolute inset-0 opacity-35" aria-hidden="true" />
      <div className="relative z-10 flex flex-wrap items-center gap-4 sm:gap-5">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-[#f6d782]/70 bg-gradient-to-br from-[#7a32ed] to-[#30105f] text-3xl font-bold text-white shadow-[0_0_0_5px_rgba(246,215,130,.15)] sm:h-24 sm:w-24 sm:text-4xl" aria-hidden="true">{name[0]?.toUpperCase() ?? "N"}</div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-bold sm:text-3xl">{name}</h1>
          <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#f7df9a]/70 bg-[#8e6830]/60 px-2.5 py-1 text-xs font-bold text-[#ffe9a8]"><Crown className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> Membro Premium</span>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-white/80"><Zap className="h-4 w-4 text-[#ffe28b]" aria-hidden="true" /> Nível 1 · {xp.toLocaleString("pt-PT")} XP</p>
        </div>
        <div className="w-full sm:w-auto sm:pt-12">{actions ?? <Button href="/definicoes" variant="outline" size="sm" className="border-white/40 bg-white/10 text-white hover:bg-white/20">Editar perfil</Button>}</div>
      </div>
    </section>
  );
}
