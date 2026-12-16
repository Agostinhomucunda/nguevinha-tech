"use client";
import { ArrowUpRight, Newspaper } from "lucide-react";
import { Badge, Card, ErrorState, PageHeader, Spinner } from "@/components/ui";
import { formatDate } from "@/lib/domain";
import { useAsync } from "@/lib/useAsync";
import { listNews } from "@/services/content";

export default function Page() {
  const { data, loading, error, reload } = useAsync(listNews, []);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;

  const [featured, ...rest] = data;
  return (
    <>
      <PageHeader title="Notícias e novidades" />
      {featured && (
        <Card className="mb-5 overflow-hidden border-brand/20 bg-gradient-to-br from-brand-soft via-white to-white p-0">
          <div className="grid gap-4 p-4 sm:grid-cols-[auto_1fr] sm:gap-5 sm:p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-white sm:h-14 sm:w-14">
              <Newspaper className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2"><Badge tone="gold">Em destaque</Badge><Badge>{featured.tag}</Badge><span className="text-xs text-muted">{formatDate(featured.date)}</span></div>
              <h2 className="mt-3 text-xl font-bold leading-tight text-brand-dark sm:text-2xl">{featured.title}</h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{featured.summary}</p>
            </div>
          </div>
        </Card>
      )}
      {rest.length > 0 && <section aria-labelledby="outras-noticias"><h2 id="outras-noticias" className="mb-3 text-base font-semibold text-brand-dark">Mais notícias</h2><div className="space-y-2">{rest.map((n) => <Card key={n.id} className="p-4"><div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><h3 className="font-semibold leading-snug text-brand-dark">{n.title}</h3><p className="mt-1 text-sm leading-relaxed text-muted">{n.summary}</p></div><div className="flex shrink-0 items-center gap-2 text-xs text-muted"><Badge>{n.tag}</Badge><time dateTime={n.date}>{formatDate(n.date)}</time><ArrowUpRight className="h-4 w-4" aria-hidden="true" /></div></div></Card>)}</div></section>}
    </>
  );
}
