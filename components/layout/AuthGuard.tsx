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
  if (/^\/desafios\/[^/]+$/.test(path) || /^\/desafios\/[^/]+\/resultados$/.test(path) || /^\/perfil\/[^/]+$/.test(path)) return true;
  return false;
}

export function AuthGuard({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const blocked = ready && !user && !isPublicPath(path);
  const needsOnboarding = ready && !!user && user.onboardingComplete === false && path !== "/onboarding";
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", onPageShow);
    if (blocked) router.replace(`/entrar?next=${encodeURIComponent(path)}`);
    else if (needsOnboarding) router.replace("/onboarding");
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [blocked, needsOnboarding, path, router]);
  if (!ready || blocked || needsOnboarding) return <Spinner label="A verificar o teu perfil…" />;
  return <>{children}</>;
}
