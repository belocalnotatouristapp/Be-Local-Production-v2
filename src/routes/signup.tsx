import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, Lock, User, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/signup")({
  component: Signup,
});

function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
        data: { name },
      },
    });
    setLoading(false);
    if (error) {
      setError(error.message || "No se pudo crear la cuenta.");
      return;
    }
    navigate({ to: "/profile-setup" });
  };

  return (
    <div className="relative h-full w-full flex flex-col px-7 pt-16 pb-8 overflow-y-auto no-scrollbar">
      <div className="animate-float-up">
        <h1 className="text-3xl font-bold leading-tight">Crea tu cuenta</h1>
        <p className="text-sm text-muted-foreground mt-2">
          Empieza a explorar tu ciudad como un local.
        </p>
      </div>

      <form className="mt-10 space-y-4 animate-float-up" onSubmit={onSubmit}>
        <Field icon={<User className="w-4 h-4" />} placeholder="Nombre completo" type="text" value={name} onChange={setName} required />
        <Field icon={<Mail className="w-4 h-4" />} placeholder="Correo electrónico" type="email" value={email} onChange={setEmail} required />
        <Field icon={<Lock className="w-4 h-4" />} placeholder="Contraseña (mín. 6)" type="password" value={password} onChange={setPassword} required />

        {error && <p className="text-xs text-destructive text-center">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-6 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold py-4 flex items-center justify-center gap-2 shadow-[0_10px_30px_-10px_oklch(0.72_0.18_35/0.6)] active:scale-[0.98] transition-transform disabled:opacity-60"
        >
          {loading ? "Creando..." : "Crear cuenta"} <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <p className="text-center text-sm text-muted-foreground mt-auto pt-8">
        ¿Ya tienes cuenta?{" "}
        <Link to="/login" className="text-primary font-medium">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}

function Field({
  icon, placeholder, type, value, onChange, required,
}: {
  icon: React.ReactNode; placeholder: string; type: string;
  value: string; onChange: (v: string) => void; required?: boolean;
}) {
  return (
    <div className="relative">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">{icon}</div>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full pl-11 pr-4 py-4 rounded-2xl bg-card border border-border text-sm focus:border-primary focus:outline-none transition-colors"
      />
    </div>
  );
}
