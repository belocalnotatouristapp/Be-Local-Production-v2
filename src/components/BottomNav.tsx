import { Link, useLocation } from "@tanstack/react-router";
import { Map, Compass, User, Crown } from "lucide-react";

const items = [
  { to: "/map", icon: Map, label: "Mapa" },
  { to: "/explore", icon: Compass, label: "Explorar" },
  { to: "/plans", icon: Crown, label: "Plan" },
  { to: "/profile", icon: User, label: "Perfil" },
] as const;

export function BottomNav() {
  const loc = useLocation();
  return (
    <nav className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-2 pointer-events-none">
      <div className="pointer-events-auto inline-block">
      <div className="glass-strong rounded-full px-2 py-2 flex items-center gap-1 shadow-floating">
        {items.map(({ to, icon: Icon, label }) => {
          const active = loc.pathname === to || (to === "/map" && loc.pathname === "/");
          return (
            <Link
              key={to}
              to={to}
              className={`relative flex items-center gap-2 px-3.5 py-2.5 rounded-full transition-all duration-300 active:scale-95 ${
                active
                  ? "bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-glow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.4 : 1.9} />
              {active && (
                <span className="text-[11px] font-semibold tracking-wide pr-1 animate-fade-in">
                  {label}
                </span>
              )}
            </Link>
          );
        })}
      </div>
      </div>
    </nav>
  );
}
