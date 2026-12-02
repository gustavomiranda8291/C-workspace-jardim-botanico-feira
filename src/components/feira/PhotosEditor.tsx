import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowDown, ImagePlus, Replace, Trash2, Save } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { configQuery } from "@/lib/feira";
import { fotosQuery, moveFoto, parseFotos, PHOTO_BUCKET, resolveFotos, validateFoto, type Foto } from "@/lib/feira-fotos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PhotosEditor() {
  const qc = useQueryClient();
  const { data, isPending, isError } = useQuery(fotosQuery);
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [target, setTarget] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const pendingPaths = useRef<string[]>([]);
  useEffect(() => { if (data && !dirty) setFotos(data); }, [data, dirty]);
  const edit = (next: Foto[]) => { setFotos(next); setDirty(true); };
  async function upload(file: File) {
    const errorMessage = validateFoto(file);
    if (errorMessage) { toast.error(errorMessage); return; }
    setBusy(true);
    const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${crypto.randomUUID()}.${extension}`;
    try {
      const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, file, { contentType: file.type });
      if (error) throw error;
      pendingPaths.current.push(path);
      const [resolved] = await resolveFotos([{ id: target ?? crypto.randomUUID(), path, url: "", legenda: "" }]);
      if (!resolved) throw new Error("Foto não encontrada.");
      edit(target ? fotos.map((f) => f.id === target ? { ...resolved, legenda: f.legenda } : f) : [...fotos, resolved]);
      toast.success("Foto pronta. Salve as alterações para publicar.");
    } catch { toast.error("Não foi possível enviar a foto. Tente novamente."); }
    finally { setBusy(false); if (input.current) input.current.value = ""; }
  }
  async function save() {
    setBusy(true);
    try {
      const saved = fotos.map((f) => ({ ...f, url: f.path ? "" : f.url }));
      const { data: updated, error } = await supabase.from("feira_config").update({ fotos: saved, updated_at: new Date().toISOString() }).eq("id", 1).select("id");
      if (error || !updated?.length) throw error ?? new Error("Sem permissão para salvar.");
      const oldPaths = [...parseFotos(qc.getQueryData(configQuery.queryKey)?.fotos).flatMap((f) => f.path ? [f.path] : []), ...pendingPaths.current];
      const removed = [...new Set(oldPaths)].filter((p) => !saved.some((f) => f.path === p));
      if (removed.length) await supabase.storage.from(PHOTO_BUCKET).remove(removed);
      pendingPaths.current = [];
      await Promise.all([qc.invalidateQueries({ queryKey: configQuery.queryKey }), qc.invalidateQueries({ queryKey: fotosQuery.queryKey })]);
      setDirty(false);
      toast.success("Fotos atualizadas no site!");
    } catch { toast.error("Não foi possível salvar as fotos. Suas alterações continuam aqui."); }
    finally { setBusy(false); }
  }
  if (isPending) return <p className="py-6">Carregando fotos...</p>;
  if (isError) return <div className="py-6"><p role="alert">Não foi possível carregar as fotos.</p><Button onClick={() => qc.invalidateQueries({ queryKey: fotosQuery.queryKey })}>Tentar novamente</Button></div>;
  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl">Fotos da feira</h2><div className="flex gap-2"><Button variant="secondary" disabled={busy} onClick={() => { setTarget(null); input.current?.click(); }}><ImagePlus />Adicionar foto</Button><Button disabled={busy || !dirty} onClick={save}><Save />{busy ? "Aguarde..." : "Salvar fotos"}</Button></div></div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Enviar foto" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) void upload(file); }} />
      {dirty && <p role="status" className="text-sm text-muted-foreground">Alterações ainda não salvas.</p>}
      {!fotos.length && <p className="py-8 text-muted-foreground">Nenhuma foto no carrossel.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {fotos.map((foto, i) => <article key={foto.id} className="overflow-hidden rounded-lg border border-border bg-card" aria-label={`Editar foto ${i + 1}`}>
          <img src={foto.url} alt={foto.legenda || `Foto ${i + 1}`} className="aspect-video w-full object-contain bg-muted" />
          <div className="space-y-3 p-4"><Label htmlFor={`legenda-${foto.id}`}>Legenda da foto {i + 1}</Label><Input id={`legenda-${foto.id}`} value={foto.legenda} disabled={busy} onChange={(e) => edit(fotos.map((f) => f.id === foto.id ? { ...f, legenda: e.target.value } : f))} />
            <div className="flex items-center justify-between gap-1"><Button size="sm" variant="outline" disabled={busy} onClick={() => { setTarget(foto.id); input.current?.click(); }}><Replace />Trocar foto</Button><div className="flex"><Button size="icon" variant="ghost" title="Mover antes" aria-label={`Mover foto ${i + 1} antes`} disabled={busy || i === 0} onClick={() => edit(moveFoto(fotos, i, -1))}><ArrowUp /></Button><Button size="icon" variant="ghost" title="Mover depois" aria-label={`Mover foto ${i + 1} depois`} disabled={busy || i === fotos.length - 1} onClick={() => edit(moveFoto(fotos, i, 1))}><ArrowDown /></Button><Button size="icon" variant="ghost" className="text-destructive" title="Remover foto" aria-label={`Remover foto ${i + 1}`} disabled={busy} onClick={() => { if (confirm("Remover esta foto do carrossel?")) edit(fotos.filter((f) => f.id !== foto.id)); }}><Trash2 /></Button></div></div>
          </div>
        </article>)}
      </div>
    </div>
  );
}