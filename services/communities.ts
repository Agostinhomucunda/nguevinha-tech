import { supabase } from "@/lib/supabase/client";
import { communities as mock, posts as mockPosts } from "@/lib/mock";
import { demoGet, demoSet, uid, wait } from "@/lib/demoDb";
import type { Community, Post } from "@/types";

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function listCommunities(): Promise<Community[]> {
  if (!supabase) { await wait(); return [...demoGet<Community[]>("custom-communities", []), ...mock]; }
  const { data, error } = await supabase.from("communities").select("id, slug, name, description, privacy, tags, rules, community_members(count)");
  if (error) throw new Error(error.message);
  const rows = (data ?? []).map((r: any) => ({ id: r.slug, name: r.name, description: r.description ?? "", members: r.community_members?.[0]?.count ?? 0, privacy: r.privacy, tags: r.tags ?? [], rules: r.rules ?? [], events: [] }));
  return rows.length ? rows : [...demoGet<Community[]>("custom-communities", []), ...mock];
}
export async function getCommunity(id: string) { return (await listCommunities()).find((c) => c.id === id) ?? null; }

export async function createCommunity(userId: string, input: { name: string; description: string; privacy: Community["privacy"]; tags: string[]; rules: string[] }): Promise<Community> {
  const slug = input.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || uid("com");
  if (!supabase) {
    await wait();
    const c: Community = { id: slug, name: input.name, description: input.description, members: 1, privacy: input.privacy, tags: input.tags, rules: input.rules, events: [] };
    demoSet("custom-communities", [c, ...demoGet<Community[]>("custom-communities", [])]);
    demoSet("joined", [...demoGet<string[]>("joined", []), slug]);
    return c;
  }
  const { data, error } = await supabase.from("communities").insert({ slug, name: input.name, description: input.description, privacy: input.privacy, tags: input.tags, rules: input.rules, created_by: userId }).select("id").single();
  if (error) throw new Error(error.message);
  await supabase.from("community_members").insert({ community_id: data.id, user_id: userId, role: "dono" });
  return { id: slug, name: input.name, description: input.description, members: 1, privacy: input.privacy, tags: input.tags, rules: input.rules, events: [] };
}

export async function listJoined(): Promise<string[]> { return demoGet<string[]>("joined", ["programadores-angola"]); }
export async function toggleJoin(id: string): Promise<string[]> {
  // TODO(supabase): inserir/remover em community_members (ver docs/supabase.md)
  const j = demoGet<string[]>("joined", ["programadores-angola"]);
  const next = j.includes(id) ? j.filter((x) => x !== id) : [...j, id];
  demoSet("joined", next); return next;
}

export async function listPosts(communityId: string): Promise<Post[]> {
  await wait(150);
  return [...demoGet<Post[]>("custom-posts", []), ...mockPosts].filter((p) => p.communityId === communityId);
}
export async function addPost(communityId: string, author: string, text: string): Promise<Post> {
  const p: Post = { id: uid("post"), communityId, author, text, time: "agora", likes: 0, comments: [] };
  demoSet("custom-posts", [p, ...demoGet<Post[]>("custom-posts", [])]);
  return p;
}
