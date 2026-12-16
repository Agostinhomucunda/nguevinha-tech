"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, Copy, Gift, Info, Share2, Sparkles, Users, WalletCards } from "lucide-react";
import { Button, Card, Badge } from "@/components/ui";
import { publicPath } from "@/lib/paths";

const rewards = [
  { title: "Convite aceite", description: "Quando a pessoa entra através do teu convite.", points: "+50 pts", tone: "brand" as const },
  { title: "Participação confirmada", description: "Quando o teu convidado participa num desafio.", points: "+100 pts", tone: "gold" as const },
  { title: "Prémio conquistado", description: "10% do prémio líquido do convidado, após validação.", points: "10%", tone: "ok" as const },
];

export default function ReferralsPage() {
  const [copied, setCopied] = useState(false);
  const inviteLink = "nguevinha.tech/r/DAVID10";
  const copyInvite = async () => {
    try { await navigator.clipboard.writeText(`https://${inviteLink}`); } catch { /* fallback visual for restricted browsers */ }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex items-center gap-3"><Link href="/dashboard" aria-label="Voltar ao início" className="rounded-lg p-2 text-brand hover:bg-brand-soft"><ArrowLeft className="h-5 w-5" /></Link><div><p className="text-sm text-muted">Carteira de recompensas</p><h1 className="text-2xl font-bold text-brand-dark sm:text-3xl">Convites que valem</h1></div></div>

      <section className="referral-hero relative overflow-hidden rounded-card border border-[#d1b4f3] p-5 text-white shadow-xl sm:p-7">
        <div className="referral-hero-glow absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#f4b900]/20 blur-3xl" aria-hidden="true" />
        <div className="relative z-10 grid items-center gap-5 md:grid-cols-[1fr_190px]">
          <div><div className="flex items-center gap-2"><WalletCards className="h-5 w-5 text-[#ffe18a]" /><span className="text-sm font-semibold text-[#ffe18a]">A tua carteira de convites</span></div><h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">0 Kz</h2><p className="mt-1 text-sm text-white/70">Saldo disponível para levantamento</p><div className="mt-5 flex flex-wrap gap-2"><div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2"><p className="text-xs text-white/60">Pontos acumulados</p><strong>0 pts</strong></div><div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2"><p className="text-xs text-white/60">Convidados ativos</p><strong>0</strong></div></div></div>
          <div className="flex justify-center"><img src={publicPath("/assets/referrals/wallet.png")} alt="Carteira ilustrada" className="referral-art referral-wallet-art mix-blend-multiply" /></div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
        <Card className="relative overflow-hidden border-brand/20 bg-gradient-to-br from-white to-brand-soft/70"><img src={publicPath("/assets/referrals/money-bag.png")} alt="" aria-hidden="true" className="referral-watermark absolute -right-5 -top-7 h-32 w-32 mix-blend-multiply opacity-40" /><div className="relative"><div className="flex items-center gap-2"><Gift className="h-5 w-5 text-brand" /><h2 className="font-bold text-brand-dark">O teu convite</h2></div><p className="mt-1 text-sm text-muted">Partilha este código e acompanha as recompensas geradas pelos teus convidados.</p><div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-brand/20 bg-white px-4 py-3"><code className="font-bold tracking-wide text-brand-dark">{inviteLink}</code><button type="button" onClick={copyInvite} className="rounded-lg p-2 text-brand hover:bg-brand-soft" aria-label="Copiar link de convite">{copied ? <Check className="h-5 w-5 text-ok" /> : <Copy className="h-5 w-5" />}</button></div><div className="mt-3 flex flex-wrap gap-2"><Button onClick={copyInvite} variant="gold" size="sm"><Share2 className="h-4 w-4" /> {copied ? "Copiado" : "Copiar convite"}</Button><Button variant="outline" size="sm"><ArrowUpRight className="h-4 w-4" /> Partilhar</Button></div></div></Card>
        <Card className="border-line"><div className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-gold-hover" /><h2 className="font-bold text-brand-dark">Como podes ganhar</h2></div><div className="mt-4 space-y-3">{rewards.map((reward) => <div key={reward.title} className="flex items-start gap-3"><span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand"><Check className="h-4 w-4" /></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{reward.title}</p><p className="text-xs text-muted">{reward.description}</p></div><Badge tone={reward.tone}>{reward.points}</Badge></div>)}</div></Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Card><div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><Users className="h-5 w-5 text-brand" /><h2 className="font-bold text-brand-dark">Os teus convidados</h2></div><span className="text-sm text-muted">0 pessoas</span></div><div className="mt-5 rounded-xl bg-page p-5 text-center"><Users className="mx-auto h-8 w-8 text-brand/50" /><p className="mt-2 text-sm font-semibold">Ainda não tens convidados</p><p className="mt-1 text-xs text-muted">Partilha o teu convite para começares a construir a tua rede.</p></div></Card>
        <Card><div className="flex items-center gap-2"><Info className="h-5 w-5 text-brand" /><h2 className="font-bold text-brand-dark">Regras da carteira</h2></div><ul className="mt-4 space-y-2 text-sm text-muted"><li>• A recompensa de 10% é calculada sobre o prémio líquido validado.</li><li>• Pontos de participação podem ser trocados por saldo quando atingires o mínimo de levantamento.</li><li>• Os valores ficam pendentes até os resultados do desafio serem confirmados.</li><li>• Não há recompensa por auto-convites ou contas duplicadas.</li></ul></Card>
      </section>

      <Card><div className="flex items-center justify-between"><h2 className="font-bold text-brand-dark">Atividade da carteira</h2><span className="text-xs text-muted">Mais recentes</span></div><div className="mt-4 rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">A tua atividade de convites aparecerá aqui.</div></Card>
    </div>
  );
}
