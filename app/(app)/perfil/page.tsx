"use client";
import { useEffect, useState } from "react";
import { ProfileView } from "@/features/ProfileView";
import { useAuth } from "@/lib/auth";
import { getOwnProfile } from "@/services/profiles";
import type { Person } from "@/types";

export default function Page() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Person | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }
    void getOwnProfile(user.id)
      .then(setProfile)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Não foi possível carregar o perfil."));
  }, [user]);

  if (error) return <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>;
  if (!profile) return <p className="text-sm text-muted">A carregar o teu perfil…</p>;
  return <ProfileView p={profile} own />;
}
