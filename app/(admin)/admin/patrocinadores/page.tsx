"use client";
import { useState } from "react";
import { Badge, Button, Card, ErrorState, Input, PageHeader, Select, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useAsync } from "@/lib/useAsync";
import { addSponsor, listSponsors } from "@/services/content";
import type { PrizeStatus } from "@/types";

const label: Record<PrizeStatus, string> = { por_confirmar: "Por confirmar", financiado: "Financiado", em_entrega: "Em entrega", entregue: "Entregue" };
export default function Page() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(listSponsors, []);
  const [f, setF] = useState({ name: "", sector: "", budget: "", status: "por_confirmar" as PrizeStatus });
  const [err, setErr] = useState("");
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  async function add() { if (f.name.trim().length < 2) return setErr("Indica o nome."); setErr(""); await addSponsor({ name: f.name, sector: f.sector, budget: f.budget || "—", challenges: 0, fundingStatus: f.status }); toast("Patrocinador adicionado."); setF({ name: "", sector: "", budget: "", status: "por_confirmar" }); reload(); }
  return (<><PageHeader title="Patrocinadores e financiamento" />
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]"><Card className="overflow-x-auto p-0"><table className="w-full min-w-[480px] text-sm"><thead className="bg-brand-soft text-left text-muted"><tr><th className="p-3">Nome</th><th>Setor</th><th>Desafios</th><th>Orçamento</th><th>Financiamento</th></tr></thead><tbody>{data.map((s) => <tr key={s.id} className="border-t border-line"><td className="p-3 font-medium">{s.name}</td><td>{s.sector}</td><td>{s.challenges}</td><td>{s.budget}</td><td><Badge tone={s.fundingStatus === "por_confirmar" ? "gray" : "ok"}>{label[s.fundingStatus]}</Badge></td></tr>)}</tbody></table></Card>
      <Card className="h-fit space-y-3"><h2 className="font-semibold">Adicionar</h2><Input label="Nome" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={err} /><Input label="Setor" value={f.sector} onChange={(e) => setF({ ...f, sector: e.target.value })} /><Input label="Orçamento" value={f.budget} onChange={(e) => setF({ ...f, budget: e.target.value })} /><Select label="Estado do financiamento" options={Object.keys(label)} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as PrizeStatus })} /><Button variant="gold" onClick={add}>Adicionar</Button></Card></div></>);
}
