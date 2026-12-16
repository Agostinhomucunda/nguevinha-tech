"use client";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import { Button, ErrorState, Spinner } from "@/components/ui";
import { EmptyState } from "@/components/EmptyState";
import { useAsync } from "@/lib/useAsync";
import { getChallenge } from "@/services/challenges";
import type { Challenge } from "@/types";

/** Carrega o desafio da rota e trata loading / erro / não encontrado. */
export function ChallengeGate({ children }: { children: (c: Challenge) => ReactNode }) {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error, reload } = useAsync(() => getChallenge(id), [id]);
  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <EmptyState title="Desafio não encontrado" text="O link pode estar errado ou o desafio foi removido." action={<Button href="/desafios">Ver desafios</Button>} />;
  return <>{children(data)}</>;
}

export function Crumbs({ items }: { items: [string, string?][] }) {
  return <nav aria-label="Localização" className="mb-4 text-xs text-muted">{items.map(([l, h], i) => <span key={l}>{i > 0 && " › "}{h ? <a href={h} className="hover:text-brand hover:underline">{l}</a> : l}</span>)}</nav>;
}
