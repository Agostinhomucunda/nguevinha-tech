import { conversations as mock, notifications as mockNotifs } from "@/lib/mock";
import { demoGet, demoSet, uid, wait } from "@/lib/demoDb";
import type { Conversation, Notification } from "@/types";
import { supabase } from "@/lib/supabase/client";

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

function relativeTime(value: string) {
  const diff = Date.now() - new Date(value).getTime();
  if (diff < 60_000) return "agora";
  if (diff < 3_600_000) return `há ${Math.max(1, Math.floor(diff / 60_000))} min`;
  if (diff < 86_400_000) return `há ${Math.floor(diff / 3_600_000)} h`;
  return new Date(value).toLocaleDateString("pt-PT", { day: "2-digit", month: "short" });
}

export async function listNotifications(): Promise<Notification[]> {
  if (!supabase) { await wait(100); return demoGet<Notification[]>("notifications", mockNotifs); }
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return [];
  const { data, error } = await supabase.from("notifications").select("id, text, href, read, kind, created_at").eq("user_id", auth.user.id).order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((n) => ({ id: n.id, text: n.text, href: n.href ?? undefined, read: n.read, kind: n.kind === "erro" || n.kind === "sucesso" ? n.kind : "info", time: relativeTime(n.created_at) }));
}

export async function markNotifications(id?: string): Promise<Notification[]> {
  if (supabase) {
    const { data: auth } = await supabase.auth.getUser();
    if (auth.user) {
      let q = supabase.from("notifications").update({ read: true }).eq("user_id", auth.user.id);
      if (id) q = q.eq("id", id);
      const { error } = await q;
      if (error) throw new Error(error.message);
    }
    return listNotifications();
  }
  const next = demoGet<Notification[]>("notifications", mockNotifs).map((n) => (!id || n.id === id ? { ...n, read: true } : n));
  demoSet("notifications", next); return next;
}

export async function createNotification(userId: string, text: string, href?: string, kind: Notification["kind"] = "info") {
  if (supabase) {
    const { error } = await supabase.from("notifications").insert({ user_id: userId, text, href: href ?? null, kind: kind ?? "info" });
    if (error) throw new Error(error.message);
    return;
  }
  const next: Notification = { id: uid("notification"), text, href, kind, time: "agora", read: false };
  demoSet("notifications", [next, ...demoGet<Notification[]>("notifications", mockNotifs)]);
}

export async function broadcastNotification(text: string, href?: string, kind: Notification["kind"] = "info") {
  if (!text.trim()) throw new Error("Escreve a mensagem da notificação.");
  if (supabase) {
    const { data: profiles, error: profileError } = await supabase.from("profiles").select("id").limit(10000);
    if (profileError) throw new Error(profileError.message);
    const rows = (profiles ?? []).map((profile) => ({ user_id: profile.id, text: text.trim(), href: href || null, kind: kind ?? "info" }));
    if (rows.length) { const { error } = await supabase.from("notifications").insert(rows); if (error) throw new Error(error.message); }
    return rows.length;
  }
  const notification: Notification = { id: uid("notification"), text: text.trim(), href, kind, time: "agora", read: false };
  demoSet("notifications", [notification, ...demoGet<Notification[]>("notifications", mockNotifs)]);
  return 1;
}
