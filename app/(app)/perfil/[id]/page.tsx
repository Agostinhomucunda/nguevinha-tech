"use client";
import { useParams } from "next/navigation";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState, Spinner } from "@/components/ui";
import { ProfileView } from "@/features/ProfileView";
import { useAsync } from "@/lib/useAsync";
import { getPerson } from "@/services/content";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error, reload } = useAsync(() => getPerson(id), [id]);
  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <EmptyState title="Perfil não encontrado" />;
  return <ProfileView p={data} />;
}
