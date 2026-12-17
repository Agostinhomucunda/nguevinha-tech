import { publicPath } from "@/lib/paths";

export type ProfileGender = "masculino" | "feminino";

export const DEFAULT_AVATARS = {
  masculino: publicPath("/assets/avatars/default-male.webp"),
  feminino: publicPath("/assets/avatars/default-female.webp"),
} as const;

const FEMALE_NAMES = new Set(["ana", "maria", "rita", "luisa", "luísa", "joana", "carla", "sara", "beatriz", "ines", "inês"]);

export function avatarForGender(gender?: string): string {
  return gender === "masculino" ? DEFAULT_AVATARS.masculino : DEFAULT_AVATARS.feminino;
}

/** Fallback apenas para perfis demo antigos que ainda não têm preferência guardada. */
export function avatarForName(name: string, gender?: string): string {
  if (gender === "masculino" || gender === "feminino") return avatarForGender(gender);
  const firstName = name.trim().toLocaleLowerCase("pt-PT").split(/\s+/)[0];
  return avatarForGender(FEMALE_NAMES.has(firstName) ? "feminino" : "masculino");
}
