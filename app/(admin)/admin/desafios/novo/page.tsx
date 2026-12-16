"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Input, PageHeader, Select, Textarea } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { weightsAreValid } from "@/lib/domain";
import { categories } from "@/lib/mock";
import { validateChallengeForm, type Errors } from "@/lib/validation";
import { createChallenge } from "@/services/admin";
import type { Criterion, Level, Mode } from "@/types";

export default function Page() {
  const router = useRouter(); const toast = useToast();
  const [f, setF] = useState({ title: "", category: "", summary: "", description: "", deadline: "", level: "Iniciante" as Level, mode: "individual" as Mode, sponsor: "", first: "", second: "", third: "", rules: "", deliverables: "" });
  const [crit, setCrit] = useState<Criterion[]>([{ name: "Qualidade", weight: 60 }, { name: "Originalidade", weight: 40 }]);
  const [e, setE] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const total = crit.reduce((s, c) => s + (Number(c.weight) || 0), 0);
  const lines = (t: string) => t.split("\n").map((x) => x.trim()).filter(Boolean);
  async function save(status: "rascunho" | "revisao") {
    const v = validateChallengeForm({ title: f.title, category: f.category, deadline: f.deadline, criteriaTotal: total });
    if (!weightsAreValid(crit)) v.criteria = "Os pesos dos critérios devem somar 100%.";
    setE(v); if (Object.keys(v).length) return;
    setLoading(true);
    try { await createChallenge({ title: f.title, category: f.category, level: f.level, summary: f.summary, description: f.description, mode: f.mode, status, deadline: new Date(f.deadline).toISOString(), sponsor: f.sponsor || "—", prizes: { first: f.first || "—", second: f.second || "—", third: f.third || "—" }, prizeStatus: "por_confirmar", rules: lines(f.rules), deliverables: lines(f.deliverables), criteria: crit, cover: "dots" }); toast("Desafio guardado."); router.push("/admin/desafios"); }
    catch (x) { toast(x instanceof Error ? x.message : "Erro", "error"); } finally { setLoading(false); }
  }
  const set = (k: keyof typeof f) => (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: ev.target.value });
  return (<><PageHeader title="Novo desafio" /><Card className="max-w-3xl space-y-4">
    <Input label="Título" value={f.title} onChange={set("title")} error={e.title} />
    <div className="grid gap-4 sm:grid-cols-2"><Select label="Categoria" options={["", ...categories]} value={f.category} onChange={set("category")} error={e.category} /><Input label="Prazo" type="datetime-local" value={f.deadline} onChange={set("deadline")} error={e.deadline} /><Select label="Nível" options={["Iniciante", "Intermédio", "Avançado"]} value={f.level} onChange={set("level")} /><Select label="Modalidade" options={["individual", "equipa", "ambos"]} value={f.mode} onChange={set("mode")} /></div>
    <Input label="Resumo" value={f.summary} onChange={set("summary")} /><Textarea label="Descrição" value={f.description} onChange={set("description")} />
    <Input label="Patrocinador" value={f.sponsor} onChange={set("sponsor")} />
    <div className="grid gap-4 sm:grid-cols-3"><Input label="1.º prémio" value={f.first} onChange={set("first")} /><Input label="2.º prémio" value={f.second} onChange={set("second")} /><Input label="3.º prémio" value={f.third} onChange={set("third")} /></div>
    <Textarea label="Regras (uma por linha)" value={f.rules} onChange={set("rules")} /><Textarea label="Entregáveis (um por linha)" value={f.deliverables} onChange={set("deliverables")} />
    <div><p className="mb-1 text-sm font-medium">Critérios de avaliação <span className={total === 100 ? "text-ok" : "text-bad"}>({total}%)</span></p>
      {crit.map((c, i) => <div key={i} className="mb-2 flex gap-2"><input aria-label={`Nome do critério ${i + 1}`} className="flex-1 rounded-btn border border-line px-3 py-2 text-sm" value={c.name} onChange={(x) => setCrit(crit.map((k, j) => (j === i ? { ...k, name: x.target.value } : k)))} /><input aria-label={`Peso do critério ${i + 1}`} type="number" min={0} max={100} className="w-20 rounded-btn border border-line px-3 py-2 text-sm" value={c.weight} onChange={(x) => setCrit(crit.map((k, j) => (j === i ? { ...k, weight: Number(x.target.value) } : k)))} /><Button size="sm" variant="ghost" onClick={() => setCrit(crit.filter((_, j) => j !== i))}>×</Button></div>)}
      <Button size="sm" variant="outline" onClick={() => setCrit([...crit, { name: "", weight: 0 }])}>Adicionar critério</Button>{e.criteria && <p role="alert" className="mt-1 text-xs text-bad">{e.criteria}</p>}</div>
    <div className="flex gap-2"><Button variant="outline" loading={loading} onClick={() => save("rascunho")}>Guardar rascunho</Button><Button variant="gold" loading={loading} onClick={() => save("revisao")}>Enviar para revisão</Button></div></Card></>);
}
