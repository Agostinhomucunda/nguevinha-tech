import { describe, expect, it } from "vitest";
import { safeInternalPath } from "@/lib/navigation";

describe("safeInternalPath", () => {
  it("preserva caminhos internos com pesquisa e fragmento", () => {
    expect(safeInternalPath("/desafios/app-bairro/participar?origem=cartao#regras")).toBe("/desafios/app-bairro/participar?origem=cartao#regras");
  });
  it("rejeita destinos externos, protocolo relativo e barras invertidas", () => {
    expect(safeInternalPath("https://example.com")).toBe("/dashboard");
    expect(safeInternalPath("//example.com")).toBe("/dashboard");
    expect(safeInternalPath("/\\example.com")).toBe("/dashboard");
  });
  it("bloqueia loops para páginas de autenticação", () => {
    expect(safeInternalPath("/entrar?next=/dashboard")).toBe("/dashboard");
    expect(safeInternalPath("/criar-conta")).toBe("/dashboard");
  });
  it("usa o fallback indicado quando o destino está ausente", () => {
    expect(safeInternalPath(null, "/onboarding")).toBe("/onboarding");
  });
});
