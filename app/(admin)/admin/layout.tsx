"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { BarChart3, BellRing, BookImage, ClipboardCheck, Flag, Gift, Handshake, Trophy, Users, Swords } from "lucide-react";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { NavBar } from "@/components/layout/NavBar";
import { Spinner } from "@/components/ui";
import { canAccessAdmin, useAuth } from "@/lib/auth";
import type { Role } from "@/types";

const items: { href: string; label: string; group: string; icon: React.ReactNode; roles: Role[] }[] = [
  { href: "/admin", label: "Painel", group: "Visão geral", icon: <BarChart3 className="h-4 w-4" />, roles: ["administrador", "moderador", "avaliador"] },
  { href: "/admin/participantes", label: "Participantes e submissões", group: "Operação", icon: <Users className="h-4 w-4" />, roles: ["administrador"] },
  { href: "/admin/avaliacao", label: "Avaliação (júri)", group: "Operação", icon: <ClipboardCheck className="h-4 w-4" />, roles: ["administrador", "avaliador"] },
  { href: "/admin/resultados", label: "Resultados", group: "Operação", icon: <Trophy className="h-4 w-4" />, roles: ["administrador"] },
  { href: "/admin/levantamentos", label: "Prémios e levantamentos", group: "Operação", icon: <Gift className="h-4 w-4" />, roles: ["administrador"] },
  { href: "/admin/desafios", label: "Desafios", group: "Conteúdo", icon: <Swords className="h-4 w-4" />, roles: ["administrador"] },
  { href: "/admin/biblioteca", label: "Biblioteca", group: "Conteúdo", icon: <BookImage className="h-4 w-4" />, roles: ["administrador", "moderador"] },
  { href: "/admin/moderacao", label: "Denúncias e moderação", group: "Comunidade e segurança", icon: <Flag className="h-4 w-4" />, roles: ["administrador", "moderador"] },
  { href: "/admin/patrocinadores", label: "Patrocinadores", group: "Configuração", icon: <Handshake className="h-4 w-4" />, roles: ["administrador"] },
  { href: "/admin/notificacoes", label: "Enviar notificações", group: "Configuração", icon: <BellRing className="h-4 w-4" />, roles: ["administrador"] },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const allowed = canAccessAdmin(user?.role, user?.email);
  const normalizedPath = path.length > 1 ? path.replace(/\/+$/, "") : path;
  const here = [...items].sort((a, b) => b.href.length - a.href.length).find((i) => normalizedPath === i.href || normalizedPath.startsWith(`${i.href}/`));
  const roleOk = !!here && !!user && here.roles.includes(user.role);
  useEffect(() => { if (ready && !user) router.replace(`/entrar?next=${encodeURIComponent(path)}`); }, [ready, user, path, router]);

  if (!ready || !user) return <Spinner label="A verificar sessão…" />;
  if (!allowed || !roleOk) return (<><NavBar /><main id="conteudo" className="mx-auto max-w-xl p-10 text-center"><h1 className="text-xl font-bold text-brand-dark">Sem permissão</h1><p className="mt-2 text-sm text-muted">Esta área está reservada ao administrador autorizado.</p><Link href="/dashboard" className="mt-4 inline-block text-brand underline">Voltar ao início</Link></main></>);

  return (
    <>
      <DemoBanner /><NavBar />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[230px_1fr]">
        <nav aria-label="Back-office" className="flex gap-1 overflow-x-auto lg:flex-col">
          {[...new Set(items.map((i) => i.group))].map((group) => {
            const groupItems = items.filter((i) => i.group === group && i.roles.includes(user.role));
            if (!groupItems.length) return null;
            return <div key={group} className="flex shrink-0 gap-1 lg:flex-col"><p className="hidden px-3 pb-1 pt-3 text-[10px] font-bold uppercase tracking-wider text-muted lg:block">{group}</p>{groupItems.map((i) => (
              <Link key={i.href} href={i.href} aria-current={path === i.href ? "page" : undefined} className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${path === i.href ? "bg-brand text-white" : "hover:bg-brand-soft"}`}>{i.icon}{i.label}</Link>
            ))}</div>;
          })}
        </nav>
        <main id="conteudo">{children}</main>
      </div>
    </>
  );
}
