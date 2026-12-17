"use client";
import { useState } from "react";
import { BellRing, CheckCircle2, ExternalLink } from "lucide-react";
import { Badge, Button, Card, Input, PageHeader, Select, Textarea } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { broadcastNotification } from "@/services/messages";
import type { Notification } from "@/types";

export default function Page() {
  const toast = useToast();
  const [text, setText] = useState("");
  const [href, setHref] = useState("");
  const [kind, setKind] = useState<NonNullable<Notification["kind"]>>("info");
  const [loading, setLoading] = useState(false);
  async function send() {
    setLoading(true);
    try {
      const count = await broadcastNotification(text, href, kind);
      toast(`Notificação enviada a ${count} utilizador(es).`);
      setText(""); setHref(""); setKind("info");
    } catch (e) { toast(e instanceof Error ? e.message : "Não foi possível enviar a notificação.", "error"); }
    finally { setLoading(false); }
  }
  return <><PageHeader title="Enviar notificações" subtitle="Comunica uma atualização importante a todos os utilizadores da plataforma." />
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <Card className="border-white/50 bg-white/65 shadow-xl shadow-brand/5 backdrop-blur-xl"><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand/10 text-brand"><BellRing className="h-5 w-5" /></span><div><h2 className="font-bold text-brand-dark">Nova notificação global</h2><p className="text-xs text-muted">Todos os utilizadores receberão esta mensagem no sino.</p></div></div>
        <div className="mt-5 space-y-4"><Textarea label="Mensagem" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ex.: Os resultados do desafio já estão disponíveis." rows={4} /><Select label="Tipo" options={[{ value: "info", label: "Informação" }, { value: "sucesso", label: "Sucesso" }, { value: "erro", label: "Alerta / erro" }]} value={kind} onChange={(e) => setKind(e.target.value as NonNullable<Notification["kind"]>)} /><Input label="Página para abrir (opcional)" value={href} onChange={(e) => setHref(e.target.value)} placeholder="/desafios/app-bairro/resultados" hint="Usa um caminho interno, começando por /." /><Button variant="gold" loading={loading} onClick={send}>Enviar para todos</Button></div>
      </Card>
      <Card className="border-white/50 bg-white/60 shadow-xl shadow-brand/5 backdrop-blur-xl"><h2 className="font-semibold text-brand-dark">Pré-visualização</h2><div className={`mt-4 rounded-2xl border p-4 ${kind === "erro" ? "border-bad/20 bg-bad/5" : kind === "sucesso" ? "border-ok/20 bg-ok/5" : "border-brand/20 bg-brand/5"}`}><div className="flex items-start gap-3">{kind === "sucesso" ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-ok" /> : <BellRing className="mt-0.5 h-5 w-5 shrink-0 text-brand" />}<div className="min-w-0"><Badge tone={kind === "erro" ? "bad" : kind === "sucesso" ? "ok" : "brand"}>{kind === "erro" ? "Alerta" : kind === "sucesso" ? "Sucesso" : "Informação"}</Badge><p className="mt-2 text-sm font-medium">{text.trim() || "A mensagem aparecerá aqui."}</p>{href && <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-brand">Abrir página <ExternalLink className="h-3 w-3" /></p>}</div></div></div><p className="mt-4 text-xs leading-relaxed text-muted">As notificações não lidas aparecem com contador no sino. Ao abrir uma notificação, ela fica automaticamente marcada como lida.</p></Card>
    </div></>;
}
