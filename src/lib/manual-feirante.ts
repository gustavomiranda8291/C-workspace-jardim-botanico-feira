import data from "./manual-feirante-data.json";

export const manual = data;
export const perguntas = [
  { pergunta: "Posso vender bebida alcoólica?", status: "Não pode", resposta: "Não. A comercialização de bebidas alcoólicas é proibida.", artigo: 37 },
  { pergunta: "Posso vender sucos naturais feitos na hora?", status: "Pode", resposta: "Sim. Água, refrigerante e sucos naturais feitos na hora são permitidos.", artigo: 36 },
  { pergunta: "Posso revender produto industrializado ou de terceiros?", status: "Não pode", resposta: "Não. Só é permitido vender produção própria que consta na credencial.", artigo: 3, referencia: "Arts. 3 e 5" },
  { pergunta: "Posso dividir a barraca com outro feirante?", status: "Não pode", resposta: "Não. Cada espaço é de um único feirante.", artigo: 5 },
  { pergunta: "Posso colocar lonas laterais na barraca?", status: "Depende", resposta: "Só com autorização. Fora disso, vale o padrão azul e branco de 2m × 2m.", artigo: 27 },
  { pergunta: "Posso desmontar antes de a feira terminar?", status: "Depende", resposta: "Só em caso de mau tempo. A regra é desmontar após o término, no mesmo dia.", artigo: 26 },
  { pergunta: "Posso usar botijão de gás ou velas acesas?", status: "Não pode", resposta: "Não. Botijão de gás, materiais inflamáveis e velas acesas são proibidos.", artigo: 32 },
  { pergunta: "Posso passar o ponto para outra pessoa?", status: "Não pode", resposta: "Não. É proibido vender o ponto ou trocar de titular.", artigo: 58 },
];

export const artigos = manual.chapters.flatMap((capitulo, indice) => {
  const resultado: { numero: number; capitulo: string; paragraphs: string[] }[] = [];
  if (indice === 0) return resultado;
  for (const paragraph of capitulo.paragraphs) {
    const match = paragraph.match(/^\*\*Art\. (\d+)/);
    if (match) resultado.push({ numero: Number(match[1]), capitulo: capitulo.title, paragraphs: [paragraph] });
    else resultado.at(-1)?.paragraphs.push(paragraph);
  }
  return resultado;
});

function normalizar(texto: string) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function buscarArtigos(consulta: string) {
  const termos = normalizar(consulta).split(/\W+/).filter(Boolean);
  if (!termos.length) return [];
  return artigos.filter((artigo) => {
    const texto = normalizar(artigo.paragraphs.join(" "));
    return termos.every((termo) => texto.includes(termo));
  });
}