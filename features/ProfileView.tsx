"use client";
import Link from "next/link";
import { Award } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { Mascot } from "@/components/Mascot";
import { MembershipCard } from "@/components/MembershipCard";
import { useToast } from "@/components/Toast";
import type { Person } from "@/types";
import { avatarForName } from "@/lib/avatars";

export function ProfileView({ p, own }: { p: Person; own?: boolean }) {
  const toast = useToast();
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="space-y-4">
        <MembershipCard variant="profile" name={p.name} level={p.level} xp={p.xp} avatar={p.avatar ?? avatarForName(p.name)} actions={own ? <Button href="/definicoes" variant="outline" size="sm" className="border-white/40 bg-white/10 text-white hover:bg-white/20">Editar perfil</Button> : <div className="flex gap-2"><Button size="sm" onClick={() => toast(`Pedido de ligação enviado a ${p.name}.`)}>Ligar</Button><Button size="sm" variant="outline" href="/mensagens" className="border-white/40 bg-white/10 text-white hover:bg-white/20">Mensagem</Button></div>} />
        <Card><h2 className="font-semibold">Competências e interesses</h2><div className="mt-2 flex flex-wrap gap-1.5">{p.skills.map((s) => <Badge key={s}>{s}</Badge>)}{p.interests.map((s) => <Badge key={s} tone="gray">{s}</Badge>)}</div></Card>
        <Card><h2 className="font-semibold">Portfólio</h2><p className="mt-1 text-sm text-muted">Só mostramos trabalhos que o autor autorizou publicar. <Link href="/biblioteca" className="text-brand underline">Ver biblioteca</Link></p></Card>
      </div>
      <aside className="space-y-4"><Card><h2 className="font-semibold">Conquistas</h2>{p.badges.length ? <ul className="mt-2 space-y-1 text-sm">{p.badges.map((b) => <li key={b} className="flex items-center gap-2"><Award className="h-4 w-4 text-gold-hover" />{b}</li>)}</ul> : <p className="mt-1 text-sm text-muted">Ainda sem conquistas.</p>}</Card><div className="flex justify-center"><Mascot pose="joinha" className="h-36 w-auto" /></div></aside>
    </div>
  );
}
