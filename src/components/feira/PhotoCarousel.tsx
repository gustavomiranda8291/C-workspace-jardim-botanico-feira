import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { fotosQuery } from "@/lib/feira-fotos";

export function PhotoCarousel() {
  const { data: fotos = [], isError } = useQuery(fotosQuery);
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update(); media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!api) return;
    const update = () => setCurrent(api.selectedScrollSnap());
    update(); api.on("select", update); api.on("reInit", update);
    return () => { api.off("select", update); api.off("reInit", update); };
  }, [api]);
  useEffect(() => {
    if (!api || paused || hovered || reduced || fotos.length < 2) return;
    const timer = window.setInterval(() => { if (!document.hidden) api.scrollNext(); }, 5000);
    return () => window.clearInterval(timer);
  }, [api, paused, hovered, reduced, fotos.length]);
  if (!fotos.length && !isError) return null;
  return (
    <section id="fotos" className="bg-forest py-12 text-forest-foreground md:py-16">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div><p className="mb-2 text-sm font-medium text-forest-foreground/70">Entre as barracas</p><h2 className="text-3xl md:text-4xl">Um pedacinho da nossa feira</h2></div>
          <span className="text-sm text-forest-foreground/70">Artesanato, sabores e encontros</span>
        </div>
        {isError ? <p role="alert">Não foi possível carregar as fotos agora.</p> : (
          <Carousel opts={{ loop: true }} setApi={setApi} aria-label="Fotos da feira" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocusCapture={() => setHovered(true)} onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHovered(false); }}>
            <CarouselContent>
              {fotos.map((foto, i) => <CarouselItem key={foto.id} aria-label={`Foto ${i + 1} de ${fotos.length}`}>
                <figure><div className="aspect-video overflow-hidden rounded-lg bg-muted"><img src={foto.url} alt={foto.legenda || "Foto da Feira do Jardim Botânico"} width={1366} height={768} loading={i === 0 ? "eager" : "lazy"} className="h-full w-full object-contain" /></div><figcaption className="mt-4 font-display text-xl md:text-2xl">{foto.legenda}</figcaption></figure>
              </CarouselItem>)}
            </CarouselContent>
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-forest-foreground/20 pt-4">
              <span className="shrink-0 whitespace-nowrap text-sm tabular-nums">{String(current + 1).padStart(2, "0")} / {String(fotos.length).padStart(2, "0")}</span>
              <div className="flex min-w-0 items-center gap-0 overflow-x-auto sm:gap-1">
                {fotos.map((f, i) => <Button key={f.id} size="icon" variant="ghost" aria-label={`Mostrar foto ${i + 1}`} aria-pressed={i === current} onClick={() => { api?.scrollTo(i); setPaused(true); }} className="h-8 w-4 shrink-0 hover:bg-forest-foreground/10 hover:text-forest-foreground sm:w-6"><span className={`h-1.5 w-1.5 rounded-full ${i === current ? "bg-forest-foreground" : "bg-forest-foreground/30"}`} /></Button>)}
              </div>
              <div className="flex shrink-0 gap-0 sm:gap-1">
                {!reduced && <Button size="icon" variant="ghost" title={paused ? "Reproduzir fotos" : "Pausar fotos"} aria-label={paused ? "Reproduzir fotos" : "Pausar fotos"} onClick={() => setPaused(!paused)} className="hover:bg-forest-foreground/10 hover:text-forest-foreground">{paused ? <Play /> : <Pause />}</Button>}
                <Button size="icon" variant="ghost" title="Foto anterior" aria-label="Foto anterior" onClick={() => { api?.scrollPrev(); setPaused(true); }} className="hover:bg-forest-foreground/10 hover:text-forest-foreground"><ArrowLeft /></Button>
                <Button size="icon" variant="ghost" title="Próxima foto" aria-label="Próxima foto" onClick={() => { api?.scrollNext(); setPaused(true); }} className="hover:bg-forest-foreground/10 hover:text-forest-foreground"><ArrowRight /></Button>
              </div>
            </div>
          </Carousel>
        )}
      </div>
    </section>
  );
}