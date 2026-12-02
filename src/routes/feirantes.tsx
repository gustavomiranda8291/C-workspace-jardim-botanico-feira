import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter } from "@/components/feira/SiteFooter";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";

export const Route = createFileRoute("/feirantes")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Área do feirante · Feira do Jardim Botânico" },
      { name: "description", content: "Informações para feirantes: quem atualiza o quê, avisos de chuva e acesso ao painel." },
      { property: "og:title", content: "Área do feirante · Feira do Jardim Botânico" },
      { property: "og:description", content: "Informações e painel de atualização para os feirantes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Feirantes,
});

const tarefas = [
  ["Publicar as datas das edições", "Coordenação (Ranna)", "Todo mês"],
  ["Confirmar ou cancelar a edição (chuva)", "Feirante A e B, em revezamento", "Até sexta, 18h"],
  ["Atualizar lista de feirantes e eventos", "Coordenação", "Quando houver mudança"],
];

function Feirantes() {
  return (
    <div className="min-h-screen bg-background">
      <div className="bg-forest text-forest-foreground">
        <div className="mx-auto max-w-4xl px-5 py-6">
          <Link to="/" className="text-sm opacity-80">← Voltar ao site</Link>
          <h1 className="mt-6 text-5xl">🤝 Área do feirante</h1>
          <p className="mt-2 max-w-xl opacity-80">Espaço reservado para quem faz a feira acontecer.</p>
          <Link to="/admin" className="mt-6 mb-6 inline-block rounded-full bg-accent px-5 py-2.5 font-semibold text-accent-foreground">Entrar no painel →</Link>
        </div>
      </div>
      <main className="mx-auto max-w-4xl px-5 py-12">
        <section className="mb-10 border-b border-border pb-8">
          <h2 className="text-3xl">Manual do feirante</h2>
          <p className="mt-3 text-sm text-muted-foreground">Direitos, deveres, regras das barracas, segurança e o regulamento completo das feiras de Florianópolis.</p>
          <Button asChild className="mt-5"><Link to="/feirantes/manual"><BookOpen /> Ler o manual</Link></Button>
        </section>
        <h2 className="text-3xl">Quem atualiza o quê</h2>
        <div className="mt-6 overflow-hidden rounded-2xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left"><tr><th className="p-3">Tarefa</th><th className="p-3">Quem</th><th className="p-3">Quando</th></tr></thead>
            <tbody>{tarefas.map((t) => <tr key={t[0]} className="border-t border-border">{t.map((c) => <td key={c} className="p-3">{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <div className="mt-8 rounded-2xl bg-secondary p-5 text-sm">
          🌧️ <b>Dia de chuva:</b> o feirante responsável entra no painel e muda o aviso para "Confirmada" ou "Cancelada por chuva" até sexta às 18h. O site atualiza na hora.
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
