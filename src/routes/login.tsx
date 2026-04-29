import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Mail, Lock, ArrowRight } from "lucide-react";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/login")({
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const setAuthed = useApp((s) => s.setAuthed);

  return (
    <div className="relative h-full w-full flex flex-col px-7 pt-16 pb-8">
      <div className="animate-float-up">
        <h1 className="text-3xl font-bold">Bienvenido de vuelta</h1>
        <p className="text-sm text-muted-foreground mt-2">
          La ciudad te espera.
        </p>
      </div>

      <form
        className="mt-10 space-y-4 animate-float-up"
        onSubmit={(e) => {
          e.preventDefault();
          setAuthed(true);
          navigate({ to: "/map" });
        }}
      >
        <div className="relative">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="email"
            placeholder="Correo electrónico"
            defaultValue="sofia@belocal.app"
            className="w-full pl-11 pr-4 py-4 rounded-2xl bg-card border border-border text-sm focus:border-primary focus:outline-none"
          />
        </div>
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="password"
            placeholder="Contraseña"
            defaultValue="••••••••"
            className="w-full pl-11 pr-4 py-4 rounded-2xl bg-card border border-border text-sm focus:border-primary focus:outline-none"
          />
        </div>

        <Link to="/map" className="block text-right text-xs text-primary">
          ¿Olvidaste tu contraseña?
        </Link>

        <button
          type="submit"
          className="w-full mt-4 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold py-4 flex items-center justify-center gap-2 shadow-[0_10px_30px_-10px_oklch(0.72_0.18_35/0.6)] active:scale-[0.98] transition-transform"
        >
          Iniciar sesión <ArrowRight className="w-4 h-4" />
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
