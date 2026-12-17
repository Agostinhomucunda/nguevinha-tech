"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, CalendarClock, MapPin } from "lucide-react";
import { Badge, Button, Card, ErrorState, PageHeader, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { demoGet, demoSet } from "@/lib/demoDb";
import { useAsync } from "@/lib/useAsync";
import { listOpportunities } from "@/services/content";
import { useAuth } from "@/lib/auth";

const SAVED_KEY = "saved-opportunities";

export default function Page() {
  const toast = useToast();
  const router = useRouter();
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(listOpportunities, []);
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => { setSaved(demoGet<string[]>(SAVED_KEY, [])); }, []);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;

  const toggleSave = (id: string) => {
    if (!user) { router.replace(`/entrar?next=${encodeURIComponent("/oportunidades")}`); return; }
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    demoSet(SAVED_KEY, next);
    toast(next.includes(id) ? "Oportunidade guardada." : "Oportunidade removida dos guardados.", "info");
  };

  return (
    <>
      <PageHeader title="Oportunidades" subtitle="Estágios, colaborações e formações. Só mostramos entidades verificadas como tal." />
      <div className="grid grid-cols-3 items-stretch gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {data.map((o) => {
          const isSaved = saved.includes(o.id);
          return <Card key={o.id} className="flex min-w-0 flex-col p-2 sm:p-5">
            <div className="flex flex-wrap gap-1 [&>span]:px-1 [&>span]:py-0.5 [&>span]:text-[8px] sm:gap-2 sm:[&>span]:px-2 sm:[&>span]:text-xs"><Badge>{o.type}</Badge>{o.verified ? <Badge tone="ok">Verificada</Badge> : <Badge tone="gold">Em verificação</Badge>}</div>
            <h2 className="mt-2 line-clamp-2 text-[10px] font-semibold leading-tight text-brand-dark sm:mt-3 sm:text-base">{o.title}</h2>
            <p className="mt-1 line-clamp-2 text-[9px] text-muted sm:text-xs">{o.org} · {o.location}</p>
            <p className="mt-2 line-clamp-3 flex-1 text-[9px] leading-3 sm:mt-3 sm:text-sm sm:leading-relaxed">{o.description}</p>
            <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-line pt-2 text-[9px] text-muted sm:mt-4 sm:gap-2 sm:pt-3 sm:text-xs">
              <CalendarClock className="h-3 w-3 shrink-0 text-brand sm:h-4 sm:w-4" aria-hidden="true" /><span className="font-medium text-brand-dark">Prazo:</span><span>Não indicado</span>
            </div>
            <p className="mt-1 flex items-center gap-1 text-[9px] text-muted sm:text-xs"><MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />{o.location}</p>
            <Button size="sm" variant={isSaved ? "gold" : "outline"} className="mt-2 min-h-8 w-full px-1 text-[9px] leading-tight sm:mt-4 sm:px-3 sm:text-sm" aria-pressed={isSaved} onClick={() => toggleSave(o.id)}><Bookmark className={`h-3 w-3 sm:h-4 sm:w-4 ${isSaved ? "fill-current" : ""}`} />{isSaved ? "Guardado" : "Guardar"}</Button>
            <Button size="sm" className="mt-1 min-h-8 w-full px-1 text-[9px] leading-tight sm:mt-2 sm:px-3 sm:text-sm" disabled={!o.verified} onClick={() => { if (!user) { router.replace(`/entrar?next=${encodeURIComponent("/oportunidades")}`); return; } toast("Interesse registado."); }}>Tenho interesse</Button>
          </Card>;
        })}
      </div>
    </>
  );
}
