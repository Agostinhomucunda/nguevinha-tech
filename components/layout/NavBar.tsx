"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, ChevronDown, Home, LogOut, Menu, MessageCircle, Moon, Settings, Shield, Sun, Trophy, User, Users, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui";
import { canAccessAdmin, useAuth } from "@/lib/auth";

const appLinks: [string, string][] = [["Início", "/dashboard"], ["Desafios", "/desafios"], ["Comunidades", "/comunidades"], ["Descobrir", "/pessoas"], ["Biblioteca", "/biblioteca"], ["Ranking", "/ranking"]];
const publicLinks: [string, string][] = [["Desafios", "/desafios"], ["Comunidades", "/comunidades"], ["Descobrir", "/pessoas"], ["Biblioteca", "/biblioteca"], ["Como funciona", "/sobre"]];
const moreLinks: [string, string][] = [["Hall da Fama", "/hall-da-fama"], ["Notícias", "/noticias"], ["Oportunidades", "/oportunidades"], ["Patrocinadores", "/patrocinadores"], ["Centro de ajuda", "/ajuda"]];

export function NavBar() {
  const { user, signOut } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("nguevinha-theme");
    const enabled = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(enabled);
    document.documentElement.classList.toggle("dark", enabled);
  }, []);
  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("nguevinha-theme", next ? "dark" : "light");
  };
  const links = user ? appLinks : publicLinks;
  const normalizedPath = path.length > 1 ? path.replace(/\/+$/, "") : path;
  const active = (h: string) => normalizedPath === h || (h !== "/dashboard" && normalizedPath.startsWith(h));
  const initial = (user?.name ?? "?").trim().charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
        <Logo />
        <nav aria-label="Principal" className="ml-4 hidden items-center gap-1 lg:flex">
          {links.map(([l, h]) => <Link key={h} href={user || h !== "/dashboard" ? h : "/"} aria-current={active(h) ? "page" : undefined} className={`rounded-lg px-3 py-2 text-sm font-medium ${active(h) ? "bg-brand-soft text-brand" : "text-ink hover:bg-brand-soft"}`}>{l}</Link>)}
          <div className="relative">
            <button type="button" onClick={() => setMoreOpen((v) => !v)} className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-brand-soft" aria-expanded={moreOpen}>Mais opções<ChevronDown className={`h-4 w-4 transition-transform ${moreOpen ? "rotate-180" : ""}`} /></button>
            {moreOpen && <div className="absolute left-0 top-full z-50 mt-2 w-52 rounded-card border border-line bg-white p-2 shadow-xl">{moreLinks.map(([l, h]) => <Link key={h} href={h} onClick={() => setMoreOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-ink hover:bg-brand-soft">{l}</Link>)}</div>}
          </div>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={toggleTheme} aria-label={dark ? "Ativar modo claro" : "Ativar modo escuro"} aria-pressed={dark} className="rounded-lg p-2 text-ink hover:bg-brand-soft"><span className="sr-only">{dark ? "Modo escuro ativo" : "Modo claro ativo"}</span>{dark ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}</button>
          {user ? (
            <>
              <Link href="/notificacoes" aria-label="Notificações" className="rounded-lg p-2 hover:bg-brand-soft"><Bell className="h-5 w-5" /></Link>
              <Link href="/mensagens" aria-label="Mensagens" className="hidden rounded-lg p-2 hover:bg-brand-soft sm:block"><MessageCircle className="h-5 w-5" /></Link>
              <div className="relative">
                <button onClick={() => setMenu((m) => !m)} aria-haspopup="menu" aria-expanded={menu} aria-label="Menu da conta" className="flex h-9 w-9 items-center justify-center rounded-full bg-brand font-semibold text-white">{initial}</button>
                {menu && (
                  <div role="menu" className="absolute right-0 mt-2 w-56 rounded-card border border-line bg-white p-2 shadow-card" onClick={() => setMenu(false)}>
                    <p className="px-3 py-2 text-xs text-muted">{user.name} · {user.role}</p>
                    <MenuLink href="/perfil" icon={<User className="h-4 w-4" />}>O meu perfil</MenuLink>
                    <MenuLink href="/participacoes" icon={<User className="h-4 w-4" />}>Minhas participações</MenuLink>
                    <MenuLink href="/definicoes" icon={<Settings className="h-4 w-4" />}>Definições</MenuLink>
                    {canAccessAdmin(user.role) && <MenuLink href="/admin" icon={<Shield className="h-4 w-4" />}>Back-office</MenuLink>}
                    <button role="menuitem" onClick={async () => { router.replace("/"); await signOut(); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-bad hover:bg-brand-soft"><LogOut className="h-4 w-4" />Sair</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <><Button href="/entrar" variant="ghost" size="sm">Entrar</Button><Button href="/criar-conta" variant="outline" size="sm" className="hidden sm:inline-flex">Criar conta</Button></>
          )}
          <Button href="/desafios" variant="gold" size="sm" className="hidden sm:inline-flex">Explorar desafios</Button>
          <button onClick={() => setOpen((o) => !o)} className="rounded-lg p-2 hover:bg-brand-soft lg:hidden" aria-label="Abrir menu" aria-expanded={open}>{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>
      {open && (
        <nav aria-label="Menu móvel" className="border-t border-line bg-white px-4 py-3 lg:hidden" onClick={() => setOpen(false)}>
          {[...links, ...(!user ? [["Criar conta", "/criar-conta"] as [string, string]] : []), ...(user ? [["Mensagens", "/mensagens"] as [string, string]] : []), ...moreLinks].map(([l, h]) => <Link key={h} href={h} className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-brand-soft">{l}</Link>)}
          <Button href="/desafios" variant="gold" className="mt-2 w-full">Explorar desafios</Button>
        </nav>
      )}
      {user && <nav aria-label="Navegação móvel" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(30,20,50,.08)] backdrop-blur lg:hidden">
        <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1">
          {([["Início", "/dashboard", Home], ["Desafios", "/desafios", Trophy], ["Comunidades", "/comunidades", Users], ["Mensagens", "/mensagens", MessageCircle], ["Perfil", "/perfil", User]] as const).map(([label, href, I]) => {
            const selected = active(href as string);
            return <Link key={href} href={href} aria-current={selected ? "page" : undefined} className={`flex h-full flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium ${selected ? "text-brand" : "text-muted hover:text-brand"}`}><I className="h-5 w-5" aria-hidden="true" /><span>{label}</span></Link>;
          })}
        </div>
      </nav>}
    </header>
  );
}
function MenuLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return <Link role="menuitem" href={href} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-brand-soft">{icon}{children}</Link>;
}
