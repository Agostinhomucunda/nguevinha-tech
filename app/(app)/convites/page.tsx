"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, Gift, Info, LockKeyhole, Share2, Sparkles, Users, WalletCards } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { publicPath } from "@/lib/paths";

const tiers = [
  { step: "01", title: "Convite aceite", description: "O teu convidado cria uma conta pelo teu link.", reward: "+50 pts", className: "referral-tier-violet" },
  { step: "02", title: "Primeira participação", description: "A pessoa entra num desafio e confirma a participação.", reward: "+100 pts", className: "referral-tier-blue" },
  { step: "03", title: "Prémio conquistado", description: "Quando o resultado é validado, recebes a tua parte.", reward: "10% do prémio", className: "referral-tier-gold" },
];

export default function ReferralsPage() {
  const [copied, setCopied] = useState(false);
  const inviteLink = "nguevinha.tech/r/DAVID10";
  const copyInvite = async () => {
    try { await navigator.clipboard.writeText(`https://${inviteLink}`); } catch { /* clipboard may be unavailable in preview */ }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><Link href="/dashboard" aria-label="Voltar ao início" className="rounded-xl border border-line bg-white p-2.5 text-brand shadow-sm hover:bg-brand-soft"><ArrowLeft className="h-5 w-5" /></Link><div><p className="text-xs font-bold uppercase tracking-[.18em] text-brand">Referral Club</p><h1 className="text-2xl font-extrabold text-brand-dark sm:text-3xl">A tua carteira</h1></div></div><Badge tone="gold"><Sparkles className="mr-1 h-3.5 w-3.5" /> Membro Premium</Badge></div>

      <section className="referral-premium-hero relative overflow-hidden rounded-[1.75rem] border border-[#b892e5]/60 p-4 text-white shadow-2xl sm:p-6">
        <div className="referral-orbit referral-orbit-one" aria-hidden="true" /><div className="referral-orbit referral-orbit-two" aria-hidden="true" /><div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#f4b900]/20 blur-3xl" aria-hidden="true" />
        <div className="relative z-10 grid items-center gap-6 lg:grid-cols-[1.15fr_.85fr]">
          <div><div className="flex items-center gap-2 text-sm font-semibold text-[#ffe697]"><WalletCards className="h-5 w-5" /> Saldo de recompensas</div><div className="mt-2 flex items-end gap-3"><span className="text-5xl font-black tracking-tight sm:text-6xl">0</span><span className="mb-2 text-xl font-bold text-[#ffe697]">Kz</span></div><p className="mt-1 text-sm text-white/65">Disponível depois da validação dos prémios</p><div className="mt-6 flex flex-wrap gap-2"><Button variant="gold" size="sm" disabled><LockKeyhole className="h-4 w-4" /> Levantar saldo</Button><Link href="#regras" className="inline-flex items-center gap-2 rounded-btn border border-white/25 bg-white/10 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/20">Como funciona <ArrowRight className="h-4 w-4" /></Link></div></div>
          <div className="referral-wallet-stage"><div className="referral-spark referral-spark-a">✦</div><div className="referral-spark referral-spark-b">✦</div><img src={publicPath("/assets/referrals/wallet-transparent.png")} alt="Carteira 3D de recompensas" className="referral-wallet-large" /><img src={publicPath("/assets/referrals/coin-transparent.png")} alt="Moeda dourada" className="referral-hero-coin" /></div>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-2 sm:gap-4"><StatCard label="Pontos acumulados" value="0" suffix="pts" icon={<Sparkles className="h-4 w-4" />} /><StatCard label="Convidados ativos" value="0" suffix="pessoas" icon={<Users className="h-4 w-4" />} /><StatCard label="Prémios gerados" value="0" suffix="Kz" icon={<Gift className="h-4 w-4" />} /></section>

      <section className="grid gap-5 lg:grid-cols-[1.05fr_.95fr]">
        <Card className="referral-invite-card relative overflow-hidden border-[#d8bdf4] p-5 sm:p-7"><div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-[#f4b900]/15 blur-2xl" /><img src={publicPath("/assets/referrals/money-bag-transparent.png")} alt="" aria-hidden="true" className="referral-invite-art absolute -right-1 top-2 h-28 w-28 object-contain opacity-90" /><div className="relative"><div className="flex items-center gap-2 text-brand"><Gift className="h-5 w-5" /><h2 className="text-lg font-bold text-brand-dark">O teu convite vale mais</h2></div><p className="mt-1 max-w-md text-sm leading-6 text-muted">Cada pessoa que cresce na NguevinhaTech pode fazer a tua carteira crescer também.</p><div className="mt-5 rounded-2xl border border-brand/15 bg-white/90 p-3 shadow-sm"><p className="mb-2 text-[10px] font-bold uppercase tracking-[.16em] text-muted">Link pessoal</p><div className="flex items-center gap-2"><code className="min-w-0 flex-1 truncate text-sm font-bold text-brand-dark sm:text-base">{inviteLink}</code><button type="button" onClick={copyInvite} aria-label="Copiar link de convite" className="rounded-xl bg-brand-soft p-2.5 text-brand hover:bg-brand/15">{copied ? <Check className="h-5 w-5 text-ok" /> : <Copy className="h-5 w-5" />}</button></div></div><div className="mt-3 flex flex-wrap gap-2"><Button onClick={copyInvite} variant="gold" size="sm"><Share2 className="h-4 w-4" /> {copied ? "Copiado" : "Copiar convite"}</Button><Button variant="outline" size="sm"><ArrowUpRight className="h-4 w-4" /> Partilhar</Button></div></div></Card>
        <Card className="border-line bg-white p-5 sm:p-7"><div className="flex items-center justify-between gap-2"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-brand">Progressão</p><h2 className="mt-1 text-lg font-bold text-brand-dark">Constrói a tua rede</h2></div><img src={publicPath("/assets/referrals/cash-stack-transparent.png")} alt="" aria-hidden="true" className="h-16 w-20 object-contain" /></div><div className="mt-5 h-3 overflow-hidden rounded-full bg-brand-soft"><div className="h-full w-0 rounded-full bg-gradient-to-r from-brand to-gold" /></div><div className="mt-2 flex justify-between text-xs text-muted"><span>0 pontos</span><span>Próximo benefício: 500 pts</span></div><div className="mt-5 rounded-xl bg-page p-3 text-sm text-muted"><Info className="mr-1 inline h-4 w-4 text-brand" /> Os pontos ficam guardados e podem ser convertidos quando atingires o mínimo definido.</div></Card>
      </section>

      <section id="regras"><div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-brand">Sistema de recompensas</p><h2 className="mt-1 text-xl font-bold text-brand-dark">Cada etapa conta</h2></div><span className="hidden text-sm text-muted sm:block">Transparente, progressivo e validado</span></div><div className="grid gap-3 md:grid-cols-3">{tiers.map((tier) => <div key={tier.step} className={`referral-tier ${tier.className}`}><div className="flex items-start justify-between"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-sm font-black text-white">{tier.step}</span><span className="rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-bold text-white">{tier.reward}</span></div><h3 className="mt-5 font-bold text-white">{tier.title}</h3><p className="mt-1 text-sm leading-5 text-white/70">{tier.description}</p></div>)}</div></section>

      <section className="grid gap-5 lg:grid-cols-[1fr_.85fr]"><Card><div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><Users className="h-5 w-5 text-brand" /><h2 className="font-bold text-brand-dark">Os teus convidados</h2></div><span className="text-sm text-muted">0 pessoas</span></div><div className="mt-5 rounded-2xl bg-page p-6 text-center"><Users className="mx-auto h-9 w-9 text-brand/40" /><p className="mt-3 font-semibold">Ainda não tens convidados</p><p className="mt-1 text-sm text-muted">Partilha o teu link e começa a acompanhar a tua rede.</p></div></Card><Card><div className="flex items-center gap-2"><Gift className="h-5 w-5 text-gold-hover" /><h2 className="font-bold text-brand-dark">Atividade da carteira</h2></div><div className="mt-5 rounded-2xl border border-dashed border-line p-7 text-center text-sm text-muted">As tuas recompensas aparecerão aqui.</div></Card></section>
    </div>
  );
}

function StatCard({ label, value, suffix, icon }: { label: string; value: string; suffix: string; icon: React.ReactNode }) {
  return <Card className="min-w-0 p-3 sm:p-5"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-soft text-brand sm:h-10 sm:w-10">{icon}</span><p className="mt-3 truncate text-[10px] text-muted sm:text-sm">{label}</p><p className="mt-1 text-lg font-extrabold text-brand-dark sm:text-2xl">{value}<span className="ml-1 text-[10px] font-medium text-muted sm:text-xs">{suffix}</span></p></Card>;
}
