import { useState } from "react";
import { CITY_LIST, type CityId, type CityIdentity } from "@/lib/cityThemes";
import { ChevronDown, Lock } from "lucide-react";

interface Props {
  current: CityId;
  unlocked: Set<CityId>;
  onSelect: (id: CityId) => void;
  isNight: boolean;
}

/** Holographic city identity selector — collectible "city skins". */
export function CitySelector({ current, unlocked, onSelect, isNight }: Props) {
  const [open, setOpen] = useState(false);
  const active = CITY_LIST.find((c) => c.id === current) ?? CITY_LIST[0];
  const palette = isNight ? active.palette.night : active.palette.day;

  return (
    <div className="relative pointer-events-auto">
      <button
        onClick={() => setOpen((o) => !o)}
        className="glass-strong rounded-full pl-1 pr-3 py-1 flex items-center gap-2 shadow-floating animate-city-glow"
        style={{ ["--belocal-glow" as string]: palette.glow } as React.CSSProperties}
        aria-label="Cambiar ciudad"
      >
        <span
          className="w-7 h-7 rounded-full flex items-center justify-center text-base"
          style={{
            background: `linear-gradient(135deg, ${palette.tint}, ${palette.glow})`,
            boxShadow: `inset 0 0 12px ${palette.glow}`,
          }}
        >
          {active.emoji}
        </span>
        <div className="flex flex-col items-start leading-tight">
          <span className="text-[11px] font-bold tracking-wide">{active.name}</span>
          <span className="text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
            {active.era}
          </span>
        </div>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute top-[calc(100%+8px)] left-0 right-0 min-w-[220px] glass-strong rounded-2xl p-2 shadow-floating animate-fade-in z-50">
          <p className="text-[9px] uppercase tracking-[0.15em] text-muted-foreground px-2 pt-1 pb-2">
            Identidades de ciudad
          </p>
          <div className="space-y-1">
            {CITY_LIST.map((c) => (
              <CityRow
                key={c.id}
                city={c}
                active={c.id === current}
                locked={!unlocked.has(c.id)}
                isNight={isNight}
                onClick={() => {
                  if (!unlocked.has(c.id)) return;
                  onSelect(c.id);
                  setOpen(false);
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function CityRow({
  city,
  active,
  locked,
  isNight,
  onClick,
}: {
  city: CityIdentity;
  active: boolean;
  locked: boolean;
  isNight: boolean;
  onClick: () => void;
}) {
  const palette = isNight ? city.palette.night : city.palette.day;
  return (
    <button
      onClick={onClick}
      disabled={locked}
      className={`w-full flex items-center gap-2 px-2 py-2 rounded-xl text-left transition-all ${
        active ? "bg-white/10" : "hover:bg-white/5"
      } ${locked ? "opacity-50 cursor-not-allowed" : "active:scale-[0.98]"}`}
    >
      <span
        className="w-9 h-9 rounded-full flex items-center justify-center text-lg shrink-0"
        style={{
          background: `linear-gradient(135deg, ${palette.tint}, ${palette.glow})`,
          boxShadow: `inset 0 0 14px ${palette.glow}`,
        }}
      >
        {city.emoji}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold truncate">{city.name}</p>
        <p className="text-[10px] text-muted-foreground truncate">{city.tagline}</p>
      </div>
      {locked ? (
        <Lock className="w-3.5 h-3.5 text-muted-foreground" />
      ) : active ? (
        <span
          className="w-2 h-2 rounded-full"
          style={{ background: palette.tint, boxShadow: `0 0 8px ${palette.glow}` }}
        />
      ) : null}
    </button>
  );
}
