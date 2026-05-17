import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Crown, Sparkles, Compass, Lock } from "lucide-react";
import { useApp } from "@/lib/store";
import type { Plan } from "@/lib/data";
import { BottomNav } from "@/components/BottomNav";
import { CITY_LIST } from "@/lib/cityThemes";

export const Route = createFileRoute("/plans")({
  component: Plans,
});

const plans = [
  {
    id: "adventurer" as Plan,
    name: "Aventurero",
    price: "Gratis",
    icon: Compass,
    color: "from-secondary to-secondary",
    features: ["Mapa de la ciudad", "Exploración básica", "Recomendaciones limitadas"],
  },
  {
    id: "enjoy" as Plan,
    name: "Enjoy",
    price: "$149/mes",
    icon: Sparkles,
    color: "from-primary to-primary/70",
    features: [
      "Recomendaciones completas",
      "Filtros por presupuesto y categoría",
      "Reseñas de usuarios",
      "Seguridad día / noche",
    ],
  },
  {
    id: "executive" as Plan,
    name: "Executive",
    price: "$399/mes",
    icon: Crown,
    color: "from-accent to-primary",
    features: [
      "Todo de Enjoy",
      "Lugares de lujo exclusivos",
      "Networking & negocios",
      "IA de recomendaciones",
      "Soporte prioritario",
    ],
  },
];

function Plans() {
  const { plan, setPlan, unlockedCities } = useApp();

  return (
    <div className="relative h-full w-full overflow-y-auto no-scrollbar pb-32">
      <div className="sticky top-0 z-20 glass px-5 pt-12 pb-3 flex items-center justify-between">
        <Link to="/profile" className="w-9 h-9 rounded-full bg-card flex items-center justify-center">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-base font-semibold">Mi suscripción</h1>
        <div className="w-9" />
      </div>

      <div className="px-6 pt-6">
        <div className="text-center mb-6">
          <div className="inline-flex w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent items-center justify-center mb-3">
            <Crown className="w-8 h-8 text-primary-foreground" />
          </div>
          <h2 className="text-2xl font-bold">Vive la ciudad sin límites</h2>
          <p className="text-sm text-muted-foreground mt-1">Cambia o cancela cuando quieras.</p>
        </div>

        <div className="space-y-4">
          {plans.map((p) => {
            const Icon = p.icon;
            const active = plan === p.id;
            return (
              <div
                key={p.id}
                className={`relative p-5 rounded-3xl overflow-hidden transition-all ${
                  active
                    ? "bg-gradient-to-br from-primary/15 to-accent/10 border-2 border-primary shadow-[0_0_40px_-10px_oklch(0.72_0.18_35/0.4)]"
                    : "bg-card border border-border"
                }`}
              >
                {active && (
                  <span className="absolute top-4 right-4 text-[10px] font-bold bg-primary text-primary-foreground px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Activo
                  </span>
                )}
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${p.color} flex items-center justify-center mb-3`}>
                  <Icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-lg font-bold">{p.name}</h3>
                <p className="text-xl font-bold text-gradient mt-0.5">{p.price}</p>

                <ul className="mt-4 space-y-2">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Check className="w-4 h-4 text-primary shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>

                {!active && (
                  <button
                    onClick={() => setPlan(p.id)}
                    className="w-full mt-4 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold py-3 active:scale-[0.98]"
                  >
                    {p.id === "adventurer" ? "Cambiar a gratis" : "Mejorar a " + p.name}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-[11px] text-muted-foreground text-center mt-6 leading-relaxed">
          Al continuar aceptas los Términos y Condiciones. Tu suscripción se renueva automáticamente.
        </p>

        {/* Identidades de ciudad coleccionadas */}
        <div className="mt-10">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-lg font-bold">Mis identidades de ciudad</h2>
            <span className="text-[11px] text-muted-foreground">
              {unlockedCities.size}/{CITY_LIST.length}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mb-4">
            Coleccionas una identidad por cada ciudad que exploras.
          </p>

          <div className="grid grid-cols-2 gap-3">
            {CITY_LIST.map((c) => {
              const unlocked = unlockedCities.has(c.id);
              const p = c.palette.night;
              return (
                <div
                  key={c.id}
                  className={`relative rounded-2xl overflow-hidden aspect-[3/4] p-3 flex flex-col justify-between border transition-all ${
                    unlocked
                      ? "border-primary/40 shadow-[0_0_30px_-12px_oklch(0.72_0.18_35/0.5)]"
                      : "border-border opacity-60 grayscale"
                  }`}
                  style={{
                    background: `linear-gradient(160deg, ${p.background} 0%, ${p.tint} 100%)`,
                  }}
                >
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `radial-gradient(circle at 30% 20%, ${p.glow}, transparent 60%)`,
                    }}
                  />
                  <div className="relative flex items-start justify-between">
                    <span className="text-2xl">{c.emoji}</span>
                    {unlocked ? (
                      <span className="text-[9px] uppercase tracking-wider font-bold bg-primary/90 text-primary-foreground px-1.5 py-0.5 rounded-full">
                        Obtenida
                      </span>
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="relative">
                    <p className="text-[10px] uppercase tracking-wider font-semibold opacity-80">
                      {c.era}
                    </p>
                    <p className="text-sm font-bold leading-tight" style={{ color: p.labelsText }}>
                      {c.name}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

      <BottomNav />
    </div>
  );
}
