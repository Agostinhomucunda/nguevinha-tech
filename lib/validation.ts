export type Errors = Record<string, string>;

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const isUrl = (v: string) => { try { const u = new URL(v); return u.protocol === "http:" || u.protocol === "https:"; } catch { return false; } };

export function validateLogin(f: { email: string; password: string }): Errors {
  const e: Errors = {};
  if (!isEmail(f.email)) e.email = "Introduz um e-mail válido.";
  if (f.password.length < 6) e.password = "A palavra-passe deve ter pelo menos 6 caracteres.";
  return e;
}

export function validateRegister(f: { name: string; email: string; password: string; accept: boolean }): Errors {
  const e = validateLogin(f);
  if (f.name.trim().length < 2) e.name = "Indica o teu nome.";
  if (!f.accept) e.accept = "Tens de aceitar os termos para continuar.";
  return e;
}

export const MAX_FILE_MB = 25;
export const ALLOWED_TYPES = ["application/pdf", "image/png", "image/jpeg", "image/webp", "application/zip", "video/mp4", "video/quicktime"];

export function validateFile(file: { name: string; size: number; type: string }): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) return `Tipo não permitido: ${file.name}`;
  if (file.size > MAX_FILE_MB * 1024 * 1024) return `${file.name} excede ${MAX_FILE_MB} MB.`;
  return null;
}

export function validateSubmission(f: { title: string; description: string; links: string[]; filesCount: number; declare: boolean }): Errors {
  const e: Errors = {};
  if (f.title.trim().length < 3) e.title = "O título precisa de pelo menos 3 caracteres.";
  if (f.description.trim().length < 20) e.description = "Descreve o trabalho (mín. 20 caracteres).";
  const bad = f.links.filter((l) => l.trim() && !isUrl(l.trim()));
  if (bad.length) e.links = "Há links inválidos (usa http:// ou https://).";
  const validLinks = f.links.filter((l) => l.trim() && isUrl(l.trim())).length;
  if (f.filesCount === 0 && validLinks === 0) e.files = "Anexa um ficheiro ou indica um link válido.";
  if (!f.declare) e.declare = "Confirma que o trabalho é original.";
  return e;
}

export function validateChallengeForm(f: { title: string; category: string; deadline: string; criteriaTotal: number }): Errors {
  const e: Errors = {};
  if (f.title.trim().length < 5) e.title = "Título muito curto.";
  if (!f.category) e.category = "Escolhe uma categoria.";
  if (!f.deadline) e.deadline = "Define o prazo.";
  if (f.criteriaTotal !== 100) e.criteria = "Os pesos dos critérios devem somar 100%.";
  return e;
}
