"use client";
import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { Spinner } from "@/components/ui";

/** Rotas que um visitante (sem sessão) pode ver. O resto exige login. As permissões reais vivem na RLS do Supabase. */
export function isPublicPath(p: string) {
  if (["/desafios", "/hall-da-fama", "/ranking", "/comunidades", "/noticias", "/patrocinadores", "/oportunidades", "/biblioteca"].includes(p)) return true;
  if (/^\/desafios\/[^/]+$/.test(p) || /^\/desafios\/[^/]+\/resultados$/.test(p)) return true;
  return false;
}

export function AuthGuard({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const blocked = ready && !user && !isPublicPath(path);
  useEffect(() => { if (blocked) router.replace(`/entrar?next=${encodeURIComponent(path)}`); }, [blocked, path, router]);
  if (!ready || blocked) return <Spinner label="A verificar sessão…" />;
  return <>{children}</>;
}
