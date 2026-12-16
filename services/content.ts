import { library, news, opportunities, people, ranking, sponsors, winners } from "@/lib/mock";
import { demoGet, demoSet, uid, wait } from "@/lib/demoDb";
import type { LibraryItem, Person, Sponsor } from "@/types";

// Conteúdos de leitura (pessoas, biblioteca, notícias, ranking...). TODO(supabase): ver docs/supabase.md
export async function listPeople(): Promise<Person[]> { await wait(150); return people; }
export async function getPerson(id: string) { return (await listPeople()).find((p) => p.id === id) ?? null; }
export async function listNews() { await wait(100); return news; }
export async function listOpportunities() { await wait(100); return opportunities; }
export async function listWinners() { await wait(100); return winners; }
export async function listRanking() { await wait(100); return ranking; }

export async function listLibrary(publicOnly = true): Promise<LibraryItem[]> {
  await wait(100);
  const all = demoGet<LibraryItem[]>("library", library);
  return publicOnly ? all.filter((i) => i.authorized && i.moderated) : all;
}
export async function updateLibraryItem(id: string, patch: Partial<LibraryItem>) {
  const next = demoGet<LibraryItem[]>("library", library).map((i) => (i.id === id ? { ...i, ...patch } : i));
  demoSet("library", next); return next;
}

export async function listSponsors(): Promise<Sponsor[]> { await wait(100); return [...demoGet<Sponsor[]>("custom-sponsors", []), ...sponsors]; }
export async function addSponsor(s: Omit<Sponsor, "id">) {
  const n = { ...s, id: uid("s") }; demoSet("custom-sponsors", [n, ...demoGet<Sponsor[]>("custom-sponsors", [])]); return n;
}
export async function proposeSponsoredChallenge(data: { company: string; email: string; theme: string; budget: string; message: string }) {
  await wait(500);
  demoSet("proposals", [...demoGet<unknown[]>("proposals", []), { ...data, at: new Date().toISOString() }]);
  return true;
}
