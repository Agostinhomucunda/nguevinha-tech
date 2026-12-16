"use client";
import { useState } from "react";
import { Badge, Button, Card, ErrorState, Modal, PageHeader, Select, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { canTransition, statusLabels } from "@/lib/domain";
import { useAsync } from "@/lib/useAsync";
import { getEvaluations, publishResults } from "@/services/admin";
import { listAllChallengesAdmin } from "@/services/challenges";

export default function Page() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(listAllChallengesAdmin, []);
  const [cid, setCid] = useState("");
  const [modal, setModal] = useState(false);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const ch = data.find((c) => c.id === (cid || data[0]?.id));
  if (!ch) return null;
  const rows = Object.entries(getEvaluations()).filter(([k]) => k.startsWith(ch.id)).map(([, v]) => v).sort((a, b) => b.total - a.total);
  const can = canTransition(ch.status, "resultados_publicados");
  async function publish() { try { await publishResults(ch!.id); toast("Resultados publicados."); setModal(false); reload(); } catch (e) { toast(e instanceof Error ? e.message : "Erro", "error"); } }
  return (<><PageHeader title="Resultados" /><div className="max-w-md"><Select label="Desafio" options={data.map((c) => c.id)} value={ch.id} onChange={(e) => setCid(e.target.value)} /></div>
    <Card className="mt-4 max-w-2xl"><p className="text-sm">Estado: <Badge>{statusLabels[ch.status]}</Badge></p>
      <ol className="mt-3 space-y-1 text-sm">{rows.length === 0 ? <li className="text-muted">Ainda sem avaliações guardadas.</li> : rows.map((r, i) => <li key={r.submissionId}>{i + 1}.º — {r.submissionId}: <strong>{r.total}</strong></li>)}</ol>
      <Button variant="gold" className="mt-4" disabled={!can} onClick={() => setModal(true)}>Publicar resultados</Button>{!can && <p className="mt-1 text-xs text-muted">Só é possível publicar quando o desafio está “Em avaliação”.</p>}</Card>
    <Modal open={modal} onClose={() => setModal(false)} title="Publicar resultados?"><p className="text-sm">Esta ação torna os resultados públicos e fica registada na auditoria.</p><div className="mt-4 flex justify-end gap-2"><Button variant="outline" onClick={() => setModal(false)}>Cancelar</Button><Button variant="gold" onClick={publish}>Publicar</Button></div></Modal></>);
}
