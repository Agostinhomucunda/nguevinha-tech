import { describe, expect, it } from "vitest";
import { canTransition, isOpenForSubmission, timeLeftLabel, weightedScore, weightsAreValid } from "@/lib/domain";
import { isEmail, isUrl, validateFile, validateLogin, validateSubmission } from "@/lib/validation";

const criteria = [{ name: "A", weight: 60 }, { name: "B", weight: 40 }];

describe("estados do desafio", () => {
  it("permite o fluxo normal", () => {
    expect(canTransition("rascunho", "revisao")).toBe(true);
    expect(canTransition("em_avaliacao", "resultados_publicados")).toBe(true);
  });
  it("bloqueia saltos inválidos", () => {
    expect(canTransition("rascunho", "resultados_publicados")).toBe(false);
    expect(canTransition("concluido", "aberto")).toBe(false);
  });
});

describe("prazos", () => {
  const now = new Date("2027-01-01T00:00:00").getTime();
  it("só aceita submissões em desafios abertos e dentro do prazo", () => {
    expect(isOpenForSubmission({ status: "aberto", deadline: "2027-01-10T00:00:00" }, now)).toBe(true);
    expect(isOpenForSubmission({ status: "aberto", deadline: "2026-12-31T00:00:00" }, now)).toBe(false);
    expect(isOpenForSubmission({ status: "em_avaliacao", deadline: "2027-01-10T00:00:00" }, now)).toBe(false);
  });
  it("formata o tempo restante", () => {
    expect(timeLeftLabel("2027-01-03T05:00:00", now)).toBe("2 dias · 5 h");
    expect(timeLeftLabel("2026-12-31T00:00:00", now)).toBe("Prazo terminado");
  });
});

describe("pontuação", () => {
  it("calcula a média ponderada (0-100)", () => {
    expect(weightedScore({ A: 10, B: 10 }, criteria)).toBe(100);
    expect(weightedScore({ A: 5, B: 10 }, criteria)).toBe(70);
  });
  it("limita notas fora do intervalo e ignora critérios em falta", () => {
    expect(weightedScore({ A: 99 }, criteria)).toBe(60);
    expect(weightedScore({}, criteria)).toBe(0);
  });
  it("valida pesos a somar 100", () => {
    expect(weightsAreValid(criteria)).toBe(true);
    expect(weightsAreValid([{ name: "A", weight: 50 }])).toBe(false);
  });
});

describe("validações", () => {
  it("e-mail e url", () => {
    expect(isEmail("a@b.co")).toBe(true);
    expect(isEmail("abc")).toBe(false);
    expect(isUrl("https://github.com/x")).toBe(true);
    expect(isUrl("javascript:alert(1)")).toBe(false);
  });
  it("login", () => {
    expect(validateLogin({ email: "x", password: "123" })).toEqual({ email: expect.any(String), password: expect.any(String) });
    expect(validateLogin({ email: "a@b.co", password: "123456" })).toEqual({});
  });
  it("ficheiros: tipo e tamanho", () => {
    expect(validateFile({ name: "a.exe", size: 10, type: "application/x-msdownload" })).not.toBeNull();
    expect(validateFile({ name: "a.pdf", size: 30 * 1024 * 1024, type: "application/pdf" })).not.toBeNull();
    expect(validateFile({ name: "a.pdf", size: 1024, type: "application/pdf" })).toBeNull();
  });
  it("submissão exige conteúdo e declaração de originalidade", () => {
    const bad = validateSubmission({ title: "", description: "curto", links: ["xx"], filesCount: 0, declare: false });
    expect(Object.keys(bad).sort()).toEqual(["declare", "description", "files", "links", "title"]);
    expect(validateSubmission({ title: "App", description: "Descrição com mais de vinte caracteres", links: [], filesCount: 1, declare: true })).toEqual({});
  });
});
