"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Role, SessionUser } from "@/types";
import { supabase } from "@/lib/supabase/client";
import { demoGet, demoSet } from "@/lib/demoDb";
import { safeInternalPath } from "@/lib/navigation";

interface AuthCtx {
  user: SessionUser | null;
  ready: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: (next?: string) => Promise<void>;
  verifyEmailOtp: (email: string, token: string) => Promise<void>;
  resendSignupOtp: (email: string) => Promise<void>;
  signUp: (name: string, email: string, password: string, next?: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  resetPassword: (email: string, next?: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  completeOnboarding: () => void;
  demoAs: (role: Role) => void;
}

const Ctx = createContext<AuthCtx | null>(null);
const KEY = "session";

/** Em demonstração, o papel deriva do e-mail (ex.: admin@..., jurado@..., mod@...). */
export const ADMIN_EMAIL = "angolano840@gmail.com";
export const isAdminEmail = (email?: string) => email?.trim().toLowerCase() === ADMIN_EMAIL;

function demoRole(email: string): Role {
  const e = email.toLowerCase();
  if (isAdminEmail(e)) return "administrador";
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
      const fallback: SessionUser = { id, email: email ?? "", name: "Utilizador", role: "membro", onboardingComplete: false };
      try {
        const { data } = await client.from("profiles").select("full_name, role, area, onboarding_completed").eq("id", id).maybeSingle();
        setUser({ id, email: email ?? "", name: data?.full_name ?? "Utilizador", role: (data?.role as Role) ?? "membro", onboardingComplete: data?.onboarding_completed ?? !!data?.area });
      } catch {
        // A sessão OAuth continua válida mesmo que o perfil ainda não esteja disponível.
        setUser(fallback);
      }
    };
    client.auth.getSession().then(async ({ data }) => { await load(data.session?.user.id, data.session?.user.email); setReady(true); }).catch(() => setReady(true));
    const { data: sub } = client.auth.onAuthStateChange((_e, s) => {
      // Não consultar o Supabase dentro deste callback: o SDK mantém um lock
      // interno durante o evento e uma consulta aqui pode bloquear o retorno OAuth.
      window.setTimeout(() => { void load(s?.user.id, s?.user.email); }, 0);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) throw new Error("E-mail ou palavra-passe incorretos.");
      const id = data.user.id;
      const emailValue = data.user.email ?? email;
      setUser({ id, email: emailValue, name: data.user.user_metadata?.full_name ?? emailValue.split("@")[0], role: "membro", onboardingComplete: false });
      setReady(true);
      void supabase.from("profiles").select("full_name, role, area, onboarding_completed").eq("id", id).maybeSingle().then(({ data: profile }) => {
        setUser((current) => current?.id === id ? { id, email: emailValue, name: profile?.full_name ?? current.name, role: (profile?.role as Role) ?? "membro", onboardingComplete: profile?.onboarding_completed ?? !!profile?.area } : current);
      });
      return;
    }
    const u: SessionUser = { id: "demo-user", name: email.split("@")[0].replace(/[._]/g, " "), email, role: demoRole(email) };
    demoSet(KEY, u); setUser(u);
  }, []);

  const signInWithGoogle = useCallback(async (next = "/dashboard") => {
    if (!supabase) throw new Error("O login com Google só está disponível quando o Supabase está configurado.");
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    const redirectTo = `${window.location.origin}${basePath}/entrar?next=${encodeURIComponent(safeInternalPath(next, "/dashboard"))}`;
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
    if (error) throw new Error(error.message);
  }, []);

  const verifyEmailOtp = useCallback(async (email: string, token: string) => {
    if (!supabase) throw new Error("A verificação por código só está disponível quando o Supabase está configurado.");
    const { data, error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
    if (error || !data.user) throw new Error(error?.message ?? "O código está incorreto ou expirou.");
    const profile = await supabase.from("profiles").select("full_name, role, area, onboarding_completed").eq("id", data.user.id).maybeSingle();
    setUser({ id: data.user.id, email: data.user.email ?? email, name: profile.data?.full_name ?? data.user.user_metadata?.full_name ?? email.split("@")[0], role: (profile.data?.role as Role) ?? "membro", onboardingComplete: profile.data?.onboarding_completed ?? !!profile.data?.area });
    setReady(true);
  }, []);

  const resendSignupOtp = useCallback(async (email: string) => {
    if (!supabase) throw new Error("O reenvio do código só está disponível quando o Supabase está configurado.");
    const { error } = await supabase.auth.resend({ type: "signup", email });
    if (error) throw new Error(error.message);
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string, next = "/onboarding") => {
    if (supabase) {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
      const emailRedirectTo = `${window.location.origin}${basePath}/entrar?next=${encodeURIComponent(next)}`;
      const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo } });
      if (error) throw new Error(error.message);
      if (!data.session || !data.user) return false;
      setUser({ id: data.user.id, email: data.user.email ?? email, name: data.user.user_metadata?.full_name ?? name, role: "membro", onboardingComplete: false });
      setReady(true);
      return true;
    }
    const u: SessionUser = { id: "demo-user", name, email, role: "membro" };
    demoSet(KEY, u); setUser(u);
    return true;
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    demoSet(KEY, null); setUser(null);
  }, []);

  const resetPassword = useCallback(async (email: string, next?: string) => {
    if (!supabase) throw new Error("A recuperação por e-mail não está disponível no modo demonstração.");
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    const destination = safeInternalPath(next, "/dashboard");
    const redirectTo = `${window.location.origin}${basePath}/recuperar-senha?modo=definir&next=${encodeURIComponent(destination)}`;
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) throw new Error(error.message);
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    if (!supabase) throw new Error("A alteração de palavra-passe não está disponível no modo demonstração.");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw new Error(error.message);
  }, []);

  const completeOnboarding = useCallback(() => {
    setUser((current) => current ? { ...current, onboardingComplete: true } : current);
  }, []);

  const demoAs = useCallback((role: Role) => {
    const names: Record<Role, string> = { visitante: "Visitante", membro: "Nelson", avaliador: "Jurado Demo", moderador: "Moderador Demo", administrador: "Admin Demo" };
    const u: SessionUser = { id: "demo-user", name: names[role], email: `${role}@demo.nguevinhatech.ao`, role };
    demoSet(KEY, u); setUser(u);
  }, []);

  const value = useMemo(() => ({ user, ready, signIn, signInWithGoogle, verifyEmailOtp, resendSignupOtp, signUp, signOut, resetPassword, updatePassword, completeOnboarding, demoAs }), [user, ready, signIn, signInWithGoogle, verifyEmailOtp, resendSignupOtp, signUp, signOut, resetPassword, updatePassword, completeOnboarding, demoAs]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return c;
}

export const staffRoles: Role[] = ["avaliador", "moderador", "administrador"];
export const canAccessAdmin = (r?: Role, email?: string) => !!r && staffRoles.includes(r) && isAdminEmail(email);
