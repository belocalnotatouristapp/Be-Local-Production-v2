import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, X, Crown, Users, Sparkles } from "lucide-react";
import {
  places,
  categories,
  budgetLabel,
  safetyLabel,
  type Budget,
  type Safety,
} from "@/lib/data";
import { useApp } from "@/lib/store";
import { BottomNav } from "@/components/BottomNav";
import { trustedFor } from "@/lib/trust";

export const Route = createFileRoute("/explore")({
  component: Explore,
});

function Explore() {
  const {
    filters,
    toggleBudget,
    toggleCategory,
    toggleSafety,
    clearFilters,
    visited,
    plan,
    isNight,
  } = useApp();

  const filtered = places.filter((p) => {
    if (plan === "adventurer" && p.exclusive) return false;
    if (filters.budgets.length && !filters.budgets.includes(p.budget)) return false;
    if (filters.categories.length && !filters.categories.includes(p.category)) return false;
    if (filters.safety.length && !filters.safety.includes(p.safety)) return false;
    if (isNight && p.bestTime === "dia") return false;
    return true;
  });

  const activeCount =
    filters.budgets.length + filters.categories.length + filters.safety.length;

  return (
    <div className="relative h-full w-full overflow-y-auto no-scrollbar pb-32">
      {/* Header */}
      <div className="sticky top-0 z-20 glass px-5 pt-12 pb-3">
        <div className="flex items-center justify-between">
          <Link to="/map" className="w-9 h-9 rounded-full bg-card flex items-center justify-center">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-base font-semibold">Explorar</h1>
          {activeCount > 0 ? (
            <button
              onClick={clearFilters}
              className="text-xs text-primary font-medium flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Limpiar
            </button>
          ) : (
            <div className="w-9" />
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="px-5 pt-4">
        <FilterRow label="Categoría">
          {categories.map((c) => {
            const active = filters.categories.includes(c.id);
            return (
              <Chip
                key={c.id}
                active={active}
                onClick={() => toggleCategory(c.id)}
                label={`${c.icon} ${c.label}`}
              />
            );
          })}
        </FilterRow>

        <FilterRow label="Presupuesto">
          {(["bajo", "medio", "alto"] as Budget[]).map((b) => (
            <Chip
              key={b}
              active={filters.budgets.includes(b)}
              onClick={() => toggleBudget(b)}
              label={budgetLabel[b]}
            />
          ))}
        </FilterRow>

        <FilterRow label="Seguridad">
          {(["segura", "semi", "insegura"] as Safety[]).map((s) => (
            <Chip
              key={s}
              active={filters.safety.includes(s)}
              onClick={() => toggleSafety(s)}
              label={safetyLabel[s]}
            />
          ))}
        </FilterRow>
      </div>

      {/* Results */}
      <div className="px-5 mt-6">
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="text-xl font-bold">
            {filtered.length} {filtered.length === 1 ? "lugar" : "lugares"}
          </h2>
          <span className="text-xs text-muted-foreground">
            {isNight ? "Vista nocturna" : "Vista diurna"}
          </span>
        </div>

        <div className="space-y-4">
          {filtered.map((p) => (
            <Link
              key={p.id}
              to="/place/$id"
              params={{ id: p.id }}
              className="block animate-float-up active:scale-[0.99] transition-transform"
            >
              <div className="relative rounded-3xl overflow-hidden bg-card aspect-[4/3]">
                <img src={p.image} alt={p.name} className="w-full h-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* badges */}
                <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
                  <div className="flex flex-col gap-1.5">
                    <span className="glass rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider">
                      {p.categoryLabel}
                    </span>
                    {p.exclusive && (
                      <span className="rounded-full px-2.5 py-1 text-[10px] font-semibold bg-accent text-accent-foreground flex items-center gap-1 w-fit">
                        <Crown className="w-3 h-3" /> Exclusivo
                      </span>
                    )}
                  </div>
                  {visited.has(p.id) && (
                    <div className="w-8 h-8 rounded-full bg-[oklch(0.72_0.16_155)] flex items-center justify-center ring-2 ring-white/30">
                      <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 text-white">
                        <path d="M5 12l5 5L20 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  )}
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="text-lg font-bold leading-tight">{p.name}</h3>
                  <div className="flex items-center gap-2 mt-1 text-xs text-white/85 flex-wrap">
                    <span>📍 {p.area}</span>
                    <span className="opacity-60">·</span>
                    <span className="font-medium">{p.insight.precioLocal.split(" ")[0]} <span className="opacity-70">local</span></span>
                  </div>
                </div>
              </div>
            </Link>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground text-sm">
              No hay lugares con esos filtros.
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">{label}</p>
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">{children}</div>
    </div>
  );
}

function Chip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-medium transition-all ${
        active
          ? "bg-primary text-primary-foreground"
          : "bg-card border border-border text-muted-foreground"
      }`}
    >
      {label}
    </button>
  );
}
