import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Config = Tables<"feira_config">;
export type Edicao = Tables<"edicoes">;
export type Evento = Tables<"eventos">;
export type Feirante = Tables<"feirantes">;

async function q<T>(p: PromiseLike<{ data: T | null; error: { message: string } | null }>) {
  const { data, error } = await p;
  if (error) throw new Error(error.message);
  return data as T;
}

export const configQuery = queryOptions({
  queryKey: ["feira_config"],
  queryFn: () => q<Config | null>(supabase.from("feira_config").select("*").eq("id", 1).maybeSingle()),
});
export const edicoesQuery = queryOptions({
  queryKey: ["edicoes"],
  queryFn: () => q<Edicao[]>(supabase.from("edicoes").select("*").order("data_inicio")),
});
export const eventosQuery = queryOptions({
  queryKey: ["eventos"],
  queryFn: () => q<Evento[]>(supabase.from("eventos").select("*").order("data")),
});
export const feirantesQuery = queryOptions({
  queryKey: ["feirantes"],
  queryFn: () => q<Feirante[]>(supabase.from("feirantes").select("*").order("ordem")),
});

const meses = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export function diaMes(d: string) {
  const [, m, day] = d.split("-");
  return { dia: String(Number(day)), mes: meses[Number(m) - 1] };
}
export function diaSemana(d: string) {
  const dias = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  return dias[new Date(d + "T12:00:00").getDay()];
}

export const statusInfo: Record<string, { emoji: string; label: string; cls: string }> = {
  confirmada: { emoji: "☀️", label: "Confirmada", cls: "bg-success text-primary-foreground" },
  cancelada: { emoji: "🌧️", label: "Cancelada por chuva", cls: "bg-sky text-primary-foreground" },
  aguardando: { emoji: "⏳", label: "Aguardando confirmação", cls: "bg-warning text-foreground" },
};

export const categoriaEmoji: Record<string, string> = {
  Artesanato: "🧶",
  "Gastronomia seca": "🍯",
  "Gastronomia de preparo": "🥟",
};
