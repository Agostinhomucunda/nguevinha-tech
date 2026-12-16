"use client";
import { ProfileView } from "@/features/ProfileView";
import { useAuth } from "@/lib/auth";
import { demoGet } from "@/lib/demoDb";
import type { Person } from "@/types";

export default function Page() {
  const { user } = useAuth();
  const ob = demoGet<{ interests?: string[]; skills?: string[]; area?: string; level?: string }>("onboarding", {});
  const p: Person = { id: user?.id ?? "eu", name: user?.name ?? "Eu", area: ob.area ?? "—", skills: ob.skills ?? [], interests: ob.interests ?? [], location: "Angola", level: ob.level ?? "Iniciante", xp: 1240, bio: "Completa o teu perfil em Definições.", badges: [], openToCollab: true };
  return <ProfileView p={p} own />;
}
