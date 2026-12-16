"use client";
import { Badge, Card, ErrorState, PageHeader, Spinner } from "@/components/ui";
import { formatDate } from "@/lib/domain";
import { useAsync } from "@/lib/useAsync";
import { listNews } from "@/services/content";

export default function Page() {
  const { data, loading, error, reload } = useAsync(listNews, []);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  return (<><PageHeader title="Notícias e novidades" /><div className="space-y-3">{data.map((n) => <Card key={n.id}><div className="flex items-center gap-2"><Badge>{n.tag}</Badge><span className="text-xs text-muted">{formatDate(n.date)}</span></div><h2 className="mt-1 font-semibold text-brand-dark">{n.title}</h2><p className="text-sm text-muted">{n.summary}</p></Card>)}</div></>);
}
