"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mascot } from "@/components/Mascot";
import { Badge, Button, Card, Checkbox, Input } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/lib/auth";
import { ChallengeGate, Crumbs } from "@/features/challenges/ChallengeGate";
import { participate } from "@/services/challenges";
import { listPeople } from "@/services/content";
import { useAsync } from "@/lib/useAsync";
import { formatDate } from "@/lib/domain";
import type { Challenge } from "@/types";

function Join({ c }: { c: Challenge }) {
  const { user } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const { data: people } = useAsync(listPeople, []);
  const [step, setStep] = useState(1);
  const [accept, setAccept] = useState(false);
  const [mode, setMode] = useState<"individual" | "equipa">(c.mode === "equipa" ? "equipa" : "individual");
  const [team, setTeam] = useState("");
  const [members, setMembers] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const max = c.maxTeam ?? 4;

  function next() {
    setErr("");
    if (step === 1 && !accept) return setErr("Tens de aceitar as regras do desafio.");
    if (step === 2 && mode === "equipa") {
      if (team.trim().length < 3) return setErr("Dá um nome à equipa (mín. 3 caracteres).");
      if (members.length + 1 > max) return setErr(`A equipa pode ter no máximo ${max} pessoas.`);
    }
    setStep(step + 1);
  }
  async function confirm() {
    if (!user) return;
    setLoading(true);
    try { await participate(user.id, c, { mode, teamName: mode === "equipa" ? team : undefined, members }); setDone(true); toast("Participação confirmada!"); } catch (e) { setErr(e instanceof Error ? e.message : "Erro ao participar."); toast("Não foi possível participar.", "error"); } finally { setLoading(false); }
  }
  if (c.status !== "aberto") return <Card>Este desafio não está aberto a participações. <Button href={`/desafios/${c.id}`} variant="outline" className="ml-2">Voltar</Button></Card>;
  const found = (people ?? []).filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) && !members.includes(p.name)).slice(0, 4);

  return (
    <>
      <Crumbs items={[["Desafios", "/desafios"], [c.title, `/desafios/${c.id}`], ["Participar"]]} />
      <ol className="sticky top-0 z-30 mb-6 flex gap-2 overflow-x-auto rounded-xl border border-line bg-white/95 p-3 text-xs shadow-sm backdrop-blur sm:gap-4 sm:text-sm" aria-label={`Passo ${step} de 3: ${["Regras", "Modalidade", "Confirmar"][step-1]}`}>{["Regras", "Modalidade", "Confirmar"].map((s, i) => <li key={s} aria-current={step === i + 1 ? "step" : undefined} className={`flex items-center gap-2 ${step >= i + 1 ? "font-semibold text-brand" : "text-muted"}`}><span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${step >= i + 1 ? "bg-gold text-brand-deep" : "bg-gray-200"}`}>{i + 1}</span>{s}</li>)}</ol>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          {done ? (
            <div className="py-6 text-center"><Mascot pose="vitoria" className="mx-auto h-40 w-auto" /><h1 className="mt-3 text-2xl font-bold text-brand-dark">Estás inscrito!</h1><p className="mt-1 text-sm text-muted">Participação gratuita confirmada. Prepara a tua entrega até {formatDate(c.deadline)}.</p><div className="mt-5 flex justify-center gap-2"><Button href={`/desafios/${c.id}/trabalho`} variant="gold">Abrir área de trabalho</Button>{mode === "equipa" && <Button href={`/desafios/${c.id}/equipa`} variant="outline">Gerir equipa</Button>}</div></div>
          ) : (
            <>
              {step === 1 && <div className="space-y-4"><h1 className="text-xl font-bold text-brand-dark">Regras do desafio</h1><ul className="list-disc space-y-1 pl-5 text-sm">{c.rules.map((r) => <li key={r}>{r}</li>)}</ul><Checkbox checked={accept} onChange={(e) => setAccept(e.target.checked)} label="Li e aceito as regras do desafio." /></div>}
              {step === 2 && (
                <div className="space-y-4"><h1 className="text-xl font-bold text-brand-dark">Como queres participar?</h1>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(["individual", "equipa"] as const).map((m) => { const dis = c.mode !== "ambos" && c.mode !== m; return <button key={m} disabled={dis} onClick={() => setMode(m)} aria-pressed={mode === m} className={`rounded-xl border-2 p-4 text-left disabled:opacity-40 ${mode === m ? "border-brand bg-brand-soft" : "border-line"}`}><p className="font-semibold capitalize">{m}</p><p className="text-xs text-muted">{m === "individual" ? "Participas sozinho(a)." : `Até ${max} pessoas.`}</p></button>; })}
                  </div>
                  {mode === "equipa" && (
                    <div className="space-y-3"><Input label="Nome da equipa" value={team} onChange={(e) => setTeam(e.target.value)} />
                      <Input label="Convidar membros" placeholder="Pesquisar pessoas…" value={q} onChange={(e) => setQ(e.target.value)} />
                      {q && <div className="space-y-1">{found.map((p) => <button key={p.id} onClick={() => { setMembers([...members, p.name]); setQ(""); }} className="flex w-full justify-between rounded-lg border border-line p-2 text-sm hover:bg-brand-soft">{p.name}<span className="text-brand">Convidar</span></button>)}{found.length === 0 && <p className="text-xs text-muted">Sem resultados.</p>}</div>}
                      <div className="flex flex-wrap gap-2">{members.map((m) => <Badge key={m}>{m} <button className="ml-1" aria-label={`Remover ${m}`} onClick={() => setMembers(members.filter((x) => x !== m))}>×</button></Badge>)}</div>
                    </div>)}
                </div>)}
              {step === 3 && <div className="space-y-3"><h1 className="text-xl font-bold text-brand-dark">Confirmar participação</h1><dl className="space-y-1 text-sm"><div><dt className="inline text-muted">Desafio: </dt><dd className="inline font-medium">{c.title}</dd></div><div><dt className="inline text-muted">Modalidade: </dt><dd className="inline font-medium capitalize">{mode}{mode === "equipa" ? ` — ${team}` : ""}</dd></div></dl><p className="rounded-lg bg-[#FFF3CC] p-3 text-sm text-[#7A5A00]">Participação gratuita. Não são pedidos pagamentos nem dados bancários.</p></div>}
              {err && <p role="alert" className="mt-3 text-sm text-bad">{err}</p>}
              <div className="mt-6 flex justify-between"><Button variant="outline" onClick={() => (step === 1 ? router.push(`/desafios/${c.id}`) : setStep(step - 1))}>Voltar</Button>{step < 3 ? <Button variant="gold" onClick={next}>Continuar</Button> : <Button variant="gold" loading={loading} onClick={confirm}>Confirmar participação</Button>}</div>
            </>
          )}
        </Card>
        <Card className="h-fit bg-brand-soft"><h2 className="font-semibold text-brand-dark">{c.title}</h2><p className="mt-1 text-xs text-muted">Prazo: {formatDate(c.deadline)}</p><p className="mt-2 text-sm">1.º lugar: <strong>{c.prizes.first}</strong></p></Card>
      </div>
    </>
  );
}
export default function Page() { return <ChallengeGate>{(c) => <Join c={c} />}</ChallengeGate>; }
