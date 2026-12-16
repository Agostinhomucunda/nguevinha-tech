"use client";
import { useEffect, useState } from "react";
import { Button, Card, Checkbox, Input, PageHeader, Select, Tabs, Textarea } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/lib/auth";
import { demoGet, demoSet } from "@/lib/demoDb";
import { getProfileSettings, saveProfileSettings, type ProfileSettings } from "@/services/profiles";

const tabs = [{ id: "perfil", label: "Perfil" }, { id: "privacidade", label: "Privacidade e segurança" }, { id: "notificacoes", label: "Notificações" }, { id: "conta", label: "Conta" }];
export default function Page() {
  const { user, signOut } = useAuth();
  const toast = useToast();
  const [t, setT] = useState("perfil");
  const [s, setS] = useState<ProfileSettings & { notifChallenges: boolean; notifMessages: boolean; notifNews: boolean }>(() => demoGet("settings", { name: user?.name ?? "", bio: "", city: "", showEmail: false, showPhone: false, publishWork: true, notifChallenges: true, notifMessages: true, notifNews: false }));
  const [err, setErr] = useState("");
  useEffect(() => {
    if (!user) return;
    void getProfileSettings(user.id).then((profile) => setS((current) => ({ ...current, ...profile }))).catch((e: unknown) => setErr(e instanceof Error ? e.message : "Não foi possível carregar o perfil."));
  }, [user]);
  const save = () => {
    if (s.name.trim().length < 2) return setErr("Indica o teu nome.");
    setErr("");
    void saveProfileSettings(user?.id ?? "demo-user", s).then(() => { demoSet("settings", s); toast("Definições guardadas."); }).catch((e: unknown) => setErr(e instanceof Error ? e.message : "Não foi possível guardar as definições."));
  };
  return (<><PageHeader title="Definições" /><Tabs tabs={tabs} value={t} onChange={setT} />
    <Card className="max-w-2xl space-y-4">
      {t === "perfil" && <><Input label="Nome" value={s.name} onChange={(e) => setS({ ...s, name: e.target.value })} error={err} /><Input label="Cidade" value={s.city} onChange={(e) => setS({ ...s, city: e.target.value })} /><Textarea label="Sobre ti" value={s.bio} onChange={(e) => setS({ ...s, bio: e.target.value })} /></>}
      {t === "privacidade" && <><Checkbox checked={s.showEmail} onChange={(e) => setS({ ...s, showEmail: e.target.checked })} label="Mostrar o meu e-mail no perfil (não recomendado)" /><Checkbox checked={s.showPhone} onChange={(e) => setS({ ...s, showPhone: e.target.checked })} label="Mostrar o meu telefone no perfil (não recomendado)" /><Checkbox checked={s.publishWork} onChange={(e) => setS({ ...s, publishWork: e.target.checked })} label="Autorizo publicar os meus trabalhos premiados na biblioteca e no Hall da Fama" /><Select label="Quem pode enviar-me mensagens" options={["Todos os membros", "Só ligações", "Ninguém"]} onChange={() => {}} /></>}
      {t === "notificacoes" && <><Checkbox checked={s.notifChallenges} onChange={(e) => setS({ ...s, notifChallenges: e.target.checked })} label="Prazos e resultados de desafios" /><Checkbox checked={s.notifMessages} onChange={(e) => setS({ ...s, notifMessages: e.target.checked })} label="Mensagens e convites" /><Checkbox checked={s.notifNews} onChange={(e) => setS({ ...s, notifNews: e.target.checked })} label="Novidades da plataforma" /></>}
      {t === "conta" && <><p className="text-sm">E-mail: <strong>{user?.email}</strong></p><Button variant="outline" onClick={() => toast("Enviámos instruções para alterar a palavra-passe.", "info")}>Alterar palavra-passe</Button><Button variant="danger" onClick={() => signOut()}>Terminar sessão</Button></>}
      {t !== "conta" && <Button variant="gold" onClick={save}>Guardar</Button>}
    </Card></>);
}
