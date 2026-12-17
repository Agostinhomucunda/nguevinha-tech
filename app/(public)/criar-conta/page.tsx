"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCard } from "@/components/AuthCard";
import { GoogleIcon } from "@/components/GoogleIcon";
import { Button, Checkbox, Input } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { safeInternalPath } from "@/lib/navigation";
import { validateRegister, type Errors } from "@/lib/validation";

function CreateAccountForm() {
  const { signUp, signInWithGoogle, verifyEmailOtp, resendSignupOtp } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const destination = safeInternalPath(params.get("next"), "/onboarding");
  const [f, setF] = useState({ name: "", email: "", password: "", accept: false });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [awaitingOtp, setAwaitingOtp] = useState(false);
  const [otp, setOtp] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = validateRegister(f); setErrors(v); setMsg("");
    if (Object.keys(v).length) return;
    setLoading(true);
    try {
      const hasSession = await signUp(f.name, f.email, f.password, destination);
      if (!hasSession) { setAwaitingOtp(true); setMsg("Enviámos um código de 6 dígitos para o teu e-mail."); return; }
      router.replace(destination);
    } catch (err) { setMsg(err instanceof Error ? err.message : "Não foi possível criar a conta."); }
    finally { setLoading(false); }
  }
  async function confirmEmail(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setMsg("");
    try { await verifyEmailOtp(f.email, otp.trim()); router.replace(destination); } catch (err) { setMsg(err instanceof Error ? err.message : "Não foi possível verificar o código."); } finally { setLoading(false); }
  }
  async function resendCode() {
    setLoading(true); setMsg("");
    try { await resendSignupOtp(f.email); setMsg("Enviámos um novo código."); } catch (err) { setMsg(err instanceof Error ? err.message : "Não foi possível reenviar o código."); } finally { setLoading(false); }
  }
  async function continueWithGoogle() {
    setLoading(true); setMsg("");
    try { await signInWithGoogle(destination); } catch (err) { setMsg(err instanceof Error ? err.message : "Não foi possível continuar com Google."); setLoading(false); }
  }

  return (
    <AuthCard title="Criar conta" subtitle="Grátis. Leva menos de um minuto." pose="vitoria">
      {awaitingOtp ? <form onSubmit={confirmEmail} className="space-y-4" noValidate>
        <p className="text-sm text-muted">Introduz o código recebido em <strong>{f.email}</strong> para confirmar a conta.</p>
        <Input label="Código de verificação" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
        {msg && <p role="status" className="rounded-lg bg-brand-soft p-2 text-sm text-brand-dark">{msg}</p>}
        <Button type="submit" loading={loading} className="w-full" variant="gold">Confirmar e continuar</Button>
        <button type="button" onClick={() => void resendCode()} className="w-full text-sm text-brand hover:underline">Reenviar código</button>
      </form> : <form onSubmit={submit} className="space-y-4" noValidate>
        <Input label="Nome" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={errors.name} />
        <Input label="E-mail" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={errors.email} hint="O teu e-mail nunca é mostrado publicamente." />
        <Input label="Palavra-passe" type="password" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} error={errors.password} />
        <Checkbox checked={f.accept} onChange={(e) => setF({ ...f, accept: e.target.checked })} error={errors.accept} label={<>Aceito os termos de utilização e a política de privacidade.</>} />
        {msg && <p role="status" className="rounded-lg bg-brand-soft p-2 text-sm text-brand-dark">{msg}</p>}
        <Button type="submit" loading={loading} className="w-full" variant="gold">Criar conta</Button>
        {isSupabaseConfigured && <button type="button" onClick={() => void continueWithGoogle()} disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-line px-4 py-2 text-sm font-semibold text-brand hover:bg-brand-soft disabled:opacity-60"><GoogleIcon />Continuar com o Google</button>}
        <p className="text-center text-sm">Já tens conta? <Link href="/entrar" className="text-brand hover:underline">Entrar</Link></p>
      </form>}
    </AuthCard>
  );
}
export default function Page() { return <Suspense fallback={null}><CreateAccountForm /></Suspense>; }
