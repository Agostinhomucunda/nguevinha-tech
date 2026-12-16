"use client";
import Link from "next/link";
import { Button, Card, ErrorState, PageHeader, Spinner } from "@/components/ui";
import { EmptyState } from "@/components/EmptyState";
import { useAsync } from "@/lib/useAsync";
import { listNotifications, markNotifications } from "@/services/messages";
import type { Notification } from "@/types";

const groups = ["Hoje", "Esta semana", "Anteriores"] as const;
type Group = (typeof groups)[number];

function notificationGroup(time: string): Group {
  const value = time.trim().toLocaleLowerCase("pt-PT");
  if (/^(hoje|há\s+\d+\s*(min|minuto|minutos|h|hora|horas))/.test(value)) return "Hoje";
  if (/^(ontem|há\s+\d+\s+dias?|seg|ter|qua|qui|sex|sáb|sab|dom)(\b|\.)?/.test(value)) return "Esta semana";
  return "Anteriores";
}

export default function Page() {
  const { data, loading, error, reload, setData } = useAsync<Notification[]>(listNotifications, []);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const grouped = groups.map((group) => ({ group, items: data.filter((n) => notificationGroup(n.time) === group) }));
  return (<><PageHeader title="Notificações" actions={<Button variant="outline" onClick={async () => setData(await markNotifications())}>Marcar tudo como lido</Button>} />
    {data.length === 0 ? <EmptyState title="Tudo em dia" pose="joinha" /> : <div className="space-y-5">
      {grouped.filter(({ items }) => items.length > 0).map(({ group, items }) => <section key={group} aria-labelledby={`notifications-${group}`}>
        <h2 id={`notifications-${group}`} className="mb-2 text-sm font-semibold text-muted">{group}</h2>
        <Card className="divide-y divide-line p-0">{items.map((n) => <Link key={n.id} href={n.href ?? "#"} onClick={async () => setData(await markNotifications(n.id))} className="flex items-start gap-3 p-4 hover:bg-brand-soft">
          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-brand"}`} aria-label={n.read ? "Lida" : "Não lida"} />
          <span className="min-w-0 flex-1"><span className="block text-sm">{n.text}</span><span className="text-xs text-muted">{n.time}</span></span>
          <span className="shrink-0 self-center text-xs font-medium text-brand">{n.href ? "Abrir" : "Ver"}<span aria-hidden="true"> →</span></span>
        </Link>)}</Card>
      </section>)}
    </div>}</>);
}
