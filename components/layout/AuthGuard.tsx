"use client";
import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { Spinner } from "@/components/ui";

/** Rotas que um visitante (sem sessão) pode ver. O resto exige login. As permissões reais vivem na RLS do Supabase. */
export function isPublicPath(p: string) {
  const path = p.length > 1 ? p.replace(/\/+$/, "") : p;
  if (path === "/comunidades/criar") return false;
  if (["/desafios", "/hall-da-fama", "/ranking", "/comunidades", "/noticias", "/patrocinadores", "/oportunidades", "/biblioteca", "/pessoas"].includes(path)) return true;
  if (/^\/desafios\/[^/]+$/.test(path) || /^\/desafios\/[^/]+\/resultados$/.test(path) || /^\/comunidades\/[^/]+$/.test(path) || /^\/perfil\/[^/]+$/.test(path)) return true;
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
