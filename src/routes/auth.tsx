import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Entrar · Área do feirante" },
      { name: "description", content: "Acesso ao painel da Feira do Jardim Botânico." },
      { property: "og:title", content: "Entrar · Área do feirante" },
      { property: "og:description", content: "Acesso ao painel da feira." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setErro("");
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
    setLoading(false);
    if (error) return setErro("E-mail ou senha incorretos.");
    nav({ to: "/admin" });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-forest px-4">
      <form onSubmit={entrar} className="w-full max-w-sm rounded-3xl bg-card p-8 shadow-soft">
        <Link to="/feirantes" className="text-sm text-muted-foreground">← Área do feirante</Link>
        <h1 className="mt-4 text-3xl">Entrar no painel</h1>
        <div className="mt-6 space-y-4">
          <div><Label htmlFor="email">E-mail</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><Label htmlFor="senha">Senha</Label><Input id="senha" type="password" required value={senha} onChange={(e) => setSenha(e.target.value)} /></div>
          {erro && <p className="text-sm text-destructive">{erro}</p>}
          <Button type="submit" className="w-full" disabled={loading}>{loading ? "Entrando..." : "Entrar"}</Button>
        </div>
      </form>
    </div>
  );
}
