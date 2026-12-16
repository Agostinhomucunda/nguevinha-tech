"use client";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export function DemoBanner() {
  if (isSupabaseConfigured) return null;
  return <div className="bg-[#FFF3CC] px-4 py-1.5 text-center text-xs text-[#7A5A00]">Modo demonstração — configurar Supabase para persistência</div>;
}
