"use client";
import { Badge, Button, Card, ErrorState, PageHeader, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useAsync } from "@/lib/useAsync";
import { listLibrary, updateLibraryItem } from "@/services/content";

export default function Page() {
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(() => listLibrary(false), []);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  return (<><PageHeader title="Biblioteca — moderação de conteúdos" subtitle="Só é público o que tem autorização do autor e foi moderado." />
    <Card className="overflow-x-auto p-0"><table className="w-full min-w-[560px] text-sm"><thead className="bg-brand-soft text-left text-muted"><tr><th className="p-3">Título</th><th>Autor</th><th>Autorizado</th><th>Moderado</th><th /></tr></thead><tbody>{data.map((i) => (
      <tr key={i.id} className="border-t border-line"><td className="p-3">{i.title}</td><td>{i.author}</td><td><Badge tone={i.authorized ? "ok" : "bad"}>{i.authorized ? "Sim" : "Não"}</Badge></td><td><Badge tone={i.moderated ? "ok" : "gold"}>{i.moderated ? "Sim" : "Pendente"}</Badge></td>
        <td className="pr-3 text-right"><Button size="sm" variant="outline" disabled={!i.authorized} onClick={async () => { setData(await updateLibraryItem(i.id, { moderated: !i.moderated })); toast("Estado atualizado."); }}>{i.moderated ? "Retirar" : "Aprovar"}</Button></td></tr>))}</tbody></table></Card></>);
}
