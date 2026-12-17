"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mascot } from "@/components/Mascot";
import { Badge, Button, Card, Checkbox, Input, Textarea } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/lib/auth";
import { ChallengeGate, Crumbs } from "@/features/challenges/ChallengeGate";
import { participate } from "@/services/challenges";
import { listPeople } from "@/services/content";
import { useAsync } from "@/lib/useAsync";
import { formatDate } from "@/lib/domain";
import type { Challenge } from "@/types";

const categoryFields: Record<string, { key: string; label: string; placeholder: string; multiline?: boolean }[]> = {
  Tecnologia: [
    { key: "problema", label: "Que problema real queres resolver?", placeholder: "Descreve brevemente o problema do bairro ou comunidade.", multiline: true },
    { key: "publico", label: "Quem será beneficiado?", placeholder: "Ex.: moradores, estudantes, comerciantes…" },
    { key: "solucao", label: "Qual é a tua ideia de solução?", placeholder: "Resume a solução em poucas linhas.", multiline: true },
  ],
  Design: [
    { key: "iniciativa", label: "Que iniciativa vais representar?", placeholder: "Nome e contexto da iniciativa." },
    { key: "conceito", label: "Qual é o conceito visual?", placeholder: "Explica a ideia por trás da identidade.", multiline: true },
    { key: "aplicacoes", label: "Onde será aplicada?", placeholder: "Ex.: cartaz, rede social, camisola…" },
  ],
  Conteúdo: [
    { key: "mensagem", label: "Qual é a mensagem principal?", placeholder: "O que queres que o público retenha?", multiline: true },
    { key: "publico", label: "Para quem é o conteúdo?", placeholder: "Define o público-alvo." },
    { key: "formato", label: "Que abordagem vais usar?", placeholder: "Ex.: entrevista, demonstração, narrativa…" },
  ],
  Empreendedorismo: [
    { key: "cliente", label: "Quem é o teu cliente?", placeholder: "Descreve as pessoas ou negócios a servir." },
    { key: "valor", label: "Que valor vais entregar?", placeholder: "Que problema resolves melhor?", multiline: true },
    { key: "receita", label: "Como o serviço será sustentável?", placeholder: "Indica custos, preço ou fonte de receita." },
  ],
  Música: [
    { key: "influencias", label: "Que referências sonoras tens?", placeholder: "Artistas, ritmos ou instrumentos." },
    { key: "producao", label: "Que ferramentas vais usar?", placeholder: "Software, instrumentos e equipamento." },
    { key: "samples", label: "Como vais garantir originalidade?", placeholder: "Indica fontes e autorizações de samples.", multiline: true },
  ],
  Educação: [
    { key: "conceito", label: "Que conceito vais explicar?", placeholder: "Escolhe um conceito específico." },
    { key: "publico", label: "Quem vai aprender contigo?", placeholder: "Ex.: colegas de 12 anos, comunidade…" },
    { key: "metodo", label: "Como vais tornar o tema simples?", placeholder: "Exemplos, experiência, analogia ou demonstração.", multiline: true },
  ],
  Fotografia: [
    { key: "tema", label: "Qual é o tema da tua série?", placeholder: "O que vais revelar sobre o teu bairro?" },
    { key: "historia", label: "Que história queres contar?", placeholder: "Explica a perspectiva e o contexto.", multiline: true },
    { key: "autorizacoes", label: "Como vais garantir autorizações?", placeholder: "Indica como vais proteger as pessoas retratadas." },
  ],
};

async function hashKeyword(value: string) {
  const bytes = new TextEncoder().encode(value.trim());
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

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
  const [keyword, setKeyword] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const max = c.maxTeam ?? 4;
  const fields = categoryFields[c.category] ?? categoryFields.Conteúdo;

  function next() {
    setErr("");
    if (step === 1 && !accept) return setErr("Confirma que leste e aceitas as regras deste desafio.");
    if (step === 2) {
      if (mode === "equipa" && team.trim().length < 3) return setErr("Dá um nome à equipa (mín. 3 caracteres).");
      if (mode === "equipa" && members.length + 1 > max) return setErr(`A equipa pode ter no máximo ${max} pessoas.`);
      if (fields.some((field) => !answers[field.key]?.trim())) return setErr("Preenche as informações específicas deste desafio.");
      if (keyword.trim().length < 8) return setErr("Cria uma palavra-chave com pelo menos 8 caracteres.");
    }
    setStep(step + 1);
  }
  async function confirm() {
    if (!user) return;
    setLoading(true);
    try {
      await participate(user.id, c, { mode, teamName: mode === "equipa" ? team : undefined, members, keywordHash: await hashKeyword(keyword), categoryAnswers: answers });
      setDone(true);
      toast("Inscrição enviada para análise.");
    } catch (e) { setErr(e instanceof Error ? e.message : "Erro ao participar."); toast("Não foi possível participar.", "error"); } finally { setLoading(false); }
  }
  if (c.status !== "aberto") return <Card>Este desafio não está aberto a participações. <Button href={`/desafios/${c.id}`} variant="outline" className="ml-2">Voltar</Button></Card>;
  const found = (people ?? []).filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) && !members.includes(p.name)).slice(0, 4);
  const steps = ["Conhece o desafio", "Constrói a inscrição", "Confirma e envia"];

  return (
    <>
      <Crumbs items={[["Desafios", "/desafios"], [c.title, `/desafios/${c.id}`], ["Inscrever-me"]]} />
      <ol className="sticky top-0 z-30 mb-6 flex gap-2 overflow-x-auto rounded-xl border border-line bg-white/95 p-3 text-xs shadow-sm backdrop-blur sm:gap-4 sm:text-sm" aria-label={`Passo ${step} de 3: ${steps[step - 1]}`}>{steps.map((label, i) => <li key={label} aria-current={step === i + 1 ? "step" : undefined} className={`flex items-center gap-2 ${step >= i + 1 ? "font-semibold text-brand" : "text-muted"}`}><span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${step >= i + 1 ? "bg-gold text-brand-deep" : "bg-gray-200"}`}>{i + 1}</span>{label}</li>)}</ol>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          {done ? (
            <div className="py-6 text-center"><Mascot pose="vitoria" className="mx-auto h-40 w-auto" /><Badge tone="gold">Inscrição recebida</Badge><h1 className="mt-3 text-2xl font-bold text-brand-dark">Estás na corrida!</h1><p className="mx-auto mt-2 max-w-lg text-sm text-muted">A tua inscrição está <strong>sob análise</strong>. Guarda a tua palavra-chave: será pedida para confirmar um eventual levantamento de prémio.</p><div className="mt-5 flex flex-wrap justify-center gap-2"><Button href="/participacoes" variant="gold">Ver a minha inscrição</Button><Button href={`/desafios/${c.id}/trabalho`} variant="outline">Abrir área de trabalho</Button>{mode === "equipa" && <Button href={`/desafios/${c.id}/equipa`} variant="outline">Gerir equipa</Button>}</div></div>
          ) : (
            <>
              {step === 1 && <div className="space-y-5"><div><Badge tone="gold">{c.category} · {c.level}</Badge><h1 className="mt-2 text-2xl font-bold text-brand-dark">Prepara a tua inscrição</h1><p className="mt-1 text-sm text-muted">Lê o briefing, percebe o que será avaliado e confirma que tens uma ideia para começar.</p></div><div className="rounded-xl bg-brand-soft p-4"><h2 className="font-semibold text-brand-dark">O que vais entregar</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{c.deliverables.map((item) => <li key={item}>{item}</li>)}</ul></div><div><h2 className="font-semibold text-brand-dark">Regras essenciais</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{c.rules.map((r) => <li key={r}>{r}</li>)}</ul></div><Checkbox checked={accept} onChange={(e) => setAccept(e.target.checked)} label="Li o briefing e aceito as regras deste desafio." /></div>}
              {step === 2 && <div className="space-y-5"><div><h1 className="text-xl font-bold text-brand-dark">Constrói a tua inscrição</h1><p className="mt-1 text-sm text-muted">Estas perguntas são específicas para desafios de {c.category}.</p></div><div className="grid gap-3 sm:grid-cols-2">{(["individual", "equipa"] as const).map((m) => { const dis = c.mode !== "ambos" && c.mode !== m; return <button key={m} disabled={dis} onClick={() => setMode(m)} aria-pressed={mode === m} className={`rounded-xl border-2 p-4 text-left disabled:opacity-40 ${mode === m ? "border-brand bg-brand-soft" : "border-line"}`}><p className="font-semibold capitalize">{m}</p><p className="text-xs text-muted">{m === "individual" ? "Desenvolves o trabalho sozinho." : `Colabora com até ${max} pessoas.`}</p></button>; })}</div>{mode === "equipa" && <div className="space-y-3"><Input label="Nome da equipa" value={team} onChange={(e) => setTeam(e.target.value)} /><Input label="Convidar membros" placeholder="Pesquisar pessoas…" value={q} onChange={(e) => setQ(e.target.value)} />{q && <div className="space-y-1">{found.map((p) => <button key={p.id} onClick={() => { setMembers([...members, p.name]); setQ(""); }} className="flex w-full justify-between rounded-lg border border-line p-2 text-sm hover:bg-brand-soft">{p.name}<span className="text-brand">Convidar</span></button>)}{found.length === 0 && <p className="text-xs text-muted">Sem resultados.</p>}</div>}<div className="flex flex-wrap gap-2">{members.map((m) => <Badge key={m}>{m} <button className="ml-1" aria-label={`Remover ${m}`} onClick={() => setMembers(members.filter((x) => x !== m))}>×</button></Badge>)}</div></div>}{fields.map((field) => field.multiline ? <Textarea key={field.key} label={field.label} placeholder={field.placeholder} value={answers[field.key] ?? ""} onChange={(e) => setAnswers({ ...answers, [field.key]: e.target.value })} /> : <Input key={field.key} label={field.label} placeholder={field.placeholder} value={answers[field.key] ?? ""} onChange={(e) => setAnswers({ ...answers, [field.key]: e.target.value })} />)}<div className="rounded-xl border border-gold/40 bg-[#FFF8DF] p-4"><h2 className="font-semibold text-brand-dark">Palavra-chave de segurança</h2><p className="mt-1 text-xs text-[#7A5A00]">Cria uma palavra-chave com pelo menos 8 caracteres e guarda-a num local seguro. Nunca a partilhes: será necessária para confirmar um eventual levantamento de prémio.</p><Input label="A tua palavra-chave" type="password" autoComplete="new-password" value={keyword} onChange={(e) => setKeyword(e.target.value)} /></div></div>}
              {step === 3 && <div className="space-y-5"><div><Badge tone="ok">Tudo pronto</Badge><h1 className="mt-2 text-xl font-bold text-brand-dark">Confirma e envia a inscrição</h1><p className="mt-1 text-sm text-muted">Depois de enviares, a equipa analisará a inscrição e poderás acompanhar o estado em “Minhas participações”.</p></div><dl className="divide-y divide-line rounded-xl border border-line text-sm"><div className="flex justify-between gap-3 p-3"><dt className="text-muted">Desafio</dt><dd className="text-right font-medium">{c.title}</dd></div><div className="flex justify-between gap-3 p-3"><dt className="text-muted">Modalidade</dt><dd className="font-medium capitalize">{mode}{mode === "equipa" ? ` — ${team}` : ""}</dd></div><div className="flex justify-between gap-3 p-3"><dt className="text-muted">Prazo</dt><dd className="font-medium">{formatDate(c.deadline)}</dd></div><div className="flex justify-between gap-3 p-3"><dt className="text-muted">Estado inicial</dt><dd><Badge tone="gold">Sob análise</Badge></dd></div></dl><p className="rounded-lg bg-[#FFF3CC] p-3 text-sm text-[#7A5A00]">Participação gratuita. Não são pedidos pagamentos nem dados bancários. A palavra-chave fica protegida por hash e nunca é mostrada.</p></div>}
              {err && <p role="alert" className="mt-3 text-sm text-bad">{err}</p>}
              <div className="mt-6 flex justify-between"><Button variant="outline" onClick={() => (step === 1 ? router.push(`/desafios/${c.id}`) : setStep(step - 1))}>Voltar</Button>{step < 3 ? <Button variant="gold" onClick={next}>Continuar</Button> : <Button variant="gold" loading={loading} onClick={confirm}>Enviar inscrição</Button>}</div>
            </>
          )}
        </Card>
        <Card className="h-fit bg-brand-soft"><Badge tone="gold">Resumo do desafio</Badge><h2 className="mt-2 font-semibold text-brand-dark">{c.title}</h2><p className="mt-1 text-xs text-muted">Prazo: {formatDate(c.deadline)} · {c.participants} participantes</p><p className="mt-3 text-sm">1.º lugar: <strong>{c.prizes.first}</strong></p><p className="mt-3 text-xs text-muted">Critérios: {c.criteria.map((criterion) => `${criterion.name} (${criterion.weight}%)`).join(" · ")}</p></Card>
      </div>
    </>
  );
}
export default function Page() { return <ChallengeGate>{(c) => <Join c={c} />}</ChallengeGate>; }
