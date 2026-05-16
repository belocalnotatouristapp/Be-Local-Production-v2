import { useRef } from "react";
import { ShieldCheck, X } from "lucide-react";
import { INTENTS, type IntentId } from "@/lib/intents";

interface Props {
  active: IntentId | null;
  onChange: (id: IntentId | null) => void;
  onlySafe: boolean;
  onToggleSafe: (v: boolean) => void;
  matchCount?: number;
  glow?: string;
}

/**
 * Radar de Intención Humana.
 * Tira horizontal de chips sobre el mapa. Una intención a la vez.
 * Toggle "solo seguros" actúa como capa extra (no exclusiva).
 */
export function IntentRadar({
  active,
  onChange,
  onlySafe,
  onToggleSafe,
  matchCount,
  glow,
}: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const activeDef = active ? INTENTS.find((i) => i.id === active) : null;

  return (
    <div className="pointer-events-auto w-full space-y-1.5">
      <div
        ref={scrollerRef}
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-1 -mx-1 px-1"
        style={{ scrollSnapType: "x proximity" }}
        role="tablist"
        aria-label="Radar de intención"
      >
        {/* Toggle solo seguros — primer chip, siempre visible */}
        <button
          type="button"
          onClick={() => onToggleSafe(!onlySafe)}
          aria-pressed={onlySafe}
          className={`shrink-0 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all shadow-floating ${
            onlySafe
              ? "bg-[oklch(0.72_0.16_155)]/90 text-background"
              : "glass-strong text-foreground/85"
          }`}
          style={{ scrollSnapAlign: "start" }}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          Solo seguros
        </button>

        {INTENTS.map((intent) => {
          const Icon = intent.icon;
          const isActive = active === intent.id;
          return (
            <button
              key={intent.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(isActive ? null : intent.id)}
              className={`shrink-0 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all shadow-floating ${
                isActive
                  ? "btn-premium animate-city-glow"
                  : "glass-strong text-foreground/85 hover:text-foreground"
              }`}
              style={
                isActive && glow
                  ? ({ ["--belocal-glow" as string]: glow } as React.CSSProperties)
                  : undefined
              }
            >
              <Icon className="w-3.5 h-3.5" />
              {intent.label}
            </button>
          );
        })}
      </div>

      {/* Banner contextual cuando hay intención activa */}
      {activeDef && (
        <div className="flex items-center gap-2 glass rounded-full pl-3 pr-1 py-1 animate-fade-in">
          <span
            className="w-1.5 h-1.5 rounded-full bg-primary shrink-0"
            style={{ boxShadow: "0 0 8px var(--primary)" }}
          />
          <p className="text-[10.5px] text-foreground/85 truncate flex-1">
            {activeDef.hint}
            {typeof matchCount === "number" && (
              <span className="text-muted-foreground">
                {" "}· {matchCount} {matchCount === 1 ? "lugar" : "lugares"}
              </span>
            )}
          </p>
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label="Quitar intención"
            className="w-6 h-6 rounded-full flex items-center justify-center text-foreground/70 hover:text-foreground active:scale-90 transition-transform"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
