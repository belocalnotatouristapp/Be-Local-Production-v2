import { createFileRoute, Link } from "@tanstack/react-router";
import { Settings, Crown, Heart, Bell, LogOut, ChevronRight, Check } from "lucide-react";
import { UserAvatar } from "@/components/UserAvatar";
import { BottomNav } from "@/components/BottomNav";
import { useApp } from "@/lib/store";
import { places, planLabel } from "@/lib/data";

export const Route = createFileRoute("/profile")({
  component: Profile,
});

function Profile() {
  const { profile, plan, visited } = useApp();
  const visitedPlaces = places.filter((p) => visited.has(p.id));

  return (
    <div className="relative h-full w-full overflow-y-auto no-scrollbar pb-28">
      {/* Cover */}
      <div className="relative h-44 bg-gradient-to-br from-primary/40 via-accent/20 to-background">
        <div className="absolute top-12 right-5 flex gap-2">
          <button className="w-9 h-9 rounded-full glass flex items-center justify-center">
            <Bell className="w-4 h-4" />
          </button>
          <button className="w-9 h-9 rounded-full glass flex items-center justify-center">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="px-6 -mt-12 relative">
        <div className="flex items-end gap-4">
          <UserAvatar size={96} ring />
          <div className="pb-2 flex-1">
            <h1 className="text-xl font-bold">{profile.name}</h1>
            <p className="text-xs text-muted-foreground">{profile.age} años · {profile.city}</p>
          </div>
        </div>

        {/* Plan card */}
        <Link
          to="/plans"
          className="mt-5 block p-4 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/10 border border-primary/30 active:scale-[0.99]"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Crown className="w-5 h-5 text-primary-foreground" />
            </div>
            <div className="flex-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Tu plan</p>
              <p className="text-sm font-bold">{planLabel[plan]}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </div>
        </Link>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          <Stat value={visitedPlaces.length} label="Visitados" />
          <Stat value={profile.interests.length} label="Intereses" />
          <Stat value={28} label="Reseñas" />
        </div>

        {/* Interests */}
        <div className="mt-6">
          <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
            Mis intereses
          </h2>
          <div className="flex flex-wrap gap-2">
            {profile.interests.map((i) => (
              <span key={i} className="px-3 py-1.5 rounded-full bg-card border border-border text-xs">
                {i}
              </span>
            ))}
          </div>
        </div>

        {/* Visited places */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs uppercase tracking-wider text-muted-foreground">
              Lugares visitados
            </h2>
            <Link to="/explore" className="text-xs text-primary">Ver todos</Link>
          </div>
          {visitedPlaces.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              Aún no has marcado ningún lugar.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {visitedPlaces.map((p) => (
                <Link
                  key={p.id}
                  to="/place/$id"
                  params={{ id: p.id }}
                  className="relative aspect-square rounded-2xl overflow-hidden active:scale-[0.98]"
                >
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                  <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[oklch(0.72_0.16_155)] flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                  </div>
                  <div className="absolute bottom-0 p-3">
                    <p className="text-xs font-bold leading-tight">{p.name}</p>
                    <p className="text-[10px] text-white/70">{p.area}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Menu */}
        <div className="mt-6 space-y-2">
          <MenuItem icon={Heart} label="Lugares favoritos" />
          <MenuItem icon={Bell} label="Notificaciones" />
          <MenuItem icon={Settings} label="Configuración" />
          <MenuItem icon={LogOut} label="Cerrar sesión" danger />
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="text-center p-3 rounded-2xl bg-card border border-border">
      <p className="text-xl font-bold text-gradient">{value}</p>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  );
}

function MenuItem({ icon: Icon, label, danger }: { icon: React.ComponentType<{ className?: string }>; label: string; danger?: boolean }) {
  return (
    <button className={`w-full flex items-center gap-3 p-4 rounded-2xl bg-card border border-border active:scale-[0.99] transition-transform ${danger ? "text-destructive" : ""}`}>
      <Icon className="w-4 h-4" />
      <span className="text-sm font-medium flex-1 text-left">{label}</span>
      <ChevronRight className="w-4 h-4 text-muted-foreground" />
    </button>
  );
}
