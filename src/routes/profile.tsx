import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Settings, Crown, Heart, Bell, LogOut, ChevronRight, Check, MapPin, Sparkles } from "lucide-react";
import { UserAvatar } from "@/components/UserAvatar";
import { BottomNav } from "@/components/BottomNav";
import { SafeImage } from "@/components/SafeImage";
import { ErrorFallback } from "@/components/ErrorFallback";
import { useApp } from "@/lib/store";
import { planLabel } from "@/lib/data";
import { useUserPlaces } from "@/lib/places";
import { supabase } from "@/integrations/supabase/client";
import { signOut } from "@/lib/auth";
import { useAuth } from "@/lib/auth";
import { useProfileCounts } from "@/lib/places";
import heroLaX from "@/assets/profile-hero-lax.jpg";

export const Route = createFileRoute("/profile")({
  component: Profile,
  errorComponent: ({ error, reset }) => <ErrorFallback error={error} reset={reset} />,
});

function Profile() {
  const navigate = useNavigate();
  const { profile, plan, visited, updateProfile, setPlan, setAuthed } = useApp();
  const { user } = useAuth();
  const counts = useProfileCounts(user?.id);
  const { data: places = [] } = useUserPlaces();

  const visitedPlaces = places
    .filter((p) => visited.has(p.id))
    .slice(-2)
    .reverse();

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) { navigate({ to: "/login" }); return; }
      const { data } = await supabase
        .from("profiles")
        .select("name, city, interests, photo_url, plan, xp")
        .eq("id", u.user.id)
        .maybeSingle();
      if (mounted && data) {
        updateProfile({
          name: data.name || profile.name,
          city: data.city || profile.city,
          interests: data.interests || [],
          photo: data.photo_url,
          xp: data.xp ?? 0,
        });
        if (data.plan) setPlan(data.plan as typeof plan);
      }
    })();
    return () => { mounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = async () => {
    await signOut();
    setAuthed(false);
    navigate({ to: "/login" });
  };

  return (
    <div className="relative h-full w-full overflow-y-auto no-scrollbar pb-32 bg-background">
      {/* Immersive hero — La X, Plaza de la Mexicanidad */}
      <div className="relative h-72 w-full overflow-hidden">
        <SafeImage
          src={heroLaX}
          alt="La X — Plaza de la Mexicanidad, Ciudad Juárez"
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />
        {/* Cinematic gradients */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />

        {/* Top floating actions */}
        <div className="absolute top-12 left-5 right-5 flex items-center justify-between z-10">
          <div className="glass-strong rounded-full px-3 py-1.5 flex items-center gap-1.5 shadow-floating">
            <MapPin className="w-3 h-3 text-primary" />
            <span className="text-[11px] font-semibold tracking-wide">Ciudad Juárez</span>
          </div>
          <div className="flex gap-2">
            <button className="w-10 h-10 rounded-full glass-strong flex items-center justify-center shadow-floating active:scale-95 transition-transform">
              <Bell className="w-4 h-4" />
            </button>
            <button 
            onClick={() => navigate({ to: "/profile-setup" })}
            className="w-10 h-10 rounded-full glass-strong flex items-center justify-center shadow-floating active:scale-95 transition-transform">
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Location caption */}
        <div className="absolute bottom-20 left-5 z-10">
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/70 font-medium">
            Plaza de la Mexicanidad
          </p>
          <p className="text-xs text-white/50 mt-0.5">La X · Símbolo fronterizo</p>
        </div>
      </div>

      {/* Profile photo overlapping hero */}
      <div className="px-6 -mt-16 relative z-10">
        <div className="flex items-end gap-4">
          <div className="relative">
            <div className="absolute -inset-1 rounded-full bg-gradient-to-br from-primary to-accent blur-md opacity-60" />
            <div className="relative rounded-full p-1 bg-gradient-to-br from-primary to-accent shadow-floating">
              <div className="rounded-full overflow-hidden ring-4 ring-background">
                <UserAvatar size={104} />
              </div>
            </div>
          </div>
          <div className="pb-3 flex-1">
            <h1 className="text-2xl font-bold tracking-tight">{profile.name}</h1>
            <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-primary" />  {profile.xp ?? 0} XP
            </p>
          </div>
        </div>

        {/* Plan card — premium gradient */}
        <Link
          to="/plans"
          className="mt-6 block relative rounded-3xl overflow-hidden active:scale-[0.99] transition-transform shadow-floating"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/80 to-accent" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,oklch(1_0_0/0.25),transparent_50%)]" />
          <div className="relative p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl glass-strong flex items-center justify-center">
              <Crown className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/70 font-medium">
                Tu plan actual
              </p>
              <p className="text-base font-bold text-white mt-0.5">{planLabel[plan]}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-white/80" />
          </div>
        </Link>

        {/* Stats reales (Supabase) */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          <Stat value={counts.data?.places ?? 0} label="Lugares" />
          <Stat value={profile.interests.length} label="Intereses" />
          <Stat value={counts.data?.reviews ?? 0} label="Reseñas" />
        </div>

        {/* Interests */}
        <div className="mt-7">
          <h2 className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground mb-3 font-semibold">
            Mis intereses
          </h2>
          <div className="flex flex-wrap gap-2">
            {profile.interests.map((i) => (
              <span
                key={i}
                className="px-3.5 py-1.5 rounded-full glass text-xs font-medium"
              >
                {i}
              </span>
            ))}
          </div>
        </div>

        {/* Visited places */}
        <div className="mt-7">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground font-semibold">
              Lugares visitados
            </h2>
            <Link to="/explore" className="text-xs text-primary font-semibold">
              Ver todos
            </Link>
          </div>
          {visitedPlaces.length === 0 ? (
            <div className="py-10 text-center glass rounded-3xl">
              <p className="text-sm text-muted-foreground">
                Aún no has marcado ningún lugar.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {visitedPlaces.map((p) => (
                <Link
                  key={p.id}
                  to="/place/$id"
                  params={{ id: p.id }}
                  className="relative aspect-square rounded-3xl overflow-hidden active:scale-[0.98] transition-transform shadow-card"
                >
                  <SafeImage
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  <div className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[oklch(0.72_0.16_155)] flex items-center justify-center shadow-glow ring-2 ring-white/20">
                    <Check className="w-4 h-4 text-white" strokeWidth={3} />
                  </div>
                  <div className="absolute bottom-0 p-3">
                    <p className="text-xs font-bold leading-tight text-white">{p.name}</p>
                    <p className="text-[10px] text-white/70 mt-0.5">{p.area}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Menu */}
        <div className="mt-7 space-y-2">
          <MenuItem icon={Heart} label="Lugares favoritos" />
          <MenuItem icon={Bell} label="Notificaciones" />
          <MenuItem icon={Settings} label="Configuración" onClick={() => navigate({ to: "/profile-setup" })}/>
          <MenuItem icon={LogOut} label="Cerrar sesión" danger onClick={handleLogout} />
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="text-center p-3.5 rounded-2xl glass-strong">
      <p className="text-2xl font-bold text-gradient">{value}</p>
      <p className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground mt-1 font-medium">
        {label}
      </p>
    </div>
  );
}

function MenuItem({
  icon: Icon,
  label,
  danger,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  danger?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-4 rounded-2xl glass active:scale-[0.99] transition-transform ${
        danger ? "text-destructive" : ""
      }`}
    >
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${danger ? "bg-destructive/15" : "bg-primary/15"}`}>
        <Icon className={`w-4 h-4 ${danger ? "text-destructive" : "text-primary"}`} />
      </div>
      <span className="text-sm font-medium flex-1 text-left">{label}</span>
      <ChevronRight className="w-4 h-4 text-muted-foreground" />
    </button>
  );
}
