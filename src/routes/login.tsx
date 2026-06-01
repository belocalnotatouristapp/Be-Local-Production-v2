import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Mail, Lock, ArrowRight } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/login")({
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const setAuthed = useApp((s) => s.setAuthed);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError("Credenciales incorrectas. Verifica e intenta de nuevo.");
      return;
    }
    setAuthed(true);
    navigate({ to: "/map" });
  };

  return (
    <div className="relative h-full w-full flex flex-col px-7 pt-16 pb-8">
      <div className="animate-float-up">
        <h1 className="text-3xl font-bold">Bienvenido de vuelta</h1>
        <p className="text-sm text-muted-foreground mt-2">La ciudad te espera.</p>
      </div>

      <form className="mt-10 space-y-4 animate-float-up" onSubmit={onSubmit}>
        <div className="relative">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="email"
            required
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-11 pr-4 py-4 rounded-2xl bg-card border border-border text-sm focus:border-primary focus:outline-none"
          />
        </div>
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="password"
            required
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-11 pr-4 py-4 rounded-2xl bg-card border border-border text-sm focus:border-primary focus:outline-none"
          />
        </div>

        {error && <p className="text-xs text-destructive text-center">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-4 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold py-4 flex items-center justify-center gap-2 shadow-[0_10px_30px_-10px_oklch(0.72_0.18_35/0.6)] active:scale-[0.98] transition-transform disabled:opacity-60"
        >
          {loading ? "Entrando..." : "Iniciar sesión"} <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <p className="text-center text-sm text-muted-foreground mt-auto pt-8">
        ¿Aún no tienes cuenta?{" "}
        <Link to="/signup" className="text-primary font-medium">
          Crea una
        </Link>
      </p>
    </div>
  );
}
