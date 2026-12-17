"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCard } from "@/components/AuthCard";
import { GoogleIcon } from "@/components/GoogleIcon";
import { Button, Input } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { validateLogin, type Errors } from "@/lib/validation";
import { safeInternalPath } from "@/lib/navigation";
import type { Role } from "@/types";

function LoginForm() {
  const { signIn, signInWithGoogle, demoAs, user, ready } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeInternalPath(params.get("next"), "/dashboard");
  useEffect(() => { if (ready && user) router.replace(next); }, [ready, user, next, router]);
  const [f, setF] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = validateLogin(f); setErrors(v); setMsg("");
    if (Object.keys(v).length) return;
    setLoading(true);
    try { await signIn(f.email, f.password); router.replace(next); } catch (err) { setMsg(err instanceof Error ? err.message : "Não foi possível entrar."); } finally { setLoading(false); }
  }
  async function continueWithGoogle() {
    setLoading(true); setMsg("");
    try { await signInWithGoogle(next); } catch (err) { setMsg(err instanceof Error ? err.message : "Não foi possível entrar com Google."); setLoading(false); }
  }
  const quick = (r: Role, to = "/dashboard") => { demoAs(r); router.push(to); };

  return (
    <AuthCard title="Entrar" subtitle="Bem-vindo de volta! Continua os teus desafios.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Input label="E-mail" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={errors.email} />
        <Input label="Palavra-passe" type="password" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} error={errors.password} />
        {msg && <p role="alert" className="rounded-lg bg-[#FBE3E5] p-2 text-sm text-bad">{msg}</p>}
        <Button type="submit" loading={loading} className="w-full" variant="gold">Entrar</Button>
        {isSupabaseConfigured && <button type="button" onClick={() => void continueWithGoogle()} disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-line px-4 py-2 text-sm font-semibold text-brand hover:bg-brand-soft disabled:opacity-60"><GoogleIcon />Continuar com o Google</button>}
        <div className="flex justify-between text-sm"><Link href={`/recuperar-senha?next=${encodeURIComponent(next)}`} className="text-brand hover:underline">Esqueci a palavra-passe</Link><Link href={`/criar-conta?next=${encodeURIComponent(next)}`} className="text-brand hover:underline">Criar conta</Link></div>
      </form>
      {!isSupabaseConfigured && (
        <div className="mt-6 rounded-xl bg-brand-soft p-4">
          <p className="mb-2 text-xs font-semibold text-brand-dark">Modo demonstração — entrar como:</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => quick("membro")}>Membro</Button>
            <Button size="sm" variant="outline" onClick={() => quick("avaliador", "/admin/avaliacao")}>Avaliador</Button>
            <Button size="sm" variant="outline" onClick={() => quick("moderador", "/admin")}>Moderador</Button>
            <Button size="sm" variant="outline" onClick={() => quick("administrador", "/admin")}>Administrador</Button>
          </div>
        </div>
      )}
    </AuthCard>
  );
}
export default function Page() { return <Suspense fallback={null}><LoginForm /></Suspense>; }
