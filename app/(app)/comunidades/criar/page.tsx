"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Chip, Input, PageHeader, Select, Textarea } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/lib/auth";
import { categories } from "@/lib/mock";
import { createCommunity } from "@/services/communities";
import type { Community } from "@/types";

export default function Page() {
  const { user } = useAuth(); const router = useRouter(); const toast = useToast();
  const [f, setF] = useState({ name: "", description: "", privacy: "publica" as Community["privacy"], rules: "" });
  const [tags, setTags] = useState<string[]>([]);
  const [e, setE] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!user) { toast("Inicia sessão para criar uma comunidade.", "error"); router.replace(`/entrar?next=${encodeURIComponent("/comunidades/criar")}`); return; }
    const er: Record<string, string> = {};
    if (f.name.trim().length < 3) er.name = "Nome com pelo menos 3 caracteres.";
    if (f.description.trim().length < 10) er.description = "Descreve a comunidade (mín. 10 caracteres).";
    if (!tags.length) er.tags = "Escolhe pelo menos uma categoria.";
    setE(er); if (Object.keys(er).length) return;
    setLoading(true);
    try { const c = await createCommunity(user.id, { ...f, tags, rules: f.rules.split("\n").map((r) => r.trim()).filter(Boolean) }); toast("Comunidade criada!"); router.push(`/comunidades/${c.id}`); } catch (x) { toast(x instanceof Error ? x.message : "Erro ao criar.", "error"); } finally { setLoading(false); }
  }
  return (<><PageHeader title="Criar comunidade" /><Card className="max-w-2xl"><form onSubmit={submit} className="space-y-4" noValidate>
    <Input label="Nome" value={f.name} onChange={(x) => setF({ ...f, name: x.target.value })} error={e.name} />
    <Textarea label="Descrição" value={f.description} onChange={(x) => setF({ ...f, description: x.target.value })} error={e.description} />
    <div><p className="mb-1 text-sm font-medium">Categorias</p><div className="flex flex-wrap gap-2">{categories.map((c) => <Chip key={c} active={tags.includes(c)} onClick={() => setTags((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]))}>{c}</Chip>)}</div>{e.tags && <p role="alert" className="mt-1 text-xs text-bad">{e.tags}</p>}</div>
    <Select label="Privacidade" options={["publica", "privada", "convite"]} value={f.privacy} onChange={(x) => setF({ ...f, privacy: x.target.value as Community["privacy"] })} />
    <Textarea label="Regras (uma por linha)" value={f.rules} onChange={(x) => setF({ ...f, rules: x.target.value })} />
    <Button type="submit" variant="gold" loading={loading}>Criar comunidade</Button></form></Card></>);
}
