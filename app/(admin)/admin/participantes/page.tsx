"use client";
import { useState } from "react";
import { Download, Gift } from "lucide-react";
import { Badge, Button, Card, ErrorState, PageHeader, Select, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { people } from "@/lib/mock";
import { useAsync } from "@/lib/useAsync";
import { getSubmissionFileUrl, listAllChallengesAdmin, listSubmissions } from "@/services/challenges";

export default function Page() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(async () => ({ c: await listAllChallengesAdmin(), s: await listSubmissions() }), []);
  const [id, setId] = useState("");
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const cid = id || data.c[0]?.id;
  const ch = data.c.find((c) => c.id === cid);
  const local = data.s.filter((s) => s.challengeId === cid);
  const hasRealSubmissions = local.some((s) => s.userId);
  return (<><PageHeader title="Participantes e submissões" />
    <div className="mb-4 max-w-md"><Select label="Desafio" options={data.c.map((c) => c.id)} value={cid} onChange={(e) => setId(e.target.value)} hint={ch?.title} /></div>
    <Card className="overflow-x-auto p-0"><table className="w-full min-w-[520px] text-sm"><thead className="bg-brand-soft text-left text-muted"><tr><th className="p-3">Participante</th><th>Área</th><th>Submissão</th></tr></thead><tbody>
      {!hasRealSubmissions && local.length === 0 && people.slice(0, 5).map((p, i) => <tr key={p.id} className="border-t border-line"><td className="p-3">{p.name}</td><td>{p.area}</td><td><Badge tone={i % 2 ? "gray" : "ok"}>{i % 2 ? "Sem submissão" : "Exemplo"}</Badge></td></tr>)}
      {local.map((s) => <tr key={s.id} className="border-t border-line"><td className="p-3"><span className="font-medium">{s.userName ?? "Conta atual"}</span>{s.userId && <span className="block text-[10px] text-muted">ID: {s.userId}</span>}</td><td>—</td><td><div className="flex max-w-xl flex-wrap items-center gap-2"><Badge tone="ok">{s.title} · v{s.version}</Badge>{s.files.length === 0 && <span className="text-xs text-muted">Sem ficheiros anexados</span>}{s.files.map((file) => <button key={file.path ?? file.name} type="button" disabled={!file.path} onClick={async () => { try { const url = file.path && await getSubmissionFileUrl(file.path, file.name); if (url) window.location.assign(url); } catch (e) { toast(e instanceof Error ? e.message : "Não foi possível preparar o download.", "error"); } }} className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 text-xs font-semibold text-brand hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-40"><Download className="h-3.5 w-3.5" />Baixar {file.name}</button>)}{s.userId && <Button href={`/admin/levantamentos?userId=${encodeURIComponent(s.userId)}&challengeId=${encodeURIComponent(ch?.dbId ?? ch?.id ?? "")}&title=${encodeURIComponent(`Prémio — ${ch?.title ?? "desafio"}`)}`} variant="gold" size="sm"><Gift className="h-3.5 w-3.5" />Premiar vencedor</Button>}</div></td></tr>)}
    </tbody></table></Card></>);
}
