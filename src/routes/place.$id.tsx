import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Check, Heart, Share2, Crown, Star, Shield, Clock } from "lucide-react";
import { places, budgetLabel, safetyLabel, safetyColor } from "@/lib/data";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/place/$id")({
  component: PlaceDetail,
  notFoundComponent: () => (
    <div className="p-8 text-center">
      <p>Lugar no encontrado</p>
      <Link to="/map" className="text-primary mt-4 inline-block">Volver al mapa</Link>
    </div>
  ),
});

function PlaceDetail() {
  const { id } = Route.useParams();
  const place = places.find((p) => p.id === id);
  const { visited, toggleVisited } = useApp();

  if (!place) throw notFound();
  const isVisited = visited.has(place.id);

  const reviews = [
    { user: "Andrés M.", rating: 5, text: "Auténtico y muy seguro. Volvería sin pensarlo.", time: "Hace 2 días" },
    { user: "Lucía P.", rating: 5, text: "Mi rincón favorito de la ciudad. ¡Imprescindible!", time: "Hace 1 semana" },
    { user: "Diego R.", rating: 4, text: "Buen ambiente local, llega temprano.", time: "Hace 2 semanas" },
  ];

  return (
    <div className="relative h-full w-full overflow-y-auto no-scrollbar">
      {/* Hero image */}
      <div className="relative h-[55%] w-full">
        <img src={place.image} alt={place.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-background" />

        {/* Top actions */}
        <div className="absolute top-0 left-0 right-0 px-5 pt-12 flex items-center justify-between">
          <Link to="/map" className="w-10 h-10 rounded-full glass flex items-center justify-center">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex gap-2">
            <button className="w-10 h-10 rounded-full glass flex items-center justify-center">
              <Share2 className="w-4 h-4" />
            </button>
            <button className="w-10 h-10 rounded-full glass flex items-center justify-center">
              <Heart className="w-4 h-4" />
            </button>
          </div>
        </div>

        {place.exclusive && (
          <div className="absolute top-24 left-5 rounded-full px-3 py-1.5 bg-accent text-accent-foreground text-xs font-bold flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5" /> Lugar Exclusivo
          </div>
        )}

        {isVisited && (
          <div className="absolute bottom-6 right-5 px-3 py-1.5 rounded-full bg-[oklch(0.72_0.16_155)] text-white text-xs font-bold flex items-center gap-1.5 shadow-lg">
            <Check className="w-3.5 h-3.5" strokeWidth={3} /> Visitado
          </div>
        )}
      </div>

      {/* Content */}
      <div className="relative -mt-8 bg-background rounded-t-3xl px-6 pt-6 pb-32">
        <p className="text-[11px] uppercase tracking-wider text-primary font-semibold">
          {place.categoryLabel}
        </p>
        <h1 className="text-2xl font-bold mt-1">{place.name}</h1>
        <p className="text-sm text-muted-foreground mt-1">📍 {place.area}, Ciudad Juárez</p>

        <div className="flex items-center gap-2 mt-3">
          <div className="flex items-center gap-1 bg-card rounded-full px-3 py-1">
            <Star className="w-3.5 h-3.5 fill-accent text-accent" />
            <span className="text-sm font-semibold">{place.rating}</span>
            <span className="text-xs text-muted-foreground">({place.reviews})</span>
          </div>
          <div
            className="rounded-full px-3 py-1 text-xs font-medium flex items-center gap-1.5"
            style={{ background: `${safetyColor[place.safety]}30`, color: safetyColor[place.safety] }}
          >
            <Shield className="w-3 h-3" />
            {safetyLabel[place.safety]}
          </div>
        </div>

        {/* Quick info */}
        <div className="grid grid-cols-3 gap-3 mt-5">
          <Stat label="Presupuesto" value={budgetLabel[place.budget].split(" ")[0]} />
          <Stat label="Mejor hora" value={place.bestTime === "dia" ? "Día" : place.bestTime === "noche" ? "Noche" : "Día/Noche"} />
          <Stat label="Distancia" value="1.2 km" />
        </div>

        {/* Description */}
        <div className="mt-6">
          <h2 className="text-sm font-semibold mb-2">Descripción</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">{place.description}</p>
        </div>

        {/* Safety insight */}
        <div className="mt-5 p-4 rounded-2xl bg-card border border-border">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold">Percepción de seguridad</h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Los locales califican esta zona como <strong className="text-foreground">{safetyLabel[place.safety].toLowerCase()}</strong>.
            Recomendamos llegar en transporte privado después de las 22:00.
          </p>
        </div>

        {/* Reviews */}
        <div className="mt-6">
          <h2 className="text-sm font-semibold mb-3">Reseñas de locales</h2>
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.user} className="p-4 rounded-2xl bg-card border border-border">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{r.user}</span>
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {r.time}
                  </span>
                </div>
                <div className="flex gap-0.5 my-1">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-accent text-accent" />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="absolute bottom-0 left-0 right-0 z-30 glass px-5 pt-3 pb-6 border-t border-border">
        <div className="flex gap-2">
          <button
            onClick={() => toggleVisited(place.id)}
            className={`px-4 py-3.5 rounded-2xl font-semibold text-sm flex items-center gap-2 transition-all ${
              isVisited
                ? "bg-[oklch(0.72_0.16_155)] text-white"
                : "bg-card border border-border"
            }`}
          >
            <Check className="w-4 h-4" strokeWidth={3} />
            {isVisited ? "Visitado" : "Marcar"}
          </button>
          <button className="flex-1 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold py-3.5 active:scale-[0.98]">
            Cómo llegar
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center p-3 rounded-2xl bg-card border border-border">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="text-sm font-bold mt-0.5">{value}</p>
    </div>
  );
}
