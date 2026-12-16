"use client";
import { useState } from "react";
import { ArrowLeft, Users } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { Button, Card, ErrorState, Input, Modal, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useAsync } from "@/lib/useAsync";
import { createConversation, listConversations, sendMessage } from "@/services/messages";
import type { Conversation } from "@/types";

export default function Page() {
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync<Conversation[]>(listConversations, []);
  const [sel, setSel] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [modal, setModal] = useState(false);
  const [title, setTitle] = useState("");
  const [group, setGroup] = useState(false);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const conv = data.find((c) => c.id === (sel ?? data[0]?.id));
  async function send(e: React.FormEvent) {
    e.preventDefault(); if (!conv) return;
    try { setData(await sendMessage(conv.id, text)); setText(""); } catch (x) { toast(x instanceof Error ? x.message : "Erro", "error"); }
  }
  async function create() {
    try { const n = await createConversation(title, group, []); setData(n); setSel(n[0].id); setModal(false); setTitle(""); } catch (x) { toast(x instanceof Error ? x.message : "Erro", "error"); }
  }
  return (
    <>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-bold text-brand-dark">Mensagens</h1><Button variant="gold" onClick={() => setModal(true)}>Nova conversa</Button></div>
      <div className="grid gap-4 md:grid-cols-[280px_1fr]">
        <Card className={`${sel ? "hidden md:block" : ""} max-h-[60vh] overflow-auto p-2`}><ul>{data.map((c) => <li key={c.id}><button onClick={() => setSel(c.id)} aria-current={conv?.id === c.id} className={`flex w-full items-center gap-2 rounded-lg p-3 text-left text-sm ${conv?.id === c.id ? "bg-brand-soft" : "hover:bg-brand-soft"}`}>{c.group ? <Users className="h-5 w-5 text-brand" /> : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{c.title[0]}</span>}<span className="min-w-0"><span className="block truncate font-medium">{c.title}</span><span className="block truncate text-xs text-muted">{c.messages.at(-1)?.text ?? "Sem mensagens"}</span></span></button></li>)}</ul>{data.length === 0 && <EmptyState title="Sem conversas" pose="tablet" />}</Card>
        {conv && (
          <Card className={`${sel ? "" : "hidden md:flex"} flex h-[60vh] flex-col p-0`}><div className="flex items-center gap-2 border-b border-line p-3 font-semibold"><button type="button" onClick={() => setSel(null)} aria-label="Voltar à lista de conversas" className="rounded-lg p-1 hover:bg-brand-soft md:hidden"><ArrowLeft className="h-5 w-5" /></button><span className="truncate">{conv.title}</span></div>
            <div className="flex-1 space-y-2 overflow-auto p-4" aria-live="polite">{conv.messages.length === 0 && <p className="text-sm text-muted">Diz olá 👋</p>}{conv.messages.map((m) => <div key={m.id} className={`flex ${m.from === "eu" ? "justify-end" : ""}`}><p className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${m.from === "eu" ? "bg-brand text-white" : "bg-brand-soft"}`}>{conv.group && m.from !== "eu" && <strong className="block text-xs">{m.from}</strong>}{m.text}<span className="ml-2 text-[10px] opacity-60">{m.time}</span></p></div>)}</div>
            <form onSubmit={send} className="flex gap-2 border-t border-line p-3"><input aria-label="Mensagem" value={text} onChange={(e) => setText(e.target.value)} placeholder="Escreve uma mensagem…" className="flex-1 rounded-btn border border-line px-3 py-2 text-sm" /><Button type="submit" variant="gold">Enviar</Button></form></Card>
        )}
      </div>
      <Modal open={modal} onClose={() => setModal(false)} title="Nova conversa"><div className="space-y-3"><Input label="Nome da conversa ou pessoa" value={title} onChange={(e) => setTitle(e.target.value)} /><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={group} onChange={(e) => setGroup(e.target.checked)} className="accent-[#7024D6]" />Conversa de grupo</label><div className="flex justify-end"><Button variant="gold" onClick={create}>Criar</Button></div></div></Modal>
    </>
  );
}
