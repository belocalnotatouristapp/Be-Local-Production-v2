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
    <nav className="absolute bottom-0 left-0 right-0 z-30 glass border-t border-border px-2 pt-2 pb-6">
      <div className="flex items-center justify-around">
        {items.map(({ to, icon: Icon, label }) => {
          const active = loc.pathname === to || (to === "/map" && loc.pathname === "/");
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-1 px-4 py-1.5 rounded-xl transition-all ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.5 : 1.8} />
              <span className="text-[10px] font-medium tracking-wide">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
