import { Link } from "@tanstack/react-router";

export function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 text-forest-foreground">
        <Link to="/" className="font-display text-xl font-semibold">🌿 Feira do Jardim Botânico</Link>
        <nav className="hidden gap-6 text-sm font-medium md:flex">
          <a href="#agenda" className="opacity-90 hover:opacity-100">Agenda</a>
          <a href="#eventos" className="opacity-90 hover:opacity-100">Eventos</a>
          <a href="#lojas" className="opacity-90 hover:opacity-100">Lojas</a>
          <a href="#chegar" className="opacity-90 hover:opacity-100">Como chegar</a>
        </nav>
      </div>
    </header>
  );
}
