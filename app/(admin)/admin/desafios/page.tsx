"use client";
import { Badge, Button, Card, ErrorState, PageHeader, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { allowedTransitions, statusLabels } from "@/lib/domain";
import { useAsync } from "@/lib/useAsync";
import { setChallengeStatus } from "@/services/admin";
import { listAllChallengesAdmin } from "@/services/challenges";
import type { ChallengeStatus } from "@/types";

export default function Page() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(listAllChallengesAdmin, []);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  async function change(id: string, to: ChallengeStatus) {
    try { await setChallengeStatus(id, to); toast(`Estado alterado para “${statusLabels[to]}”.`); reload(); } catch (e) { toast(e instanceof Error ? e.message : "Erro", "error"); }
  }
  return (<><PageHeader title="Gestão de desafios" actions={<Button href="/admin/desafios/novo" variant="gold">Novo desafio</Button>} />
    <Card className="overflow-x-auto p-0"><table className="w-full min-w-[640px] text-sm"><thead className="bg-brand-soft text-left text-muted"><tr><th className="p-3">Desafio</th><th>Estado</th><th>Participantes</th><th>Mudar para</th></tr></thead><tbody>{data.map((c) => (
      <tr key={c.id} className="border-t border-line"><td className="p-3 font-medium">{c.title}</td><td><Badge tone={c.status === "aberto" ? "ok" : "gray"}>{statusLabels[c.status]}</Badge></td><td>{c.participants}</td><td><select aria-label={`Mudar estado de ${c.title}`} defaultValue="" onChange={(e) => e.target.value && change(c.id, e.target.value as ChallengeStatus)} className="rounded-lg border border-line px-2 py-1"><option value="" disabled>—</option>{allowedTransitions[c.status].map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}</select></td></tr>))}</tbody></table></Card></>);
}
