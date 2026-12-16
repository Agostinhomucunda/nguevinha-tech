"use client";
import { useState } from "react";
import { Mascot } from "@/components/Mascot";
import { Button, Card, Input, PageHeader, Textarea } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { isEmail } from "@/lib/validation";
import { proposeSponsoredChallenge } from "@/services/content";

export default function Page() {
  const toast = useToast();
  const [f, setF] = useState({ company: "", email: "", theme: "", budget: "", message: "" });
  const [e, setE] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const er: Record<string, string> = {};
    if (f.company.trim().length < 2) er.company = "Indica a organização.";
    if (!isEmail(f.email)) er.email = "E-mail inválido.";
    if (f.theme.trim().length < 5) er.theme = "Descreve o tema do desafio.";
    setE(er); if (Object.keys(er).length) return;
    setLoading(true); await proposeSponsoredChallenge(f); setLoading(false); toast("Proposta enviada. A equipa entra em contacto."); setF({ company: "", email: "", theme: "", budget: "", message: "" });
  }
  return (<><PageHeader title="Patrocinadores e parceiros" subtitle="Propõe um desafio, financia os prémios e encontra talento." />
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]"><Card><form onSubmit={submit} className="space-y-4" noValidate><Input label="Organização" value={f.company} onChange={(x) => setF({ ...f, company: x.target.value })} error={e.company} /><Input label="E-mail de contacto" value={f.email} onChange={(x) => setF({ ...f, email: x.target.value })} error={e.email} /><Input label="Tema do desafio" value={f.theme} onChange={(x) => setF({ ...f, theme: x.target.value })} error={e.theme} /><Input label="Orçamento de prémios (Kz, opcional)" value={f.budget} onChange={(x) => setF({ ...f, budget: x.target.value })} /><Textarea label="Mensagem (opcional)" value={f.message} onChange={(x) => setF({ ...f, message: x.target.value })} /><Button type="submit" variant="gold" loading={loading}>Enviar proposta</Button></form></Card><div className="flex justify-center"><Mascot pose="apresentando" className="h-64 w-auto" /></div></div></>);
}
