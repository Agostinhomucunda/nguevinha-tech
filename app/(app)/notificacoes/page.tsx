"use client";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, ExternalLink, Info } from "lucide-react";
import { Badge, Button, Card, ErrorState, PageHeader, Spinner } from "@/components/ui";
import { EmptyState } from "@/components/EmptyState";
import { useAsync } from "@/lib/useAsync";
import { listNotifications, markNotifications } from "@/services/messages";
import type { Notification } from "@/types";

const groups = ["Hoje", "Esta semana", "Anteriores"] as const;
type Group = (typeof groups)[number];

function notificationGroup(time: string): Group {
  const value = time.trim().toLocaleLowerCase("pt-PT");
  if (/^(agora|hoje|há\s+\d+\s*(min|minuto|minutos|h|hora|horas))/.test(value)) return "Hoje";
  if (/^(ontem|há\s+\d+\s+dias?|seg|ter|qua|qui|sex|sáb|sab|dom)(\b|\.)?/.test(value)) return "Esta semana";
  return "Anteriores";
}

function NotificationIcon({ kind }: { kind?: Notification["kind"] }) {
  if (kind === "erro") return <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-bad/10 text-bad"><AlertTriangle className="h-5 w-5" aria-hidden="true" /></span>;
  if (kind === "sucesso") return <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-ok/10 text-ok"><CheckCircle2 className="h-5 w-5" aria-hidden="true" /></span>;
  return <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand"><Info className="h-5 w-5" aria-hidden="true" /></span>;
}

export default function Page() {
  const { data, loading, error, reload, setData } = useAsync<Notification[]>(listNotifications, []);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const grouped = groups.map((group) => ({ group, items: data.filter((n) => notificationGroup(n.time) === group) }));
  return (<><PageHeader title="Notificações" subtitle="Acompanha as tuas inscrições, submissões e resultados." actions={<Button variant="outline" onClick={async () => setData(await markNotifications())}>Marcar tudo como lido</Button>} />
    {data.length === 0 ? <EmptyState title="Tudo em dia" pose="joinha" /> : <div className="space-y-5">
      {grouped.filter(({ items }) => items.length > 0).map(({ group, items }) => <section key={group} aria-labelledby={`notifications-${group}`}>
        <h2 id={`notifications-${group}`} className="mb-2 text-sm font-semibold text-muted">{group}</h2>
        <Card className="space-y-2 border-white/50 bg-white/60 p-2 shadow-xl shadow-brand/5 backdrop-blur-xl">{items.map((n) => <Link key={n.id} href={n.href ?? "#"} onClick={async () => setData(await markNotifications(n.id))} className={`group flex items-start gap-3 rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:bg-white/80 ${n.read ? "border-transparent" : "border-brand/20 bg-brand/5"}`}>
          <NotificationIcon kind={n.kind} />
          <span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2"><span className="block text-sm font-medium text-brand-dark">{n.text}</span>{!n.read && <Badge tone="brand">Nova</Badge>}</span><span className="mt-1 block text-xs text-muted">{n.time}</span></span>
          <span className="flex shrink-0 items-center gap-1 self-center rounded-lg px-2 py-1 text-xs font-semibold text-brand group-hover:bg-brand-soft">{n.kind === "erro" ? "Erro" : n.href ? "Abrir" : "Ver"}<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></span>
        </Link>)}</Card>
      </section>)}
    </div>}
  </>);
}
