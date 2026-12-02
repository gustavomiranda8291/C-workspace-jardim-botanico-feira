import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { configQuery, edicoesQuery, eventosQuery, feirantesQuery, type Config } from "@/lib/feira";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PhotosEditor } from "@/components/feira/PhotosEditor";

export const Route = createFileRoute("/_authenticated/admin")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Painel · Feira do Jardim Botânico" },
      { name: "description", content: "Painel para atualizar avisos, agenda, eventos e feirantes." },
      { property: "og:title", content: "Painel da feira" },
      { property: "og:description", content: "Atualize as informações do site." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const { user } = Route.useRouteContext();
  const nav = useNavigate();
  const qc = useQueryClient();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  useEffect(() => {
    supabase.from("user_roles").select("role").eq("user_id", user.id).then(({ data }) => setIsAdmin(!!data?.some((r) => r.role === "admin")));
  }, [user.id]);

  async function sair() {
    await qc.cancelQueries();
    await supabase.auth.signOut();
    nav({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-muted">
      <header className="bg-forest text-forest-foreground">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <div><p className="font-display text-xl">Painel da feira</p><p className="text-xs opacity-70">{user.email}</p></div>
          <div className="flex gap-3 text-sm">
            <Link to="/" className="rounded-full border border-forest-foreground/30 px-4 py-2">Ver site</Link>
            <button onClick={sair} className="rounded-full bg-accent px-4 py-2 font-semibold text-accent-foreground">Sair</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8">
        {isAdmin === false && <p className="rounded-2xl bg-card p-6">Sua conta ainda não tem permissão para editar. Peça à coordenação.</p>}
        {isAdmin && (
          <Tabs defaultValue="aviso">
            <TabsList className="h-auto flex-wrap"><TabsTrigger value="aviso">Aviso e horários</TabsTrigger><TabsTrigger value="edicoes">Agenda</TabsTrigger><TabsTrigger value="eventos">Eventos</TabsTrigger><TabsTrigger value="feirantes">Feirantes</TabsTrigger><TabsTrigger value="fotos">Fotos</TabsTrigger></TabsList>
            <TabsContent value="fotos"><PhotosEditor /></TabsContent>
            <TabsContent value="aviso"><ConfigForm /></TabsContent>
            <TabsContent value="edicoes">
              <ListEditor table="edicoes" queryKey={edicoesQuery.queryKey} useData={() => useQuery(edicoesQuery).data}
                blank={{ data_inicio: "", data_fim: "", titulo: "", horario: "9h às 18h", status: "a confirmar" }}
                fields={[["data_inicio", "Início", "date"], ["data_fim", "Fim", "date"], ["titulo", "Título"], ["horario", "Horário"], ["status", "Status", ["confirmada", "a confirmar", "cancelada"]]]} />
            </TabsContent>
            <TabsContent value="eventos">
              <ListEditor table="eventos" queryKey={eventosQuery.queryKey} useData={() => useQuery(eventosQuery).data}
                blank={{ data: "", hora: "", titulo: "", descricao: "" }}
                fields={[["data", "Data", "date"], ["hora", "Hora"], ["titulo", "Título"], ["descricao", "Descrição"]]} />
            </TabsContent>
            <TabsContent value="feirantes">
              <ListEditor table="feirantes" queryKey={feirantesQuery.queryKey} useData={() => useQuery(feirantesQuery).data}
                blank={{ nome: "", categoria: "Artesanato", barraca: "", descricao: "", instagram: "", whatsapp: "", vem_proxima: true, ordem: 99 }}
                fields={[["nome", "Nome"], ["categoria", "Categoria", ["Artesanato", "Gastronomia seca", "Gastronomia de preparo"]], ["barraca", "Barraca"], ["descricao", "Descrição"], ["instagram", "Instagram (sem @)"], ["whatsapp", "WhatsApp (com DDD)"], ["ordem", "Ordem", "number"], ["vem_proxima", "Vem na próxima", "bool"]]} />
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}

function ConfigForm() {
  const qc = useQueryClient();
  const { data } = useQuery(configQuery);
  const [f, setF] = useState<Partial<Config>>({});
  useEffect(() => { if (data) setF(data); }, [data]);
  const set = (k: keyof Config, v: string) => setF((p) => ({ ...p, [k]: v }));
  async function salvar() {
    const { id: _id, updated_at: _u, fotos: _fotos, ...rest } = f as Config;
    const { error } = await supabase.from("feira_config").update({ ...rest, updated_at: new Date().toISOString() }).eq("id", 1);
    if (error) { toast.error(error.message); return; }
    toast.success("Aviso atualizado no site!");
    qc.invalidateQueries({ queryKey: configQuery.queryKey });
  }
  const campo = (k: keyof Config, label: string) => (
    <div><Label>{label}</Label><Input value={String(f[k] ?? "")} onChange={(e) => set(k, e.target.value)} /></div>
  );
  return (
    <div className="mt-4 space-y-6 rounded-3xl bg-card p-6">
      <div>
        <Label>Status da próxima edição</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {([["confirmada", "☀️ Confirmada"], ["cancelada", "🌧️ Cancelada por chuva"], ["aguardando", "⏳ Aguardando"]] as const).map(([v, l]) => (
            <button key={v} onClick={() => set("status", v)} className={`rounded-full px-4 py-2 text-sm font-medium ${f.status === v ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{l}</button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {campo("proxima_edicao", "Próxima edição (texto)")}
        {campo("aviso", "Mensagem do aviso")}
        {campo("dias_semana", "Dias da feira na semana")}
        {campo("horario", "Horário")}
        {campo("atualizado_por", "Atualizado por")}
        {campo("endereco", "Endereço")}
        {campo("instagram", "Instagram da feira (sem @)")}
        {campo("whatsapp_grupo", "Link do grupo de avisos")}
      </div>
      <Button onClick={salvar}>Salvar alterações</Button>
    </div>
  );
}

type Field = [string, string, ("date" | "number" | "bool" | string[])?];
type Row = Record<string, unknown> & { id?: string };

function ListEditor({ table, queryKey, useData, blank, fields }: { table: "edicoes" | "eventos" | "feirantes"; queryKey: readonly unknown[]; useData: () => Row[] | undefined; blank: Row; fields: Field[] }) {
  const qc = useQueryClient();
  const data = useData() ?? [];
  const [novo, setNovo] = useState<Row | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey });
  const clean = (r: Row) => {
    const out: Row = {};
    for (const [k] of fields) out[k] = r[k] === "" && k === "data_fim" ? null : r[k];
    return out;
  };
  async function salvar(r: Row) {
    const res = r.id
      ? await supabase.from(table).update(clean(r) as never).eq("id", r.id)
      : await supabase.from(table).insert(clean(r) as never);
    if (res.error) { toast.error(res.error.message); return; }
    toast.success("Salvo!"); setNovo(null); refresh();
  }
  async function excluir(id: string) {
    if (!confirm("Excluir este item?")) return;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    refresh();
  }
  return (
    <div className="mt-4 space-y-3">
      <Button onClick={() => setNovo({ ...blank })} variant="secondary">+ Adicionar</Button>
      {novo && <RowForm row={novo} fields={fields} onSave={salvar} onCancel={() => setNovo(null)} />}
      {data.map((r) => <RowForm key={r.id} row={r} fields={fields} onSave={salvar} onDelete={() => { if (r.id) void excluir(r.id); }} />)}
    </div>
  );
}

function RowForm({ row, fields, onSave, onDelete, onCancel }: { row: Row; fields: Field[]; onSave: (r: Row) => void; onDelete?: () => void; onCancel?: () => void }) {
  const [r, setR] = useState<Row>(row);
  useEffect(() => setR(row), [row]);
  return (
    <div className="rounded-2xl bg-card p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {fields.map(([k, label, type]) => (
          <div key={k}>
            <Label className="text-xs">{label}</Label>
            {Array.isArray(type) ? (
              <select className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm" value={String(r[k] ?? "")} onChange={(e) => setR({ ...r, [k]: e.target.value })}>
                {type.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : type === "bool" ? (
              <div className="flex h-9 items-center"><input type="checkbox" className="accent-primary" checked={!!r[k]} onChange={(e) => setR({ ...r, [k]: e.target.checked })} /></div>
            ) : (
              <Input type={type ?? "text"} value={String(r[k] ?? "")} onChange={(e) => setR({ ...r, [k]: type === "number" ? Number(e.target.value) : e.target.value })} />
            )}
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <Button size="sm" onClick={() => onSave(r)}>Salvar</Button>
        {onCancel && <Button size="sm" variant="ghost" onClick={onCancel}>Cancelar</Button>}
        {onDelete && <Button size="sm" variant="ghost" className="text-destructive" onClick={onDelete}>Excluir</Button>}
      </div>
    </div>
  );
}
