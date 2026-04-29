import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, Lock, User, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/signup")({
  component: Signup,
});

function Signup() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");

  return (
    <div className="relative h-full w-full flex flex-col px-7 pt-16 pb-8 overflow-y-auto no-scrollbar">
      <div className="animate-float-up">
        <h1 className="text-3xl font-bold leading-tight">Crea tu cuenta</h1>
        <p className="text-sm text-muted-foreground mt-2">
          Empieza a explorar tu ciudad como un local.
        </p>
      </div>

      <form
        className="mt-10 space-y-4 animate-float-up"
        onSubmit={(e) => {
          e.preventDefault();
          navigate({ to: "/profile-setup" });
        }}
      >
        <Field icon={<User className="w-4 h-4" />} placeholder="Nombre completo" type="text" />
        <Field
          icon={<Mail className="w-4 h-4" />}
          placeholder="Correo electrónico"
          type="email"
          value={email}
          onChange={setEmail}
        />
        <Field icon={<Lock className="w-4 h-4" />} placeholder="Contraseña" type="password" />

        <button
          type="submit"
          className="w-full mt-6 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold py-4 flex items-center justify-center gap-2 shadow-[0_10px_30px_-10px_oklch(0.72_0.18_35/0.6)] active:scale-[0.98] transition-transform"
        >
          Crear cuenta <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="flex items-center gap-3 my-6">
        <div className="flex-1 h-px bg-border" />
        <span className="text-xs text-muted-foreground">o continúa con</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <SocialBtn label="Apple" />
        <SocialBtn label="Google" />
      </div>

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
  icon,
  placeholder,
  type,
  value,
  onChange,
}: {
  icon: React.ReactNode;
  placeholder: string;
  type: string;
  value?: string;
  onChange?: (v: string) => void;
}) {
  return (
    <div className="relative">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">{icon}</div>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className="w-full pl-11 pr-4 py-4 rounded-2xl bg-card border border-border text-sm focus:border-primary focus:outline-none transition-colors"
      />
    </div>
  );
}

function SocialBtn({ label }: { label: string }) {
  return (
    <button className="py-3.5 rounded-2xl glass text-sm font-medium active:scale-[0.98] transition-transform">
      {label}
    </button>
  );
}
