import { describe, expect, it } from "vitest";
import { artigos, buscarArtigos } from "@/lib/manual-feirante";

describe("Manual importado", () => {
  it("preserva todos os 70 artigos do regulamento", () => {
    expect(artigos.map((a) => a.numero)).toEqual(Array.from({ length: 70 }, (_, i) => i + 1));
  });
  it("preserva a suspensão por 30 dias após duas advertências", () => {
    expect(artigos.find((a) => a.numero === 47)?.paragraphs.join(" ")).toContain("2 (duas) advertências será suspenso por 30 (trinta) dias");
  });
  it("preserva o cancelamento com três advertências", () => {
    expect(artigos.find((a) => a.numero === 48)?.paragraphs.join(" ")).toContain("3 (três) advertências terá sua credencial cancelada");
  });
  it("preserva o prazo de recurso de três dias úteis", () => {
    expect(artigos.find((a) => a.numero === 46)?.paragraphs.join(" ")).toContain("até o terceiro dia útil após a ciência");
  });
  it("busca palavras sem depender de acentos", () => {
    expect(buscarArtigos("sabonetes").map((a) => a.numero)).toEqual([3]);
    expect(buscarArtigos("botijoes").map((a) => a.numero)).toEqual([32]);
  });
});