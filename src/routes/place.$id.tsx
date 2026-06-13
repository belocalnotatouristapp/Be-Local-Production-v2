import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Check, Heart, Share2, Crown, Shield, Clock, Wallet, Compass, CalendarRange, Pencil } from "lucide-react";
import { places, safetyLabel, safetyColor, placePhotos } from "@/lib/data";
import { useApp } from "@/lib/store";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { rowToPlace, usePlaceReviews, useCreateReview } from "@/lib/places";
import { useAuth } from "@/lib/auth";
import { EditPlaceSheet } from "@/components/EditPlaceSheet";
import { SafeImage } from "@/components/SafeImage";
import { ErrorFallback } from "@/components/ErrorFallback";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/place/$id")({
  component: PlaceDetail,
  errorComponent: ({ error, reset }) => <ErrorFallback error={error} reset={reset} />,
  notFoundComponent: () => (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <p className="text-base font-semibold">Lugar no encontrado</p>
      <p className="text-sm text-muted-foreground mt-1">Puede que se haya removido.</p>
      <Link to="/map" className="text-primary mt-4 inline-block text-sm font-medium">Volver al mapa</Link>
    </div>
  ),
});

function PlaceDetail() {
  const { id } = Route.useParams();
  const seed = places.find((p) => p.id === id);
  const { visited, toggleVisited, modoLocal, setModoLocal } = useApp();
  const [activePhoto, setActivePhoto] = useState(0);
  const [editOpen, setEditOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [showReviewForm, setShowReviewForm] = useState(false);
  const { user } = useAuth();
  const profileQuery = useQuery({
  queryKey: ["profile-role", user?.id],
  enabled: !!user,
  queryFn: async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("is_creator")
      .eq("id", user!.id)
      .single();

    if (error) throw error;
    return data;
  },
});

  // Si no está en el seed, intentamos cargarlo desde Supabase (lugares creados por la comunidad)
  const remote = useQuery({
    queryKey: ["place-row", id],
    enabled: !seed,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("places")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data ?? null;
    },
  });

  const remotePlace = remote.data ? rowToPlace(remote.data) : null;
  const place = seed ?? remotePlace ?? null;
  const reviewsQuery = usePlaceReviews(id);
  const createReview = useCreateReview();
  const isOwner = !!(user && remote.data && remote.data.user_id === user.id);
  const isCreator = profileQuery.data?.is_creator === true;

  if (!seed && remote.isLoading) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <Skeleton className="h-[55%] w-full rounded-none" />
        <div className="p-5 space-y-3">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      </div>
    );
  }
  if (!seed && remote.isError) {
    return (
      <ErrorFallback
        error={remote.error as Error}
        reset={() => remote.refetch()}
        title="No pudimos cargar el lugar"
      />
    );
  }
  if (!place) throw notFound();
  const isVisited = visited.has(place.id);
  const ins = place.insight;
  const gallery = [...(placePhotos[place.id] ?? []), place.image].filter(Boolean) as string[];
  const photos = gallery.length > 0 ? gallery : [place.image];
  const currentImg = photos[activePhoto] ?? place.image;


  return (
    <div className="relative h-full w-full overflow-y-auto no-scrollbar">
      {/* Hero gallery */}
      <div className="relative h-[55%] w-full">
        <SafeImage src={currentImg} alt={place.name} className="w-full h-full object-cover transition-opacity duration-300" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-background" />

        {/* Top actions */}
        <div className="absolute top-0 left-0 right-0 px-5 pt-12 flex items-center justify-between">
          <Link to="/map" className="w-10 h-10 rounded-full glass flex items-center justify-center">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex gap-2">
            {isOwner && (
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                aria-label="Editar lugar"
                className="h-10 px-3 rounded-full glass flex items-center gap-1.5 text-xs font-semibold"
              >
                <Pencil className="w-3.5 h-3.5" />
                Editar
              </button>
            )}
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

        {/* Photo dots */}
        {photos.length > 1 && (
          <div className="absolute bottom-14 left-0 right-0 flex justify-center gap-1.5">
            {photos.map((_, i) => (
              <button
                key={i}
                onClick={() => setActivePhoto(i)}
                aria-label={`Foto ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === activePhoto ? "w-6 bg-primary" : "w-1.5 bg-white/50"
                }`}
              />
            ))}
          </div>
        )}

        {isVisited && (
          <div className="absolute bottom-6 right-5 px-3 py-1.5 rounded-full bg-[oklch(0.72_0.16_155)] text-white text-xs font-bold flex items-center gap-1.5 shadow-lg">
            <Check className="w-3.5 h-3.5" strokeWidth={3} /> Visitado
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {photos.length > 1 && (
        <div className="px-5 -mt-4 relative z-10">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {photos.map((src, i) => (
              <button
                key={i}
                onClick={() => setActivePhoto(i)}
                className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                  i === activePhoto ? "border-primary shadow-glow" : "border-white/10 opacity-70"
                }`}
              >
                <SafeImage src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      <div className="relative -mt-8 bg-background rounded-t-3xl px-6 pt-6 pb-32">
        <p className="text-[11px] uppercase tracking-wider text-primary font-semibold">
          {place.categoryLabel}
        </p>
        <h1 className="text-2xl font-bold mt-1">{place.name}</h1>
        <p className="text-sm text-muted-foreground mt-1">📍 {place.area}</p>

        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <div className="flex items-center gap-1.5 bg-card rounded-full px-3 py-1 border border-border">
            <Wallet className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-semibold">{ins.precioLocal}</span>
          </div>
          <div
            className="rounded-full px-3 py-1 text-xs font-medium flex items-center gap-1.5"
            style={{ background: `${safetyColor[place.safety]}30`, color: safetyColor[place.safety] }}
          >
            <Shield className="w-3 h-3" />
            {safetyLabel[place.safety]}
          </div>
        </div>

        {/* Modo Local toggle */}
        <button
          onClick={() => setModoLocal(!modoLocal)}
          className={`mt-4 w-full p-3 rounded-2xl border flex items-center justify-between transition-all ${
            modoLocal
              ? "bg-primary/10 border-primary/40"
              : "bg-card border-border"
          }`}
        >
          <div className="flex items-center gap-2">
            <Compass className={`w-4 h-4 ${modoLocal ? "text-primary" : "text-muted-foreground"}`} />
            <div className="text-left">
              <p className="text-xs font-semibold">Modo Local</p>
              <p className="text-[10px] text-muted-foreground">
                {modoLocal ? "Mostrando lo esencial" : "Prioriza precio, acción y seguridad"}
              </p>
            </div>
          </div>
          <span className={`w-9 h-5 rounded-full p-0.5 transition-colors ${modoLocal ? "bg-primary" : "bg-border"}`}>
            <span className={`block w-4 h-4 rounded-full bg-white transition-transform ${modoLocal ? "translate-x-4" : ""}`} />
          </span>
        </button>

        {/* INSIGHT LOCAL */}
        <section className="mt-6">
          <div className="flex items-center justify-between mb-3">
  <h2 className="text-sm font-semibold flex items-center gap-2">
    <span className="inline-block w-1 h-4 rounded-full bg-primary" />
    Insight Local
  </h2>

  {isCreator && isOwner ? (
    <button
      type="button"
      onClick={() => setEditOpen(true)}
      className="text-[10px] uppercase tracking-wider text-primary font-semibold"
    >
      Editar
    </button>
  ) : (
    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
      Información práctica
    </span>
  )}
</div>

          {/* Precio */}
          <InsightCard icon={<Wallet className="w-4 h-4 text-primary" />} title="Precio">
            <Row label="Rango local" value={ins.precioLocal} strong />
            <Row label="Variación para visitante" value={ins.precioVisitante} />
          </InsightCard>

          {/* Cómo actuar */}
          <InsightCard icon={<Compass className="w-4 h-4 text-primary" />} title="Cómo actuar">
            <ul className="space-y-1.5 mt-1">
              {ins.comoActuar.map((tip, i) => (
                <li key={i} className="flex gap-2 text-xs text-foreground/90">
                  <span className="text-primary mt-[2px]">·</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </InsightCard>

          {/* Actividades (solo si el lugar las define) */}
          {place.activities && place.activities.length > 0 && (
            <InsightCard icon={<Compass className="w-4 h-4 text-primary" />} title="Actividades">
              <ul className="space-y-1.5 mt-1">
                {place.activities.map((act, i) => (
                  <li key={i} className="flex gap-2 text-xs text-foreground/90">
                    <span className="text-primary mt-[2px]">·</span>
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </InsightCard>
          )}

          {/* Seguridad */}
          {!modoLocal || true ? (
            <InsightCard icon={<Shield className="w-4 h-4 text-primary" />} title="Seguridad">
              <Row label="Día" value={ins.seguridadDia} />
              <Row label="Noche" value={ins.seguridadNoche} />
            </InsightCard>
          ) : null}

          {/* Mejor momento */}
          {!modoLocal && (
            <InsightCard icon={<Clock className="w-4 h-4 text-primary" />} title="Mejor momento">
              <p className="text-xs text-foreground/90 mt-1">{ins.mejorMomento}</p>
            </InsightCard>
          )}

          {/* Temporadas */}
          {!modoLocal && (
            <InsightCard icon={<CalendarRange className="w-4 h-4 text-primary" />} title="Temporadas">
              <Row label="Alta afluencia" value={ins.temporadaAlta} />
              <Row label="Baja afluencia" value={ins.temporadaBaja} />
            </InsightCard>
          )}

          {/* Nota */}
          <p className="text-[11px] text-muted-foreground italic mt-3 px-1">
            {ins.nota}.
          </p>

          <div className="mt-6">
  <div className="flex items-center justify-between mb-3">
  <h2 className="text-sm font-semibold">
    Reseñas ({reviewsQuery.data?.length ?? 0})
  </h2>

  <button
    type="button"
    onClick={() => setShowReviewForm(!showReviewForm)}
    className="text-xs font-semibold text-primary"
  >
    {showReviewForm ? "Cancelar" : "Crear reseña"}
  </button>
</div>

  {showReviewForm && (
  <div className="space-y-2 mb-4">
  <div className="space-y-2 mb-4">
  <select
    value={rating}
    onChange={(e) => setRating(Number(e.target.value))}
    className="w-full p-3 rounded-xl bg-card border border-border text-sm"
  >
    <option value={5}>⭐⭐⭐⭐⭐ 5</option>
    <option value={4}>⭐⭐⭐⭐ 4</option>
    <option value={3}>⭐⭐⭐ 3</option>
    <option value={2}>⭐⭐ 2</option>
    <option value={1}>⭐ 1</option>
  </select>

  <textarea
    value={comment}
    onChange={(e) => setComment(e.target.value)}
    placeholder="Comparte tu experiencia..."
    className="w-full p-3 rounded-xl bg-card border border-border text-sm min-h-[90px]"
  />

  <button
    type="button"
    disabled={createReview.isPending}
    onClick={() =>
  createReview.mutate(
    {
      placeId: place.id,
      rating,
      comment,
    },
    {
      onSuccess: () => {
        setComment("");
        setRating(5);
        setShowReviewForm(false);
      },
    }
  )
}
    className="w-full rounded-xl bg-primary text-primary-foreground py-3 text-sm font-semibold"
  >
    {createReview.isPending ? "Publicando..." : "Publicar reseña"}
  </button>
</div>
</div>
)}

  {(reviewsQuery.data?.length ?? 0) === 0 ? (
    <p className="text-xs text-muted-foreground">
      Aún no hay reseñas.
    </p>
  ) : (
    <div className="space-y-3">
      {reviewsQuery.data?.map((review) => (
        <div
          key={review.id}
          className="p-3 rounded-2xl bg-card border border-border"
        >
          <p className="text-xs font-semibold">
            ⭐ {review.rating}/5
          </p>

          {review.comment && (
            <p className="text-xs text-muted-foreground mt-1">
              {review.comment}
            </p>
          )}
        </div>
      ))}
    </div>
  )}
</div>
        </section>

        {/* Descripción contextual */}
        {!modoLocal && (
          <div className="mt-6">
            <h2 className="text-sm font-semibold mb-2">Contexto</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{place.description}</p>
          </div>
        )}
      </div>

      {/* CTA fija al fondo de la página */}
      <div className="fixed bottom-0 left-0 right-0 z-40 glass-strong border-t border-border/50 px-5 pt-3 pb-5">
        <div className="flex gap-2 max-w-md mx-auto">
          <button
            onClick={() => toggleVisited(place.id)}
            className={`px-4 py-3.5 rounded-2xl font-semibold text-sm flex items-center gap-2 transition-all active:scale-95 ${
              isVisited
                ? "bg-[oklch(0.72_0.16_155)] text-white"
                : "bg-card border border-border"
            }`}
          >
            <Check className="w-4 h-4" strokeWidth={3} />
            {isVisited ? "Visitado" : "Marcar"}
          </button>
          <button className="flex-1 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold py-3.5 text-sm active:scale-[0.98] shadow-glow">
            Cómo llegar
          </button>
        </div>
      </div>

      {isOwner && remote.data && (
        <EditPlaceSheet
          open={editOpen}
          onOpenChange={setEditOpen}
          initial={{
            id: remote.data.id,
            name: remote.data.name,
            description: remote.data.description ?? "",
            category: remote.data.category,
            budget: remote.data.budget,
            safety: remote.data.safety ?? [],
            city: remote.data.city,
            lat: remote.data.lat,
            lng: remote.data.lng,
            photo_url: remote.data.photo_url,
            precio_visitante: remote.data.precio_visitante,
            seguridad_dia: remote.data.seguridad_dia,
            seguridad_noche: remote.data.seguridad_noche,
            mejor_momento: remote.data.mejor_momento,
            temporada_alta: remote.data.temporada_alta,
            temporada_baja: remote.data.temporada_baja,
            nota_local: remote.data.nota_local,
            como_actuar: remote.data.como_actuar,
          }}
        />
      )}
    </div>

  );
}

function InsightCard({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-3 p-4 rounded-2xl bg-card border border-border">
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <h3 className="text-xs font-semibold uppercase tracking-wider">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1">
      <span className="text-[11px] text-muted-foreground shrink-0">{label}</span>
      <span className={`text-xs text-right ${strong ? "font-semibold text-foreground" : "text-foreground/90"}`}>
        {value}
      </span>
    </div>
  );
}
