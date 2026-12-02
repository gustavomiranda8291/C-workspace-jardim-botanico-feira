import { createFileRoute, Link } from "@tanstack/react-router";
import { Fragment, useState } from "react";
import { ArrowLeft, BookOpen, ChevronDown, ExternalLink, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SiteFooter } from "@/components/feira/SiteFooter";
import { buscarArtigos, manual, perguntas } from "@/lib/manual-feirante";

export const Route = createFileRoute("/feirantes_/manual")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Manual do feirante · Feira do Jardim Botânico" },
    { name: "description", content: "Manual do feirante: direitos, deveres, barracas, produtos, segurança e o Decreto Municipal nº 23.447/2021 completo para consulta." },
    { property: "og:title", content: "Manual do feirante · Feira do Jardim Botânico" },
    { property: "og:description", content: "Regras por tema, dúvidas frequentes e os 70 artigos do regulamento das feiras de Florianópolis." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ManualFeirante,
});

function Texto({ texto }: { texto: string }) {
  return <>{texto.split(/(\*\*.*?\*\*)/g).map((parte, i) => parte.startsWith("**")
    ? <strong key={i}>{parte.slice(2, -2)}</strong> : <Fragment key={i}>{parte}</Fragment>)}</>;
}

function Paragrafos({ paragraphs }: { paragraphs: string[] }) {
  return <div className="space-y-3 text-sm leading-7">{paragraphs.map((p, i) => {
    if (p.startsWith("#### ")) return <h3 key={i} className="pt-3 text-xl font-semibold">{p.slice(5)}</h3>;
    if (p.startsWith("- ")) return <ul key={i} className="list-disc space-y-2 pl-5">{p.split("\n").map((line, j) => <li key={j}><Texto texto={line.replace(/^- /, "")} /></li>)}</ul>;
    return <p key={i}><Texto texto={p} /></p>;
  })}</div>;
}

function ManualFeirante() {
  const [consulta, setConsulta] = useState("");
  const [busca, setBusca] = useState("");
  const [abertos, setAbertos] = useState<string[]>([]);
  const [penalidade, setPenalidade] = useState(1);
  const resultados = buscarArtigos(busca);
  const temas = [...manual.topics, { title: "Penalidades", subtitle: "Advertência, suspensão e exclusão", paragraphs: [] }];
  function consultarArtigo(numero: number) {
    setConsulta(`Art. ${numero}`);
    setBusca(`Art. ${numero}`);
    document.getElementById("consulta")?.scrollIntoView({ behavior: "instant", block: "start" });
  }
  return <div className="min-h-screen bg-background">
    <header className="bg-forest text-forest-foreground">
      <div className="mx-auto max-w-5xl px-5 py-8 md:py-12">
        <Link to="/feirantes" className="inline-flex items-center gap-2 text-sm hover:underline"><ArrowLeft className="size-4" /> Área do feirante</Link>
        <p className="mt-8 text-sm opacity-75">Feira do Jardim Botânico · Florianópolis</p>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">Manual do feirante</h1>
        <p className="mt-4 max-w-2xl text-base opacity-85">Direitos, deveres e regulamento das Feiras Municipais de Artesanato e Gastronomia.</p>
        <div className="mt-8 grid grid-cols-2 gap-5 border-t border-forest-foreground/20 pt-6 md:grid-cols-4">
          {[["2m × 2m", "Barraca padrão, azul e branca"], ["80 × 60 cm", "Tamanho máximo da placa"], ["7h às 21h", "Janela legal de funcionamento"], ["3 dias úteis", "Prazo para recorrer de sanções"]].map(([value, label]) => <div key={value}><p className="font-display text-2xl">{value}</p><p className="mt-1 text-xs opacity-75">{label}</p></div>)}
        </div>
      </div>
    </header>
    <main className="mx-auto max-w-5xl px-5 py-10 md:py-14">
      <section aria-labelledby="duvidas-titulo">
        <p className="text-sm font-semibold text-primary">Tira-dúvidas rápido</p>
        <h2 id="duvidas-titulo" className="mt-2 text-3xl">Posso…?</h2>
        <div className="mt-6 grid items-start gap-3 md:grid-cols-2">
          {perguntas.map((item) => <details key={item.pergunta} className="rounded-lg border border-border bg-card p-4">
            <summary className="flex cursor-pointer list-none items-start gap-3 text-sm font-semibold"><ChevronDown className="mt-0.5 size-4 shrink-0" /><span className="flex-1">{item.pergunta}</span><span className={`shrink-0 text-xs ${item.status === "Não pode" ? "text-destructive" : "text-primary"}`}>{item.status}</span></summary>
            <p className="mt-4 text-sm leading-6">{item.resposta}</p>
            <Button variant="link" className="mt-2 px-0" onClick={() => consultarArtigo(item.artigo)}>{item.referencia ?? `Art. ${item.artigo}`} <BookOpen /></Button>
          </details>)}
        </div>
      </section>
      <section id="consulta" className="scroll-mt-6 border-b border-border py-12" aria-labelledby="consulta-titulo">
        <h2 id="consulta-titulo" className="text-3xl">Onde o decreto fala disso?</h2>
        <form onSubmit={(e) => { e.preventDefault(); setBusca(consulta.trim()); }} className="mt-6 flex flex-wrap gap-3">
          <label htmlFor="busca-manual" className="w-full text-sm font-semibold">Buscar no decreto</label>
          <Input id="busca-manual" placeholder="Palavra ou artigo: barraca, sabonetes, Art. 46…" value={consulta} onChange={(e) => setConsulta(e.target.value)} className="min-w-0 flex-1 basis-60" />
          <Button type="submit"><Search /> Buscar</Button>
        </form>
        {busca && <div className="mt-6 space-y-5" aria-live="polite">
          <p className="text-sm text-muted-foreground">{resultados.length ? `${resultados.length} artigo(s) encontrado(s)` : "Nenhum artigo encontrado. Tente outra palavra ou número de artigo."}</p>
          {resultados.map((a) => <article key={a.numero} className="border-l-2 border-primary pl-5"><p className="mb-2 text-xs text-muted-foreground">{a.capitulo}</p><Paragrafos paragraphs={a.paragraphs} /></article>)}
        </div>}
      </section>
      <section className="py-12" aria-labelledby="temas-titulo">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="temas-titulo" className="text-3xl">Todas as regras por tema</h2>
          <div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => setAbertos(temas.map((t) => t.title))}>Abrir todos</Button><Button variant="ghost" size="sm" onClick={() => setAbertos([])}>Fechar todos</Button></div>
        </div>
        <div className="mt-6 divide-y divide-border border-y border-border">
          {temas.map((tema) => <details key={tema.title} open={abertos.includes(tema.title)} onToggle={(e) => {
            const open = e.currentTarget.open;
            setAbertos((prev) => open ? [...new Set([...prev, tema.title])] : prev.filter((t) => t !== tema.title));
          }} className="py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3"><div><h3 className="text-xl font-semibold">{tema.title}</h3><p className="mt-1 text-sm text-muted-foreground">{tema.subtitle}</p></div><ChevronDown className="size-5 shrink-0" /></summary>
            <div className="pt-5"><Paragrafos paragraphs={tema.paragraphs} />{tema.title === "Penalidades" && <>
              <p className="text-sm leading-7">O descumprimento das regras pode gerar advertência, suspensão e exclusão, aplicadas pela Secretaria Municipal (Arts. 43 a 48).</p>
              <div className="my-4 flex gap-2" aria-label="Número de advertências">{[1, 2, 3].map((n) => <Button key={n} variant={penalidade === n ? "default" : "outline"} size="icon" aria-label={`${n} advertência${n > 1 ? "s" : ""}`} aria-pressed={penalidade === n} onClick={() => setPenalidade(n)}>{n}</Button>)}</div>
              <p className="text-sm leading-7">{penalidade === 1 ? "1 advertência: registro formal do descumprimento. Atenção: uma segunda advertência gera suspensão." : penalidade === 2 ? "2 advertências: suspensão por 30 dias (Art. 47)." : "3 advertências: credencial cancelada. Em caso de exclusão, o feirante fica impedido de se inscrever novamente em qualquer feira do município por 1 ano (Art. 48)."}</p>
            </>}</div>
          </details>)}
        </div>
      </section>
      <section aria-labelledby="decreto-titulo" className="pb-10">
        <p className="text-sm font-semibold text-primary">Texto oficial · Transcrição para consulta</p>
        <h2 id="decreto-titulo" className="mt-2 text-3xl">Decreto nº 23.447/2021 na íntegra</h2>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">Regulamento das Feiras Municipais de Artesanato e Gastronomia de Florianópolis, publicado no Diário Oficial do Município em 29/12/2021. Os artigos citados neste manual são os do Regulamento anexo.</p>
        <div className="mt-6 divide-y divide-border border-y border-border">{manual.chapters.map((c) => <details key={c.title} className="py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4"><span><span className="block font-semibold">{c.title}</span><span className="mt-1 block text-xs text-muted-foreground">Arts. {c.range}</span></span><ChevronDown className="size-5 shrink-0" /></summary><div className="pt-5"><Paragrafos paragraphs={c.paragraphs} /></div></details>)}</div>
        <p className="mt-6 text-sm leading-7 text-muted-foreground">Conteúdo do manual compartilhado pela organização. Em caso de divergência, vale o texto publicado no Diário Oficial do Município. Confirme a vigência das regras e orientações locais com a coordenação.</p>
        <Button asChild variant="link" className="mt-3 px-0"><a href="https://claude.ai/artifact/SLX1goVxMfXs83ErqtrG3h" target="_blank" rel="noreferrer">Manual de origem <ExternalLink /></a></Button>
      </section>
    </main>
    <SiteFooter />
  </div>;
}