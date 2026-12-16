"use client";
import { useState } from "react";
import { Button, Card, ErrorState, Input, PageHeader, Select, Spinner, Textarea } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { weightedScore } from "@/lib/domain";
import { useAsync } from "@/lib/useAsync";
import { getEvaluations, saveEvaluation } from "@/services/admin";
import { listAllChallengesAdmin } from "@/services/challenges";

const subs = [{ id: "s-1", label: "Submissão A (anónima)" }, { id: "s-2", label: "Submissão B (anónima)" }, { id: "s-3", label: "Submissão C (anónima)" }];
export default function Page() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(listAllChallengesAdmin, []);
  const [cid, setCid] = useState("");
  const [sid, setSid] = useState(subs[0].id);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [comment, setComment] = useState("");
  const [evals, setEvals] = useState(getEvaluations());
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const list = data.filter((c) => ["aberto", "encerrado", "em_avaliacao", "resultados_publicados"].includes(c.status));
  const ch = list.find((c) => c.id === (cid || list[0]?.id));
  if (!ch) return <p>Sem desafios para avaliar.</p>;
  const total = weightedScore(scores, ch.criteria);
  async function save() {
    try { await saveEvaluation(ch!.id, ch!.criteria, sid, scores, comment); setEvals(getEvaluations()); toast("Avaliação guardada."); setScores({}); setComment(""); } catch (e) { toast(e instanceof Error ? e.message : "Erro", "error"); }
  }
  return (<><PageHeader title="Avaliação (júri)" subtitle="Notas de 0 a 10 por critério. A pontuação final é ponderada." />
    <div className="grid max-w-xl gap-4 sm:grid-cols-2"><Select label="Desafio" options={list.map((c) => c.id)} value={ch.id} onChange={(e) => setCid(e.target.value)} /><Select label="Submissão" options={subs.map((s) => s.id)} value={sid} onChange={(e) => setSid(e.target.value)} /></div>
    <Card className="mt-4 max-w-2xl space-y-3">{ch.criteria.map((k) => <Input key={k.name} label={`${k.name} (${k.weight}%)`} type="number" min={0} max={10} step={0.5} value={scores[k.name] ?? ""} onChange={(e) => setScores({ ...scores, [k.name]: Math.min(10, Math.max(0, Number(e.target.value))) })} />)}
      <Textarea label="Justificação (obrigatória)" value={comment} onChange={(e) => setComment(e.target.value)} /><p className="text-sm">Pontuação final: <strong className="text-brand">{total}</strong> / 100</p><Button variant="gold" onClick={save}>Guardar avaliação</Button></Card>
    <Card className="mt-4 max-w-2xl"><h2 className="font-semibold">Avaliações guardadas</h2>{Object.entries(evals).filter(([k]) => k.startsWith(ch.id)).map(([k, v]) => <p key={k} className="mt-1 text-sm">{v.submissionId}: <strong>{v.total}</strong> — {v.comment}</p>)}</Card></>);
}
