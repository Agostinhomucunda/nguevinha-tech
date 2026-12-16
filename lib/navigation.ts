const AUTH_PATHS = new Set(["/entrar", "/criar-conta", "/recuperar-senha"]);

/** Aceita apenas caminhos internos para impedir redirects externos e loops de autenticação. */
export function safeInternalPath(value: string | null | undefined, fallback = "/dashboard"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\") || /[\u0000-\u001f]/.test(value)) return fallback;
  try {
    const base = "https://nguevinhatech.invalid";
    const target = new URL(value, base);
    if (target.origin !== base || AUTH_PATHS.has(target.pathname.replace(/\/$/, ""))) return fallback;
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return fallback;
  }
}
