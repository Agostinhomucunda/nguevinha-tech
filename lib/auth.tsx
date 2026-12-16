"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Role, SessionUser } from "@/types";
import { supabase } from "@/lib/supabase/client";
import { demoGet, demoSet } from "@/lib/demoDb";

interface AuthCtx {
  user: SessionUser | null;
  ready: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  demoAs: (role: Role) => void;
}

const Ctx = createContext<AuthCtx | null>(null);
const KEY = "session";

/** Em demonstração, o papel deriva do e-mail (ex.: admin@..., jurado@..., mod@...). */
function demoRole(email: string): Role {
  const e = email.toLowerCase();
  if (e.startsWith("admin")) return "administrador";
  if (e.startsWith("jurado") || e.startsWith("avaliador")) return "avaliador";
  if (e.startsWith("mod")) return "moderador";
  return "membro";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const client = supabase;
    if (!client) { setUser(demoGet<SessionUser | null>(KEY, null)); setReady(true); return; }
    const load = async (id?: string, email?: string) => {
      if (!id) { setUser(null); return; }
      const { data } = await client.from("profiles").select("full_name, role").eq("id", id).maybeSingle();
      setUser({ id, email: email ?? "", name: data?.full_name ?? "Utilizador", role: (data?.role as Role) ?? "membro" });
    };
    client.auth.getSession().then(async ({ data }) => { await load(data.session?.user.id, data.session?.user.email); setReady(true); });
    const { data: sub } = client.auth.onAuthStateChange((_e, s) => { void load(s?.user.id, s?.user.email); });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (supabase) { const { error } = await supabase.auth.signInWithPassword({ email, password }); if (error) throw new Error("E-mail ou palavra-passe incorretos."); return; }
    const u: SessionUser = { id: "demo-user", name: email.split("@")[0].replace(/[._]/g, " "), email, role: demoRole(email) };
    demoSet(KEY, u); setUser(u);
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    if (supabase) { const { error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } }); if (error) throw new Error(error.message); return; }
    const u: SessionUser = { id: "demo-user", name, email, role: "membro" };
    demoSet(KEY, u); setUser(u);
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    demoSet(KEY, null); setUser(null);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (supabase) { const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/entrar` }); if (error) throw new Error(error.message); }
  }, []);

  const demoAs = useCallback((role: Role) => {
    const names: Record<Role, string> = { visitante: "Visitante", membro: "Nelson", avaliador: "Jurado Demo", moderador: "Moderador Demo", administrador: "Admin Demo" };
    const u: SessionUser = { id: "demo-user", name: names[role], email: `${role}@demo.nguevinhatech.ao`, role };
    demoSet(KEY, u); setUser(u);
  }, []);

  const value = useMemo(() => ({ user, ready, signIn, signUp, signOut, resetPassword, demoAs }), [user, ready, signIn, signUp, signOut, resetPassword, demoAs]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return c;
}

export const staffRoles: Role[] = ["avaliador", "moderador", "administrador"];
export const canAccessAdmin = (r?: Role) => !!r && staffRoles.includes(r);
