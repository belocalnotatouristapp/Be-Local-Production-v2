import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Mail, Lock, ArrowRight, Eye, EyeOff, X } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/login")({
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const { setAuthed, updateProfile, setPlan } = useApp();
  const { plan } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [recoverOpen, setRecoverOpen] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryStatus, setRecoveryStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [recoveryMessage, setRecoveryMessage] = useState<string | null>(null);
  const [resetMode, setResetMode] = useState<"request" | "set">("request");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [setPasswordStatus, setSetPasswordStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [setPasswordMessage, setSetPasswordMessage] = useState<string | null>(null);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setResetMode("set");
        setRecoverOpen(true);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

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
    const { data: userData } = await supabase.auth.getUser();

if (userData.user) {
  const { data } = await supabase
    .from("profiles")
    .select("name, city, interests, photo_url, plan, xp")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (data) {
    updateProfile({
      name: data.name || "",
      city: data.city || "",
      interests: data.interests || [],
      photo: data.photo_url,
      xp: data.xp ?? 0,
    });

    if (data.plan) {
      setPlan(data.plan as typeof plan);
    }
  }
}
    setAuthed(true);
    navigate({ to: "/map" });
  };

  const openRecovery = () => {
    setResetMode("request");
    setRecoveryEmail("");
    setRecoveryStatus("idle");
    setRecoveryMessage(null);
    setNewPassword("");
    setConfirmPassword("");
    setSetPasswordStatus("idle");
    setSetPasswordMessage(null);
    setRecoverOpen(true);
  };

  const closeRecovery = () => setRecoverOpen(false);

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryStatus("loading");
    setRecoveryMessage(null);
    const { error } = await supabase.auth.resetPasswordForEmail(recoveryEmail, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) {
      setRecoveryStatus("error");
      setRecoveryMessage(error.message);
    } else {
      setRecoveryStatus("success");
      setRecoveryMessage("Te enviamos un enlace para restablecer tu contraseña. Revisa tu correo.");
    }
  };

  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setSetPasswordStatus("error");
      setSetPasswordMessage("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setSetPasswordStatus("error");
      setSetPasswordMessage("Las contraseñas no coinciden.");
      return;
    }
    setSetPasswordStatus("loading");
    setSetPasswordMessage(null);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      setSetPasswordStatus("error");
      setSetPasswordMessage(error.message);
    } else {
      setSetPasswordStatus("success");
      setSetPasswordMessage("Contraseña actualizada correctamente.");
      setAuthed(true);
      setTimeout(() => navigate({ to: "/map" }), 600);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col px-7 pt-16 pb-8 overflow-y-auto">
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
            type={showPassword ? "text" : "password"}
            required
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-11 pr-12 py-4 rounded-2xl bg-card border border-border text-sm focus:border-primary focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <button
          type="button"
          onClick={openRecovery}
          className="self-end text-xs text-primary font-medium mt-1"
        >
          ¿Olvidaste tu contraseña?
        </button>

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

      {recoverOpen && (
        <div
          className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeRecovery();
          }}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-h-[85%] overflow-y-auto bg-background rounded-t-3xl p-6 pb-8 animate-float-up shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">
                {resetMode === "set" ? "Crea una nueva contraseña" : "Recupera tu contraseña"}
              </h2>
              <button
                type="button"
                onClick={closeRecovery}
                aria-label="Cerrar"
                className="p-2 rounded-full hover:bg-muted text-muted-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-muted-foreground mb-6">
              {resetMode === "set"
                ? "Elige una contraseña segura para volver a entrar."
                : "Ingresa tu correo y te enviaremos un enlace para restablecer tu acceso."}
            </p>

            {resetMode === "request" ? (
              <form onSubmit={handleRecoverySubmit} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="email"
                    required
                    placeholder="Correo electrónico"
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-4 rounded-2xl bg-card border border-border text-sm focus:border-primary focus:outline-none"
                  />
                </div>

                {recoveryMessage && (
                  <p
                    className={`text-xs text-center ${
                      recoveryStatus === "error" ? "text-destructive" : "text-emerald-400"
                    }`}
                  >
                    {recoveryMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={recoveryStatus === "loading"}
                  className="w-full rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold py-4 flex items-center justify-center gap-2 shadow-[0_10px_30px_-10px_oklch(0.72_0.18_35/0.6)] active:scale-[0.98] transition-transform disabled:opacity-60"
                >
                  {recoveryStatus === "loading" ? "Enviando..." : "Enviar enlace"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleSetPassword} className="space-y-4">
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Nueva contraseña"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-11 pr-12 py-4 rounded-2xl bg-card border border-border text-sm focus:border-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((v) => !v)}
                    aria-label={showNewPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Confirmar contraseña"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-11 pr-12 py-4 rounded-2xl bg-card border border-border text-sm focus:border-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    aria-label={showConfirmPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {setPasswordMessage && (
                  <p
                    className={`text-xs text-center ${
                      setPasswordStatus === "error" ? "text-destructive" : "text-emerald-400"
                    }`}
                  >
                    {setPasswordMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={setPasswordStatus === "loading"}
                  className="w-full rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold py-4 flex items-center justify-center gap-2 shadow-[0_10px_30px_-10px_oklch(0.72_0.18_35/0.6)] active:scale-[0.98] transition-transform disabled:opacity-60"
                >
                  {setPasswordStatus === "loading" ? "Guardando..." : "Actualizar contraseña"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
