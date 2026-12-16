import Link from "next/link";
import { Logo } from "@/components/Logo";

export function Footer() {
  return (
    <footer className="mt-16 bg-brand-deep text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div><Logo dark className="h-9 w-auto" /><p className="mt-3 max-w-xs text-sm text-white/70">Desafios, talentos e comunidades em Angola. Participação gratuita; prémios financiados por patrocinadores.</p></div>
        <FooterCol title="Plataforma" links={[["Desafios", "/desafios"], ["Comunidades", "/comunidades"], ["Hall da Fama", "/hall-da-fama"], ["Classificações", "/ranking"]]} />
        <FooterCol title="Sobre" links={[["Como funciona", "/sobre"], ["Notícias", "/noticias"], ["Patrocinadores", "/patrocinadores"], ["Oportunidades", "/oportunidades"]]} />
        <FooterCol title="Apoio" links={[["Centro de ajuda", "/ajuda"], ["Entrar", "/entrar"], ["Criar conta", "/criar-conta"]]} />
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">© 2026 NguevinhaTech · Conteúdos de exemplo marcados como demonstração.</div>
    </footer>
  );
}
function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return <div><h3 className="mb-3 text-sm font-semibold text-gold">{title}</h3><ul className="space-y-2 text-sm">{links.map(([l, h]) => <li key={h}><Link href={h} className="text-white/80 hover:text-white">{l}</Link></li>)}</ul></div>;
}
