import { conversations as mock, notifications as mockNotifs } from "@/lib/mock";
import { demoGet, demoSet, uid, wait } from "@/lib/demoDb";
import type { Conversation, Notification } from "@/types";

// Mensagens e notificações: interface completa em demonstração.
// TODO(supabase): trocar por queries a conversations/messages/notifications e subscrever Realtime (ver docs/supabase.md).
export async function listConversations(): Promise<Conversation[]> { await wait(150); return demoGet<Conversation[]>("conversations", mock); }

export async function sendMessage(convId: string, text: string): Promise<Conversation[]> {
  const t = text.trim(); if (!t) throw new Error("Escreve uma mensagem.");
  const all = demoGet<Conversation[]>("conversations", mock);
  const next = all.map((c) => (c.id === convId ? { ...c, messages: [...c.messages, { id: uid("m"), from: "eu", text: t, time: new Date().toLocaleTimeString("pt-AO", { hour: "2-digit", minute: "2-digit" }) }] } : c));
  demoSet("conversations", next); return next;
}

export async function createConversation(title: string, group: boolean, members: string[]): Promise<Conversation[]> {
  if (title.trim().length < 2) throw new Error("Indica um nome para a conversa.");
  const all = demoGet<Conversation[]>("conversations", mock);
  const next = [{ id: uid("c"), title: title.trim(), group, members, messages: [] }, ...all];
  demoSet("conversations", next); return next;
}

export async function listNotifications(): Promise<Notification[]> { await wait(100); return demoGet<Notification[]>("notifications", mockNotifs); }
export async function markNotifications(id?: string): Promise<Notification[]> {
  const next = demoGet<Notification[]>("notifications", mockNotifs).map((n) => (!id || n.id === id ? { ...n, read: true } : n));
  demoSet("notifications", next); return next;
}
