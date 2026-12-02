import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Foto = { id: string; url: string; legenda: string; path: string | null };
export const PHOTO_BUCKET = "fotos-feira";

export function parseFotos(value: unknown): Foto[] {
  if (!Array.isArray(value)) return [];
  return value.filter((p): p is Foto => !!p && typeof p === "object" && typeof p.id === "string" && typeof p.url === "string" && typeof p.legenda === "string" && (p.path === null || typeof p.path === "string"));
}

export function moveFoto(fotos: Foto[], index: number, direction: number) {
  const target = index + direction;
  if (index < 0 || index >= fotos.length || target < 0 || target >= fotos.length) return fotos;
  const next = [...fotos];
  const source = next[index];
  const destination = next[target];
  if (!source || !destination) return fotos;
  next[index] = destination;
  next[target] = source;
  return next;
}

export function validateFoto(file: Pick<File, "type" | "size">) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return "Escolha uma foto JPG, PNG ou WebP.";
  if (file.size > 10 * 1024 * 1024) return "A foto deve ter até 10 MB.";
  return null;
}

export async function resolveFotos(fotos: Foto[]): Promise<Foto[]> {
  const paths = fotos.flatMap((f) => f.path ? [f.path] : []);
  if (!paths.length) return fotos;
  const { data, error } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(paths, 3600);
  if (error) throw error;
  return fotos.map((f) => f.path ? { ...f, url: data?.find((s) => s.path === f.path)?.signedUrl ?? "" } : f);
}

export const fotosQuery = queryOptions({
  queryKey: ["feira_fotos"],
  queryFn: async () => {
    const { data, error } = await supabase.from("feira_config").select("fotos").eq("id", 1).maybeSingle();
    if (error) throw error;
    return resolveFotos(parseFotos(data?.fotos));
  },
  staleTime: 20 * 60 * 1000,
  refetchInterval: 25 * 60 * 1000,
});