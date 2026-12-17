import { supabase } from "@/lib/supabase/client";
import { demoGet, demoSet } from "@/lib/demoDb";
import { avatarForGender, avatarForName, type ProfileGender } from "@/lib/avatars";
import type { Person } from "@/types";

export interface OnboardingData {
  gender: ProfileGender;
  interests: string[];
  hobbies: string;
  area: string;
  skills: string[];
  level: string;
  goals: string[];
}

export interface ProfileSettings {
  name: string;
  bio: string;
  city: string;
  showEmail: boolean;
  showPhone: boolean;
  publishWork: boolean;
}

function demoProfile(userId: string): Person {
  const onboarding = demoGet<Partial<OnboardingData>>("onboarding", {});
  const settings = demoGet<ProfileSettings>("settings", { name: "Eu", bio: "Completa o teu perfil em Definições.", city: "Angola", showEmail: false, showPhone: false, publishWork: true });
  return { id: userId, name: settings.name || "Eu", avatar: avatarForGender(onboarding.gender), area: onboarding.area ?? "—", skills: onboarding.skills ?? [], interests: onboarding.interests ?? [], location: settings.city || "Angola", level: onboarding.level ?? "Iniciante", xp: 0, bio: settings.bio, badges: [], openToCollab: true };
}

export async function getOwnProfile(userId: string): Promise<Person> {
  if (!supabase || userId === "demo-user") return demoProfile(userId);
  const { data: profile, error: profileError } = await supabase.from("profiles").select("id, full_name, area, bio, location, level, xp, open_to_collab").eq("id", userId).maybeSingle();
  if (profileError) throw new Error(profileError.message);
  if (!profile) return demoProfile(userId);
  const [{ data: userInterests, error: interestsError }, { data: userSkills, error: skillsError }, { data: awards, error: awardsError }] = await Promise.all([
    supabase.from("user_interests").select("interest_id").eq("user_id", userId),
    supabase.from("user_skills").select("skill_id").eq("user_id", userId),
    supabase.from("awards").select("title").eq("user_id", userId),
  ]);
  if (interestsError) throw new Error(interestsError.message);
  if (skillsError) throw new Error(skillsError.message);
  if (awardsError) throw new Error(awardsError.message);
  const interestIds = (userInterests ?? []).map((item) => item.interest_id);
  const skillIds = (userSkills ?? []).map((item) => item.skill_id);
  const [{ data: interests, error: interestNamesError }, { data: skills, error: skillNamesError }] = await Promise.all([
    interestIds.length ? supabase.from("interests").select("id, name").in("id", interestIds) : Promise.resolve({ data: [], error: null }),
    skillIds.length ? supabase.from("skills").select("id, name").in("id", skillIds) : Promise.resolve({ data: [], error: null }),
  ]);
  if (interestNamesError) throw new Error(interestNamesError.message);
  if (skillNamesError) throw new Error(skillNamesError.message);
  const onboarding = demoGet<Partial<OnboardingData>>("onboarding", {});
  return { id: profile.id, name: profile.full_name, avatar: onboarding.gender ? avatarForGender(onboarding.gender) : avatarForName(profile.full_name), area: profile.area ?? "—", skills: (skills ?? []).map((item) => item.name), interests: (interests ?? []).map((item) => item.name), location: profile.location ?? "—", level: profile.level ?? "Iniciante", xp: profile.xp ?? 0, bio: profile.bio ?? "", badges: (awards ?? []).map((item) => item.title), openToCollab: profile.open_to_collab ?? true };
}

export async function saveOnboarding(userId: string, data: OnboardingData) {
  demoSet("onboarding", data);
  if (!supabase || userId === "demo-user") {
    return;
  }

  const { error: profileError } = await supabase.from("profiles").update({
    area: data.area,
    bio: data.hobbies || null,
    level: data.level,
    onboarding_completed: true,
  }).eq("id", userId);
  if (profileError) throw new Error(profileError.message);

  const [{ data: interests, error: interestsError }, { data: skills, error: skillsError }] = await Promise.all([
    supabase.from("interests").select("id, name").in("name", data.interests),
    supabase.from("skills").select("id, name").in("name", data.skills),
  ]);
  if (interestsError) throw new Error(interestsError.message);
  if (skillsError) throw new Error(skillsError.message);

  const { error: clearInterestsError } = await supabase.from("user_interests").delete().eq("user_id", userId);
  if (clearInterestsError) throw new Error(clearInterestsError.message);
  const { error: clearSkillsError } = await supabase.from("user_skills").delete().eq("user_id", userId);
  if (clearSkillsError) throw new Error(clearSkillsError.message);

  if (interests?.length) {
    const { error } = await supabase.from("user_interests").insert(interests.map((item) => ({ user_id: userId, interest_id: item.id })));
    if (error) throw new Error(error.message);
  }
  if (skills?.length) {
    const { error } = await supabase.from("user_skills").insert(skills.map((item) => ({ user_id: userId, skill_id: item.id })));
    if (error) throw new Error(error.message);
  }
}

export async function getProfileSettings(userId: string): Promise<ProfileSettings> {
  if (!supabase) {
    const fallback = demoGet<ProfileSettings>("settings", { name: "", bio: "", city: "", showEmail: false, showPhone: false, publishWork: true });
    return fallback;
  }
  const { data, error } = await supabase.from("profiles").select("full_name, bio, location, show_email, show_phone, publish_consent").eq("id", userId).maybeSingle();
  if (error) throw new Error(error.message);
  return {
    name: data?.full_name ?? "",
    bio: data?.bio ?? "",
    city: data?.location ?? "",
    showEmail: data?.show_email ?? false,
    showPhone: data?.show_phone ?? false,
    publishWork: data?.publish_consent ?? true,
  };
}

export async function saveProfileSettings(userId: string, settings: ProfileSettings) {
  if (!supabase) {
    demoSet("settings", settings);
    return;
  }
  const { error } = await supabase.from("profiles").update({
    full_name: settings.name.trim(),
    bio: settings.bio.trim() || null,
    location: settings.city.trim() || null,
    show_email: settings.showEmail,
    show_phone: settings.showPhone,
    publish_consent: settings.publishWork,
  }).eq("id", userId);
  if (error) throw new Error(error.message);
}
