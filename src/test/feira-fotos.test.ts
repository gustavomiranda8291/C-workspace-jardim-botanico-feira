import { describe, expect, it } from "vitest";
import { moveFoto, parseFotos, validateFoto, type Foto } from "@/lib/feira-fotos";

const fotos: Foto[] = [{ id: "madeira", url: "/madeira.jpg", legenda: "Madeira", path: null }, { id: "doces", url: "", legenda: "Doces", path: "doces.jpg" }];
describe("Fotos do carrossel", () => {
  it("mantém as fotos publicadas na ordem escolhida", () => {
    expect(moveFoto(fotos, 1, -1).map((f) => f.id)).toEqual(["doces", "madeira"]);
    expect(fotos[0]?.id).toBe("madeira");
    expect(moveFoto(fotos, 0, -1)).toEqual(fotos);
  });
  it("preserva fotos CDN e fotos enviadas pelo painel", () => {
    expect(parseFotos(fotos)).toEqual(fotos);
    expect(parseFotos([null, { id: "x" }])).toEqual([]);
  });
  it("aceita os formatos de foto suportados", () => {
    expect(validateFoto({ type: "image/jpeg", size: 100 })).toBeNull();
    expect(validateFoto({ type: "text/html", size: 100 })).not.toBeNull();
  });
  it("respeita o limite do armazenamento de 10 MB", () => {
    expect(validateFoto({ type: "image/png", size: 10 * 1024 * 1024 })).toBeNull();
    expect(validateFoto({ type: "image/png", size: 10 * 1024 * 1024 + 1 })).not.toBeNull();
  });
});