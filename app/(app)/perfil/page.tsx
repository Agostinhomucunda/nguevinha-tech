"use client";
import { useEffect, useState } from "react";
import { Award, BriefcaseBusiness, Medal, Trophy, Zap } from "lucide-react";
import { Card, Skeleton } from "@/components/ui";
import { ProfileView } from "@/features/ProfileView";
import { useAuth } from "@/lib/auth";
import { library, winners } from "@/lib/mock";
import { getOwnProfile } from "@/services/profiles";
import type { Person } from "@/types";

function ProfileHighlights({ p }: { p: Person }) {
  const results = winners.filter((w) => w.name === p.name && w.consent);
  const work = library.filter((item) => item.author === p.name && item.authorized && item.moderated);
  const metrics = [
    { label: "Desafios", value: results.length, icon: Trophy },
    { label: "Medalhas", value: p.badges.length, icon: Medal },
    { label: "XP", value: p.xp.toLocaleString("pt-AO"), icon: Zap },
  ];
  return <div className="mt-4 space-y-4">
    <section aria-label="Estatísticas do perfil" className="grid grid-cols-3 gap-2 sm:gap-3">{metrics.map(({ label, value, icon: Icon }) => <Card key={label} className="flex min-w-0 items-center gap-2 p-3 sm:gap-3 sm:p-4"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand sm:h-10 sm:w-10"><Icon className="h-4 w-4 sm:h-5 sm:w-5" /></span><div className="min-w-0"><p className="truncate text-base font-bold text-brand-dark sm:text-xl">{value}</p><p className="text-[10px] text-muted sm:text-xs">{label}</p></div></Card>)}</section>
    <Card className="overflow-hidden p-0"><div className="relative h-24 bg-gradient-to-r from-brand-dark via-brand to-[#70B89B] sm:h-32"><div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "18px 18px" }} /><div className="absolute bottom-3 left-4 flex items-center gap-2 text-white"><Award className="h-4 w-4" /><span className="text-xs font-semibold">Perfil de {p.area}</span></div></div></Card>
    <Card><div className="flex items-center gap-2"><BriefcaseBusiness className="h-5 w-5 text-brand" /><h2 className="font-semibold text-brand-dark">Portfólio</h2></div><p className="mt-1 text-xs text-muted">Trabalhos autorizados e moderados publicados na biblioteca.</p>{work.length ? <div className="mt-3 grid grid-cols-3 gap-2">{work.map((item) => <article key={item.id} className="min-w-0 rounded-xl border border-line bg-brand-soft/40 p-2 sm:p-3"><span className="line-clamp-2 text-[9px] font-medium uppercase tracking-wide text-brand sm:text-[10px]">{item.kind} · {item.edition}</span><h3 className="mt-1 line-clamp-2 text-[10px] font-semibold text-brand-dark sm:text-sm">{item.title}</h3></article>)}</div> : <p className="mt-3 rounded-xl bg-gray-50 p-3 text-xs text-muted">Ainda não há trabalhos autorizados na biblioteca.</p>}</Card>
  </div>;
}

export default function Page() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Person | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }
    void getOwnProfile(user.id)
      .then(setProfile)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Não foi possível carregar o perfil."));
  }, [user]);

  if (error) return <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>;
  if (!profile) return <div className="space-y-4" role="status" aria-label="A carregar o teu perfil"><span className="sr-only">A carregar o teu perfil…</span><Skeleton className="h-28 w-full sm:h-40" /><div className="grid grid-cols-3 gap-2"><Skeleton className="h-24" /><Skeleton className="h-24" /><Skeleton className="h-24" /></div><Skeleton className="h-40 w-full" /></div>;
  return <><ProfileView p={profile} own /><ProfileHighlights p={profile} /></>;
}
