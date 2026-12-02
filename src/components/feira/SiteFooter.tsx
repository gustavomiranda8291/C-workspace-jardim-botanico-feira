import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="bg-forest text-forest-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl">🌿 Feira do Jardim Botânico</p>
          <p className="mt-2 text-sm opacity-75">Arte, sabor e verde no Itacorubi, Florianópolis.</p>
        </div>
        <div className="text-sm opacity-80">
          <p className="font-semibold opacity-100">Visite</p>
          <p className="mt-2">Rod. Admar Gonzaga, 742 · Itacorubi</p>
          <a className="underline" href="https://www.instagram.com/feira.jardimbotanico/" target="_blank" rel="noreferrer">@feira.jardimbotanico</a>
        </div>
        <div className="rounded-2xl border border-forest-foreground/20 p-5">
          <p className="font-semibold">🤝 É feirante?</p>
          <p className="mt-1 text-sm opacity-75">Avisos, regras e o painel para atualizar o site.</p>
          <Link to="/feirantes" className="mt-3 inline-block rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">Área do feirante →</Link>
        </div>
      </div>
      <p className="border-t border-forest-foreground/10 py-4 text-center text-xs opacity-60">Projeto Empreende + Feiras · UNICESUSC</p>
    </footer>
  );
}
