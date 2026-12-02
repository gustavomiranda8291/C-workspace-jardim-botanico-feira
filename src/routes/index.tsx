import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import hero from "@/assets/feira-hero.jpg";
import { SiteHeader } from "@/components/feira/SiteHeader";
import { SiteFooter } from "@/components/feira/SiteFooter";
import { PhotoCarousel } from "@/components/feira/PhotoCarousel";
import { categoriaEmoji, configQuery, diaMes, diaSemana, edicoesQuery, eventosQuery, feirantesQuery, statusInfo } from "@/lib/feira";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Feira do Jardim Botânico · Florianópolis" },
      { name: "description", content: "Datas, horários, eventos e lojas da Feira do Jardim Botânico de Florianópolis. Artesanato e gastronomia local ao ar livre." },
      { property: "og:title", content: "Feira do Jardim Botânico · Florianópolis" },
      { property: "og:description", content: "Datas, horários, eventos e lojas da feira no Jardim Botânico." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: cfg } = useQuery(configQuery);
  const { data: edicoes = [] } = useQuery(edicoesQuery);
  const { data: eventos = [] } = useQuery(eventosQuery);
  const { data: feirantes = [] } = useQuery(feirantesQuery);
  const [cat, setCat] = useState("Todos");
  const [soProxima, setSoProxima] = useState(false);
  const st = statusInfo[cfg?.status ?? "aguardando"] ?? statusInfo["aguardando"]!;
  const cats = useMemo(() => ["Todos", ...Array.from(new Set(feirantes.map((f) => f.categoria)))], [feirantes]);
  const lista = feirantes.filter((f) => (cat === "Todos" || f.categoria === cat) && (!soProxima || f.vem_proxima));

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="relative min-h-[88vh] overflow-hidden">
        <img src={hero} alt="Feira com tendas azuis no gramado do Jardim Botânico" width={1600} height={1008} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-end px-5 pb-14 pt-32 text-forest-foreground">
          <p className="animate-rise text-sm uppercase tracking-[0.2em] opacity-80">{cfg?.dias_semana ?? "Fins de semana"} · {cfg?.horario}</p>
          <h1 className="animate-rise mt-3 max-w-3xl text-5xl font-semibold leading-[1.05] md:text-7xl">Arte, sabor e verde no Jardim Botânico</h1>
          <p className="animate-rise mt-4 max-w-xl text-lg opacity-90">Um passeio ao ar livre com o que a Ilha faz de melhor, feito por quem está ali na barraca.</p>

          <div className="animate-rise mt-8 grid max-w-3xl gap-4 rounded-3xl bg-card p-5 text-card-foreground shadow-soft md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Próxima edição</p>
              <p className="mt-1 font-display text-2xl">{cfg?.proxima_edicao || "Em breve"}</p>
              <p className="text-sm text-muted-foreground">{cfg?.horario} · {cfg?.aviso}</p>
              {cfg?.atualizado_por && <p className="mt-1 text-xs text-muted-foreground">Atualizado por {cfg.atualizado_por}</p>}
            </div>
            <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${st.cls}`}>{st.emoji} {st.label}</span>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {[["🧶", "Feito à mão", "Cerâmica, crochê, sabonetes, madeira"], ["🥟", "Sabor local", "Pães, geleias, pastel, caldo de cana"], ["🌳", "Ao ar livre", "Gramado, sombra e convivência"], ["👨‍👩‍👧", "Para a família", "Passeio tranquilo para todas as idades"]].map(([e, t, d]) => (
          <div key={t} className="rounded-2xl bg-secondary p-5">
            <p className="text-3xl">{e}</p>
            <p className="mt-2 font-display text-lg">{t}</p>
            <p className="text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>

      <PhotoCarousel />

      <section id="agenda" className="bg-muted py-16">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-4xl">📅 Agenda da feira</h2>
          <p className="mt-2 text-muted-foreground">{cfg?.dias_semana} · {cfg?.horario}</p>
          <div className="mt-8 flex snap-x gap-4 overflow-x-auto pb-4">
            {edicoes.map((e) => {
              const a = diaMes(e.data_inicio);
              const b = e.data_fim ? diaMes(e.data_fim) : null;
              const conf = e.status.toLowerCase().startsWith("confirm");
              return (
                <article key={e.id} className="min-w-[260px] snap-start rounded-3xl bg-card p-6 shadow-soft">
                  <p className="font-display text-5xl text-primary">{a.dia}{b && `–${b.dia}`}</p>
                  <p className="text-sm uppercase tracking-wider text-muted-foreground">{a.mes}</p>
                  <p className="mt-4 font-semibold">{e.titulo}</p>
                  <p className="text-sm text-muted-foreground">{diaSemana(e.data_inicio)}{e.data_fim && ` e ${diaSemana(e.data_fim)}`} · {e.horario}</p>
                  <span className={`mt-4 inline-block rounded-full px-3 py-1 text-xs font-semibold ${conf ? "bg-success text-primary-foreground" : "bg-warning text-foreground"}`}>{e.status}</span>
                </article>
              );
            })}
          </div>
          <p className="mt-4 rounded-2xl border border-border bg-card p-4 text-sm">🌧️ <b>Em dia de chuva:</b> o aviso de confirmação ou cancelamento sai até sexta-feira, às 18h, aqui no site.</p>
        </div>
      </section>

      <section id="eventos" className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-4xl">🎶 Eventos e atrações</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {eventos.length === 0 && <p className="text-muted-foreground">Novos eventos em breve.</p>}
          {eventos.map((ev) => {
            const d = diaMes(ev.data);
            return (
              <article key={ev.id} className="flex gap-4 rounded-3xl border border-border p-5">
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                  <span className="font-display text-2xl leading-none">{d.dia}</span>
                  <span className="text-xs uppercase">{d.mes}</span>
                </div>
                <div>
                  <p className="font-semibold">{ev.titulo}</p>
                  <p className="text-sm text-muted-foreground">{diaSemana(ev.data)}{ev.hora && ` · ${ev.hora}`}</p>
                  {ev.descricao && <p className="mt-1 text-sm">{ev.descricao}</p>}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="lojas" className="bg-secondary py-16">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-4xl">🛍️ Lojas dos feirantes</h2>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {cats.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={`rounded-full px-4 py-2 text-sm font-medium transition ${cat === c ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted"}`}>
                {categoriaEmoji[c] ?? ""} {c}
              </button>
            ))}
            <label className="ml-auto flex items-center gap-2 text-sm">
              <input type="checkbox" checked={soProxima} onChange={(e) => setSoProxima(e.target.checked)} className="accent-primary" />
              Só quem vem na próxima edição
            </label>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lista.map((f) => (
              <article key={f.id} className="rounded-3xl bg-card p-6 shadow-soft">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary font-display text-primary-foreground">
                    {f.nome.split(" ").filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]).join("")}
                  </div>
                  <p className="text-xs text-muted-foreground">{categoriaEmoji[f.categoria] ?? ""} {f.categoria}{f.barraca && ` · Barraca ${f.barraca}`}</p>
                </div>
                <h3 className="mt-4 text-xl">{f.nome}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.descricao}</p>
                <p className={`mt-3 text-xs font-semibold ${f.vem_proxima ? "text-success" : "text-muted-foreground"}`}>{f.vem_proxima ? "✔ Vem na próxima edição" : "— Não confirmou a próxima edição"}</p>
                <div className="mt-4 flex gap-3 text-sm font-medium">
                  {f.whatsapp && <a className="text-primary underline" href={`https://wa.me/${f.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a>}
                  {f.instagram && <a className="text-primary underline" href={`https://instagram.com/${f.instagram}`} target="_blank" rel="noreferrer">@{f.instagram}</a>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="chegar" className="mx-auto grid max-w-6xl gap-6 px-5 py-16 md:grid-cols-2">
        <div>
          <h2 className="text-4xl">📍 Como chegar</h2>
          <p className="mt-4 font-semibold">Jardim Botânico de Florianópolis</p>
          <p className="text-muted-foreground">{cfg?.endereco}</p>
          <a className="mt-4 inline-block rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground" href="https://www.google.com/maps/search/?api=1&query=Jardim+Bot%C3%A2nico+de+Florian%C3%B3polis" target="_blank" rel="noreferrer">Abrir no mapa</a>
          <p className="mt-6 rounded-2xl bg-muted p-4 text-sm">🌿 Já está no Jardim? Siga as tendas azuis no gramado.</p>
        </div>
        <div className="rounded-3xl bg-forest p-8 text-forest-foreground">
          <h3 className="text-2xl">Gostou? Volte na próxima 💚</h3>
          <p className="mt-2 opacity-80">Siga a feira para saber das datas e se vai ter feira em dia de chuva.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {cfg?.instagram && <a className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground" href={`https://www.instagram.com/${cfg.instagram}/`} target="_blank" rel="noreferrer">Seguir @{cfg.instagram}</a>}
            {cfg?.whatsapp_grupo && <a className="rounded-full border border-forest-foreground/30 px-5 py-2.5 text-sm font-semibold" href={cfg.whatsapp_grupo} target="_blank" rel="noreferrer">Grupo de avisos</a>}
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
