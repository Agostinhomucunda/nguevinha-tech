"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Mascot } from "@/components/Mascot";
import { Button, Card, Input, Textarea } from "@/components/ui";
import { useToast } from "@/components/Toast";

const faqs = [
  ["Preciso de pagar para participar?", "Não. Na primeira fase a participação é gratuita. Os prémios são financiados por patrocinadores."],
  ["Posso participar em equipa?", "Sim, nos desafios que permitem equipa. Podes criar a equipa e convidar membros ao participares."],
  ["O que acontece depois do prazo?", "As submissões ficam bloqueadas. O júri avalia e os resultados são publicados após validação."],
  ["Os meus dados ficam públicos?", "Não. E-mail e telefone nunca são mostrados por padrão e só publicamos o teu trabalho ou foto com o teu consentimento."],
  ["Como denuncio um conteúdo?", "Usa o botão de denúncia no conteúdo ou vai a Definições → Privacidade e segurança."],
  ["Como são pagos os prémios?", "O estado de cada prémio é indicado no desafio (por confirmar, financiado, em entrega, entregue). Só mostramos “entregue” quando está confirmado."],
];
export default function Page() {
  const [open, setOpen] = useState<number | null>(0);
  const [q, setQ] = useState("");
  const [f, setF] = useState({ email: "", msg: "" });
  const [err, setErr] = useState<{ email?: string; msg?: string }>({});
  const toast = useToast();
  const shown = faqs.filter(([a, b]) => (a + b).toLowerCase().includes(q.toLowerCase()));
  function send(e: React.FormEvent) {
    e.preventDefault();
    const er: typeof err = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) er.email = "E-mail inválido.";
    if (f.msg.trim().length < 10) er.msg = "Escreve pelo menos 10 caracteres.";
    setErr(er); if (Object.keys(er).length) return;
    toast("Mensagem enviada. Respondemos em 2 dias úteis."); setF({ email: "", msg: "" });
  }
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="mb-6 flex items-end justify-between"><div><h1 className="text-3xl font-extrabold text-brand-dark">Centro de ajuda</h1><p className="mt-1 text-muted">Perguntas frequentes e contacto.</p></div><Mascot pose="surpresa" className="h-32 w-auto" /></div>
      <Input label="Pesquisar" placeholder="Ex.: prémios, equipa, prazo…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="mt-4 space-y-2">
        {shown.length === 0 && <p className="text-sm text-muted">Sem resultados para “{q}”.</p>}
        {shown.map(([a, b], i) => (
          <Card key={a} className="p-0"><button className="flex w-full items-center justify-between p-4 text-left font-medium" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{a}<ChevronDown className={`h-4 w-4 transition-transform ${open === i ? "rotate-180" : ""}`} /></button>{open === i && <p className="px-4 pb-4 text-sm text-muted">{b}</p>}</Card>
        ))}
      </div>
      <Card className="mt-8"><h2 className="mb-3 font-semibold text-brand-dark">Não encontraste resposta?</h2>
        <form onSubmit={send} className="space-y-3" noValidate><Input label="O teu e-mail" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={err.email} /><Textarea label="Mensagem" value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} error={err.msg} /><Button type="submit" variant="gold">Enviar</Button></form></Card>
    </div>
  );
}
