// Persistência local (localStorage) usada apenas em MODO DEMONSTRAÇÃO.
const P = "ng:";
export function demoGet<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const raw = window.localStorage.getItem(P + key); return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; }
}
export function demoSet<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try { window.localStorage.setItem(P + key, JSON.stringify(value)); } catch { /* quota / privado */ }
}
export const uid = (p = "id") => `${p}-${Math.random().toString(36).slice(2, 9)}`;
export const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
