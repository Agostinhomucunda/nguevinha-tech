import { Mascot } from "@/components/Mascot";
import { Button, Card } from "@/components/ui";

const blocks = [
  ["Desafios gratuitos", "Participar não custa nada. Os prémios são financiados antecipadamente por patrocinadores; nunca cobramos inscrição nem fazemos apostas."],
  ["Avaliação justa", "Cada desafio tem uma grelha própria de critérios e pesos. O júri avalia e justifica; só administradores autorizados publicam os resultados."],
  ["Comunidades", "Encontra pessoas com os mesmos interesses, cria comunidades, conversa e colabora."],
  ["Portfólio e conquistas", "Os teus trabalhos, medalhas e participações ficam no teu perfil — só publicamos o que autorizares."],
];
export default function Page() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
        <div><h1 className="text-3xl font-extrabold text-brand-dark">Como funciona a NguevinhaTech</h1><p className="mt-3 text-muted">Uma comunidade de talentos angolanos, com os desafios como porta de entrada. Cria conta, escolhe um desafio, submete o teu trabalho e cresce.</p><div className="mt-5 flex gap-2"><Button href="/criar-conta" variant="gold">Criar conta</Button><Button href="/desafios" variant="outline">Ver desafios</Button></div></div>
        <Mascot pose="apresentando" className="h-60 w-auto" />
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">{blocks.map(([t, d]) => <Card key={t}><h2 className="font-semibold text-brand-dark">{t}</h2><p className="mt-1 text-sm text-muted">{d}</p></Card>)}</div>
      <h2 className="mt-12 text-xl font-bold text-brand-dark">Ciclo de um desafio</h2>
      <ol className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">{["Publicado", "Aberto", "Encerrado", "Em avaliação", "Resultados publicados"].map((s, i) => <li key={s} className="rounded-xl bg-brand-soft p-3 text-sm"><span className="font-bold text-brand">{i + 1}.</span> {s}</li>)}</ol>
    </div>
  );
}
