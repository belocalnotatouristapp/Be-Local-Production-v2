import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, X, Users, Sparkles } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { SafeImage } from "@/components/SafeImage";
import { ErrorFallback } from "@/components/ErrorFallback";
import { Skeleton } from "@/components/ui/skeleton";
import { trustedFor } from "@/lib/trust";
import {
  useUserPlaces,
  CREATE_CATEGORIES,
  BUDGET_OPTIONS,
  SAFETY_TAGS,
  type CreateCategoryId,
  type BudgetId,
  type SafetyTag,
} from "@/lib/places";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/explore")({
  component: Explore,
  errorComponent: ({ error, reset }) => <ErrorFallback error={error} reset={reset} />,
});

function Explore() {
  const { visited, isNight } = useApp();
  const cityId = "juarez";
  const placesQuery = useUserPlaces(cityId);

  const [cats, setCats] = useState<CreateCategoryId[]>([]);
  const [budgets, setBudgets] = useState<BudgetId[]>([]);
  const [safety, setSafety] = useState<SafetyTag[]>([]);

  const toggle = <T,>(set: T[], v: T, setter: (n: T[]) => void) =>
    setter(set.includes(v) ? set.filter((x) => x !== v) : [...set, v]);

  const data = placesQuery.data ?? [];
  const filtered = data.filter((p) => {
    if (cats.length && !cats.includes(p.category as CreateCategoryId)) return false;
    if (budgets.length && !budgets.includes(p.budget as BudgetId)) return false;
    if (safety.length) {
      // Para lugares Supabase, p.safety legacy se derivó. También leemos tags reales si existen.
      const tags = (p as unknown as { safetyTags?: SafetyTag[] }).safetyTags ?? [];
      const hasMatch =
        safety.some((s) => tags.includes(s)) ||
        (safety.includes("segura") && p.safety === "segura");
      if (!hasMatch) return false;
    }
    return true;
  });

  const activeCount = cats.length + budgets.length + safety.length;
  const clearAll = () => {
    setCats([]);
    setBudgets([]);
    setSafety([]);
  };

  return (
    <div className="relative h-full w-full overflow-y-auto no-scrollbar pb-32">
      <div className="sticky top-0 z-20 glass px-5 pt-12 pb-3">
        <div className="flex items-center justify-between">
          <Link to="/map" className="w-9 h-9 rounded-full bg-card flex items-center justify-center">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-base font-semibold">Explorar</h1>
          {activeCount > 0 ? (
            <button onClick={clearAll} className="text-xs text-primary font-medium flex items-center gap-1">
              <X className="w-3 h-3" /> Limpiar
            </button>
          ) : (
            <div className="w-9" />
          )}
        </div>
      </div>

      <div className="px-5 pt-4">
        <FilterRow label="Categoría">
          {CREATE_CATEGORIES.map((c) => (
            <Chip key={c.id} active={cats.includes(c.id)} onClick={() => toggle(cats, c.id, setCats)} label={c.label} />
          ))}
        </FilterRow>

        <FilterRow label="Presupuesto">
          {BUDGET_OPTIONS.map((b) => (
            <Chip key={b.id} active={budgets.includes(b.id)} onClick={() => toggle(budgets, b.id, setBudgets)} label={b.label} />
          ))}
        </FilterRow>

        <FilterRow label="Seguridad">
          {SAFETY_TAGS.map((s) => (
            <Chip key={s.id} active={safety.includes(s.id)} onClick={() => toggle(safety, s.id, setSafety)} label={s.label} />
          ))}
        </FilterRow>
      </div>

      <div className="px-5 mt-6">
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="text-xl font-bold">
            {filtered.length} {filtered.length === 1 ? "lugar" : "lugares"}
          </h2>
          <span className="text-xs text-muted-foreground">{isNight ? "Vista nocturna" : "Vista diurna"}</span>
        </div>

        {placesQuery.isLoading && (
          <div className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-3xl overflow-hidden bg-card border border-border">
                <Skeleton className="aspect-[16/10] w-full rounded-none" />
                <div className="p-4 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {placesQuery.isError && !placesQuery.isLoading && (
          <div className="text-center py-12 text-sm text-muted-foreground">
            No pudimos cargar los lugares. Revisa tu conexión.
          </div>
        )}

        {!placesQuery.isLoading && data.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            Aún no hay lugares en esta ciudad. Sé el primero en agregar uno desde el mapa.
          </div>
        )}

        <div className="space-y-4">
          {filtered.map((p) => {
            const trusted = trustedFor(p.id);
            const top = trusted[0];
            return (
              <Link
                key={p.id}
                to="/place/$id"
                params={{ id: p.id }}
                className="block animate-float-up active:scale-[0.99] transition-transform"
              >
                <div className="rounded-3xl overflow-hidden bg-card border border-border">
                  <div className="relative aspect-[16/10]">
                    <SafeImage src={p.image} alt={p.name} className="w-full h-full object-cover" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                    <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
                      <span className="glass rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider">
                        {p.categoryLabel}
                      </span>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h3 className="text-lg font-bold leading-tight">{p.name}</h3>
                      <p className="text-xs text-white/85 mt-0.5">📍 {p.area}</p>
                    </div>
                  </div>

                  {top && (
                    <div className="px-4 py-3 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shrink-0 text-[12px] font-bold text-primary-foreground">
                        {top.firstName[0]}
                        {top.lastName[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          Recomendado por {trusted.length} {trusted.length === 1 ? "local" : "locales"} con 100+ XP
                        </p>
                        <p className="text-sm font-semibold truncate">
                          {top.firstName} {top.lastName}
                          <span className="ml-1.5 text-[10.5px] font-bold text-primary inline-flex items-center gap-0.5">
                            <Sparkles className="w-3 h-3" /> {top.xp} XP
                          </span>
                        </p>
                      </div>
                      {visited.has(p.id) && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[oklch(0.72_0.16_155)]/20 text-[oklch(0.82_0.16_155)]">
                          Visitado
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}

          {!placesQuery.isLoading && data.length > 0 && filtered.length === 0 && (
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
        active ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground"
      }`}
    >
      {label}
    </button>
  );
}
