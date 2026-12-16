"use client";
import Link from "next/link";
import { Button, Card, ErrorState, PageHeader, Spinner } from "@/components/ui";
import { EmptyState } from "@/components/EmptyState";
import { useAsync } from "@/lib/useAsync";
import { listNotifications, markNotifications } from "@/services/messages";
import type { Notification } from "@/types";

export default function Page() {
  const { data, loading, error, reload, setData } = useAsync<Notification[]>(listNotifications, []);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  return (<><PageHeader title="Notificações" actions={<Button variant="outline" onClick={async () => setData(await markNotifications())}>Marcar tudo como lido</Button>} />
    {data.length === 0 ? <EmptyState title="Tudo em dia" pose="joinha" /> : <Card className="divide-y divide-line p-0">{data.map((n) => <Link key={n.id} href={n.href ?? "#"} onClick={async () => setData(await markNotifications(n.id))} className="flex items-start gap-3 p-4 hover:bg-brand-soft"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-brand"}`} aria-label={n.read ? "Lida" : "Não lida"} /><span><span className="block text-sm">{n.text}</span><span className="text-xs text-muted">{n.time}</span></span></Link>)}</Card>}</>);
}
