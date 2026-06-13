import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Crown, Sparkles, Compass } from "lucide-react";
import { useApp } from "@/lib/store";
import { supabase } from "@/integrations/supabase/client";
import type { Plan } from "@/lib/data";

export const Route = createFileRoute("/plans-select")({
  component: PlansSelect,
});

const plans = [
  {
    id: "adventurer" as Plan,
    name: "Aventurero",
    price: "Gratis",
    icon: Compass,
    tagline: "Explora lo básico",
    features: [
      "Mapa de la ciudad",
      "Exploración básica",
      "Recomendaciones limitadas",
      "Tu pin con foto en el mapa",
    ],
  },
  {
    id: "enjoy" as Plan,
    name: "Enjoy",
    price: "$99",
    period: "/mes",
    icon: Sparkles,
    tagline: "Para vivir la ciudad",
    popular: true,
    features: [
      "Recomendaciones completas",
      "Filtros por presupuesto",
      "Todas las categorías",
      "Reseñas de usuarios",
      "Zonas seguras día y noche",
    ],
  },
  {
    id: "executive" as Plan,
    name: "Executive",
    price: "$199",
    period: "/mes",
    icon: Crown,
    tagline: "La ciudad sin filtros",
    features: [
      "Todo de Enjoy",
      "Lugares exclusivos de lujo",
      "Networking y negocios",
      "Insights avanzados de seguridad",
      "Recomendaciones personalizadas IA",
    ],
  },
];

function PlansSelect() {
  const navigate = useNavigate();
  const setPlan = useApp((s) => s.setPlan);
  const setAuthed = useApp((s) => s.setAuthed);
  const current = useApp((s) => s.plan);
  const [selectedPlan, setSelectedPlan] = useState<Plan>(current);

  return (
    <div className="relative h-full w-full flex flex-col px-6 pt-12 pb-6 overflow-y-auto no-scrollbar">
      <div className="text-center animate-float-up">
        <h1 className="text-2xl font-bold">Elige tu plan</h1>
        <p className="text-sm text-muted-foreground mt-1">Cancela cuando quieras.</p>
      </div>

      <div className="space-y-3 mt-6">
        {plans.map((p) => {
          const Icon = p.icon;
          const active = current === p.id;
          return (
            <button
              key={p.id}
              onClick={async () => {
              setPlan(p.id);
              setSelectedPlan(p.id);

          const { data } = await supabase.auth.getUser();

              if (data.user) {
              const result = await supabase
              .from("profiles")
              .update({ plan: p.id })
              .eq("id", data.user.id)
              .select();

              console.log(result);
              }
            }}
              className={`w-full text-left p-5 rounded-2xl transition-all relative overflow-hidden ${
                active
                  ? "bg-gradient-to-br from-primary/20 to-accent/10 border-2 border-primary"
                  : "bg-card border border-border"
              }`}
            >
              {p.popular && (
                <span className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider bg-accent text-accent-foreground px-2 py-0.5 rounded-full">
                  Popular
                </span>
              )}
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    active ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-lg font-bold">{p.name}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground">{p.tagline}</p>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-xl font-bold">{p.price}</span>
                    {p.period && <span className="text-xs text-muted-foreground">{p.period}</span>}
                  </div>
                </div>
              </div>
              <ul className="mt-4 space-y-1.5">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      <button
        onClick={async () => {
        const { data } = await supabase.auth.getUser();

        if (data.user) {
        await supabase
        .from("profiles")
        .update({ plan: selectedPlan })
        .eq("id", data.user.id);
    }

  setAuthed(true);
  navigate({ to: "/map" });
}}
        className="w-full mt-6 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold py-4 active:scale-[0.98]"
      >
        Empezar ahora
      </button>
    </div>
  );
}
