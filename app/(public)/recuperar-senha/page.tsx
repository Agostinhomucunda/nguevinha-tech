"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCard } from "@/components/AuthCard";
import { Button, Input } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { safeInternalPath } from "@/lib/navigation";
import { isEmail } from "@/lib/validation";

function ResetPasswordForm() {
  const { resetPassword, updatePassword } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const isSetting = params.get("modo") === "definir";
  const destination = safeInternalPath(params.get("next"), "/dashboard");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    if (!isEmail(email)) { setError("Introduz um e-mail válido."); return; }
    setError(""); setLoading(true);
    try { await resetPassword(email, destination); setSent(true); } catch (err) { setError(err instanceof Error ? err.message : "Erro ao enviar."); } finally { setLoading(false); }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) { setError("A palavra-passe deve ter pelo menos 8 caracteres."); return; }
    if (password !== confirm) { setError("As palavras-passe não coincidem."); return; }
    setError(""); setLoading(true);
    try { await updatePassword(password); setSaved(true); } catch (err) { setError(err instanceof Error ? err.message : "Não foi possível alterar a palavra-passe."); } finally { setLoading(false); }
  }

  if (isSetting) return (
    <AuthCard title="Definir nova palavra-passe" subtitle="Escolhe uma palavra-passe nova para a tua conta." pose="pensando">
      {saved ? <div role="status" className="rounded-xl bg-[#DDF3EC] p-4 text-sm text-ok">Palavra-passe actualizada.<div className="mt-3"><Button variant="gold" onClick={() => router.replace(`/entrar?next=${encodeURIComponent(destination)}`)}>Voltar a entrar</Button></div></div> : (
        <form onSubmit={savePassword} className="space-y-4" noValidate>
          <Input label="Nova palavra-passe" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Input label="Confirmar palavra-passe" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          {error && <p role="alert" className="text-sm text-bad">{error}</p>}
          <Button type="submit" loading={loading} className="w-full" variant="gold">Guardar nova palavra-passe</Button>
        </form>
      )}
    </AuthCard>
  );

  return (
    <AuthCard title="Recuperar palavra-passe" subtitle="Enviamos-te um link para definires uma nova." pose="pensando">
      {sent ? <div role="status" className="rounded-xl bg-[#DDF3EC] p-4 text-sm text-ok">Se existir uma conta com este e-mail, vais receber as instruções em breve.<div className="mt-3"><Link href="/entrar" className="font-medium underline">Voltar a entrar</Link></div></div> : (
        <form onSubmit={sendLink} className="space-y-4" noValidate>
          <Input label="E-mail" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
          <Button type="submit" loading={loading} className="w-full" variant="gold">Enviar link</Button>
          <p className="text-center text-sm"><Link href="/entrar" className="text-brand hover:underline">Voltar</Link></p>
        </form>
      )}
    </AuthCard>
  );
}
export default function Page() { return <Suspense fallback={null}><ResetPasswordForm /></Suspense>; }
