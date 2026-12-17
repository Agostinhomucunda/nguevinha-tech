"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Mascot } from "@/components/Mascot";
import { Button, Card, Chip, ProgressBar, Select, Spinner, Textarea } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { demoSet } from "@/lib/demoDb";
import { interestOptions, skillOptions } from "@/lib/mock";
import { useAuth } from "@/lib/auth";
import { saveOnboarding } from "@/services/profiles";
import type { ProfileGender } from "@/lib/avatars";

const steps = ["Interesses", "Hobbies e áreas", "Competências", "Nível", "Objetivos"];
const goals = ["Ganhar prémios", "Construir portfólio", "Aprender", "Conhecer pessoas", "Encontrar oportunidades"];

export default function Page() {
  const router = useRouter();
  const toast = useToast();
  const { user, ready, completeOnboarding } = useAuth();
  const [step, setStep] = useState(0);
  const [d, setD] = useState({ gender: "" as ProfileGender | "", interests: [] as string[], hobbies: "", area: "Tecnologia", skills: [] as string[], level: "Iniciante", goals: [] as string[] });
  const [error, setError] = useState("");
  useEffect(() => { if (ready && !user) router.replace(`/entrar?next=${encodeURIComponent("/onboarding")}`); }, [ready, user, router]);
  useEffect(() => { if (ready && user?.onboardingComplete) router.replace("/"); }, [ready, user?.onboardingComplete, router]);
  const toggle = (k: "interests" | "skills" | "goals", v: string) => setD((p) => ({ ...p, [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v] }));

  function next() {
    if (step === 0 && !d.gender) { setError("Escolhe o avatar de perfil."); return; }
    if (step === 0 && d.interests.length === 0) { setError("Escolhe pelo menos um interesse."); return; }
    if (step === 2 && d.skills.length === 0) { setError("Escolhe pelo menos uma competência."); return; }
    if (step === 4 && d.goals.length === 0) { setError("Escolhe pelo menos um objetivo."); return; }
    setError("");
    if (step < steps.length - 1) { setStep(step + 1); return; }
    if (!user) { setError("Inicia sessão para guardar o teu perfil."); return; }
    if (!d.gender) { setError("Escolhe o avatar de perfil."); return; }
    const onboarding = { ...d, gender: d.gender as ProfileGender };
    void saveOnboarding(user.id, onboarding).then(() => {
      completeOnboarding();
      toast("Perfil configurado! Bem-vindo à NguevinhaTech.");
      router.push("/dashboard");
    }).catch((e: unknown) => setError(e instanceof Error ? e.message : "Não foi possível guardar o perfil."));
  }
  if (!ready || !user) return <Spinner label="A verificar sessão…" />;
  return (
    <div className="mx-auto grid max-w-4xl gap-8 px-4 py-10 md:grid-cols-[1fr_240px]">
      <Card>
        <p className="text-sm text-muted">Passo {step + 1} de {steps.length} · {steps[step]}</p>
        <div className="my-3"><ProgressBar value={((step + 1) / steps.length) * 100} label="Progresso do onboarding" /></div>
        {step === 0 && <div className="space-y-5"><Select label="Avatar de perfil" options={["Escolhe uma opção", "Feminino", "Masculino"]} value={d.gender === "feminino" ? "Feminino" : d.gender === "masculino" ? "Masculino" : "Escolhe uma opção"} onChange={(e) => setD({ ...d, gender: e.target.value === "Feminino" ? "feminino" : e.target.value === "Masculino" ? "masculino" : "" })} /><Group title="Quais são os teus interesses?" items={interestOptions} sel={d.interests} on={(v) => toggle("interests", v)} /></div>}
        {step === 1 && <div className="space-y-4"><h2 className="text-lg font-bold text-brand-dark">Hobbies e área profissional ou de estudo</h2><Select label="Área principal" options={["Tecnologia", "Design", "Música", "Conteúdo", "Empreendedorismo", "Educação", "Outra"]} value={d.area} onChange={(e) => setD({ ...d, area: e.target.value })} /><Textarea label="Hobbies (opcional)" value={d.hobbies} onChange={(e) => setD({ ...d, hobbies: e.target.value })} /></div>}
        {step === 2 && <Group title="Que competências tens?" items={skillOptions} sel={d.skills} on={(v) => toggle("skills", v)} />}
        {step === 3 && <div className="space-y-4"><h2 className="text-lg font-bold text-brand-dark">Qual é o teu nível?</h2><Select label="Nível geral" options={["Iniciante", "Intermédio", "Avançado"]} value={d.level} onChange={(e) => setD({ ...d, level: e.target.value })} /></div>}
        {step === 4 && <Group title="O que queres alcançar?" items={goals} sel={d.goals} on={(v) => toggle("goals", v)} />}
        {error && <p role="alert" className="mt-3 text-sm text-bad">{error}</p>}
        <div className="mt-6 flex justify-between">
          <Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Voltar</Button>
          <div className="flex gap-2"><Button variant="ghost" onClick={() => router.push("/dashboard")}>Saltar</Button><Button variant="gold" onClick={next}>{step === steps.length - 1 ? "Concluir" : "Continuar"}</Button></div>
        </div>
      </Card>
      <div className="hidden justify-center md:flex"><Mascot pose="apresentando" className="h-64 w-auto" /></div>
    </div>
  );
}
function Group({ title, items, sel, on }: { title: string; items: string[]; sel: string[]; on: (v: string) => void }) {
  return <div><h2 className="mb-4 text-lg font-bold text-brand-dark">{title}</h2><div className="flex flex-wrap gap-2">{items.map((i) => <Chip key={i} active={sel.includes(i)} onClick={() => on(i)}>{i}</Chip>)}</div></div>;
}
