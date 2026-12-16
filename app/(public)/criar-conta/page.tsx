"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCard } from "@/components/AuthCard";
import { Button, Checkbox, Input } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { safeInternalPath } from "@/lib/navigation";
import { validateRegister, type Errors } from "@/lib/validation";

function CreateAccountForm() {
  const { signUp } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const destination = safeInternalPath(params.get("next"), "/onboarding");
  const [f, setF] = useState({ name: "", email: "", password: "", accept: false });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = validateRegister(f); setErrors(v); setMsg("");
    if (Object.keys(v).length) return;
    setLoading(true);
    try {
      const hasSession = await signUp(f.name, f.email, f.password, destination);
      if (!hasSession) { setMsg("A conta foi criada. Confirma o teu e-mail e entra para continuares."); return; }
      router.replace(destination);
    } catch (err) { setMsg(err instanceof Error ? err.message : "Não foi possível criar a conta."); }
    finally { setLoading(false); }
  }

  return (
    <AuthCard title="Criar conta" subtitle="Grátis. Leva menos de um minuto." pose="vitoria">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Input label="Nome" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={errors.name} />
        <Input label="E-mail" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={errors.email} hint="O teu e-mail nunca é mostrado publicamente." />
        <Input label="Palavra-passe" type="password" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} error={errors.password} />
        <Checkbox checked={f.accept} onChange={(e) => setF({ ...f, accept: e.target.checked })} error={errors.accept} label={<>Aceito os termos de utilização e a política de privacidade.</>} />
        {msg && <p role="status" className="rounded-lg bg-brand-soft p-2 text-sm text-brand-dark">{msg}</p>}
        <Button type="submit" loading={loading} className="w-full" variant="gold">Criar conta</Button>
        <p className="text-center text-sm">Já tens conta? <Link href="/entrar" className="text-brand hover:underline">Entrar</Link></p>
      </form>
    </AuthCard>
  );
}
export default function Page() { return <Suspense fallback={null}><CreateAccountForm /></Suspense>; }
