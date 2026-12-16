"use client";
import Link from "next/link";
import { useState } from "react";
import { AuthCard } from "@/components/AuthCard";
import { Button, Input } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { isEmail } from "@/lib/validation";

export default function Page() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isEmail(email)) { setError("Introduz um e-mail válido."); return; }
    setError(""); setLoading(true);
    try { await resetPassword(email); setSent(true); } catch (err) { setError(err instanceof Error ? err.message : "Erro ao enviar."); } finally { setLoading(false); }
  }
  return (
    <AuthCard title="Recuperar palavra-passe" subtitle="Enviamos-te um link para definires uma nova." pose="pensando">
      {sent ? (
        <div role="status" className="rounded-xl bg-[#DDF3EC] p-4 text-sm text-ok">Se existir uma conta com este e-mail, vais receber as instruções em breve.<div className="mt-3"><Link href="/entrar" className="font-medium underline">Voltar a entrar</Link></div></div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Input label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
          <Button type="submit" loading={loading} className="w-full" variant="gold">Enviar link</Button>
          <p className="text-center text-sm"><Link href="/entrar" className="text-brand hover:underline">Voltar</Link></p>
        </form>
      )}
    </AuthCard>
  );
}
