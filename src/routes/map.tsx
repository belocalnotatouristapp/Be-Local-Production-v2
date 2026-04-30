import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useRef, useCallback, useEffect } from "react";
import { Search, SlidersHorizontal, Sun, Moon, Check, Crown, MapPin, Plus, Minus, Locate, Sparkles } from "lucide-react";
import { places, safetyZones, safetyColor, planLabel, cityCenter, distanceKm } from "@/lib/data";
import { useApp } from "@/lib/store";
import { UserAvatar } from "@/components/UserAvatar";
import { BottomNav } from "@/components/BottomNav";

export const Route = createFileRoute("/map")({
  component: MapScreen,
});

const MIN_ZOOM = 0.8;
const MAX_ZOOM = 4;

function MapScreen() {
  const navigate = useNavigate();
  const { isNight, setNight, visited, plan } = useApp();
  const [selected, setSelected] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isInteracting, setIsInteracting] = useState(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const selectedPlace = places.find((p) => p.id === selected);

  // Proximity context: if user is within ~80km of Ciudad Juárez (or no geo), surface nearby experiences
  const nearJuarez =
    !userCoords || distanceKm(userCoords, cityCenter.juarez) < 80;

  const visiblePlaces = places
    .filter((p) => (plan === "adventurer" ? !p.exclusive : true))
    .map((p) => ({
      ...p,
      isRecommended: !!p.recommended && nearJuarez,
      distanceKm: p.coords && userCoords ? distanceKm(userCoords, p.coords) : null,
    }));

  // Real-time geolocation (silent, opt-in by browser)
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    const id = navigator.geolocation.watchPosition(
      (pos) => setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {
        // Permission denied or unavailable — keep default (assume Juárez context)
      },
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 10_000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, []);


  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const gestureRef = useRef({
    startDist: 0,
    startZoom: 1,
    panStart: null as { x: number; y: number } | null,
    panOrigin: { x: 0, y: 0 },
  });

  const clampZoom = (z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));
  const zoomIn = () => setZoom((z) => clampZoom(+(z + 0.25).toFixed(2)));
  const zoomOut = () => setZoom((z) => clampZoom(+(z - 0.25).toFixed(2)));
  const resetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = Array.from(pointersRef.current.values());
    if (pts.length === 2) {
      const dx = pts[0].x - pts[1].x;
      const dy = pts[0].y - pts[1].y;
      gestureRef.current.startDist = Math.hypot(dx, dy);
      gestureRef.current.startZoom = zoom;
      gestureRef.current.panStart = null;
      setIsInteracting(true);
    } else if (pts.length === 1) {
      gestureRef.current.panStart = { x: pts[0].x, y: pts[0].y };
      gestureRef.current.panOrigin = { ...pan };
    }
  }, [zoom, pan]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = Array.from(pointersRef.current.values());
    if (pts.length === 2) {
      const dx = pts[0].x - pts[1].x;
      const dy = pts[0].y - pts[1].y;
      const dist = Math.hypot(dx, dy);
      const ratio = dist / (gestureRef.current.startDist || 1);
      setZoom(clampZoom(gestureRef.current.startZoom * ratio));
    } else if (pts.length === 1 && gestureRef.current.panStart) {
      const dx = pts[0].x - gestureRef.current.panStart.x;
      const dy = pts[0].y - gestureRef.current.panStart.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) {
        setIsInteracting(true);
        setPan({
          x: gestureRef.current.panOrigin.x + dx,
          y: gestureRef.current.panOrigin.y + dy,
        });
      }
    }
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size === 0) {
      gestureRef.current.panStart = null;
      setIsInteracting(false);
    } else if (pointersRef.current.size === 1) {
      const remaining = Array.from(pointersRef.current.values())[0];
      gestureRef.current.panStart = { x: remaining.x, y: remaining.y };
      gestureRef.current.panOrigin = { ...pan };
    }
  }, [pan]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Gesture surface (zoom + pan) — debajo de la top bar y controles */}
      <div
        className="absolute inset-0 touch-none select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
      <div
        className={`absolute inset-0 origin-center ${isInteracting ? "" : "transition-transform duration-300 ease-out"}`}
        style={{ transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})` }}
      >
      {/* Map background */}
      <div
        className="absolute inset-0 transition-colors duration-700"
        style={{
          background: isNight
            ? "radial-gradient(ellipse at 30% 30%, oklch(0.20 0.04 260) 0%, oklch(0.10 0.02 260) 70%)"
            : "radial-gradient(ellipse at 30% 30%, oklch(0.32 0.04 220) 0%, oklch(0.18 0.02 260) 70%)",
        }}
      >
        {/* Streets pattern */}
        <svg className="absolute inset-0 w-full h-full opacity-30" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke={isNight ? "oklch(0.30 0.02 260)" : "oklch(0.35 0.02 220)"} strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          {/* Major roads */}
          <path d="M 0 320 Q 200 280 400 360" stroke={isNight ? "oklch(0.40 0.02 260)" : "oklch(0.50 0.03 220)"} strokeWidth="6" fill="none" opacity="0.5" />
          <path d="M 80 0 L 120 800" stroke={isNight ? "oklch(0.40 0.02 260)" : "oklch(0.50 0.03 220)"} strokeWidth="5" fill="none" opacity="0.5" />
          <path d="M 280 0 Q 250 400 320 800" stroke={isNight ? "oklch(0.40 0.02 260)" : "oklch(0.50 0.03 220)"} strokeWidth="5" fill="none" opacity="0.5" />
          <path d="M 0 560 L 400 540" stroke={isNight ? "oklch(0.40 0.02 260)" : "oklch(0.50 0.03 220)"} strokeWidth="4" fill="none" opacity="0.5" />
        </svg>

        {/* Safety zones */}
        {safetyZones.map((z) => {
          // At night, semi becomes unsafe (subtle simulation)
          const lvl = isNight && z.level === "semi" ? "insegura" : z.level;
          return (
            <div
              key={z.id}
              className="absolute rounded-full pointer-events-none transition-all duration-700"
              style={{
                left: `${z.x}%`,
                top: `${z.y}%`,
                width: `${z.r * 2}%`,
                height: `${z.r * 2}%`,
                transform: "translate(-50%, -50%)",
                background: `radial-gradient(circle, ${safetyColor[lvl]} 0%, transparent 70%)`,
                opacity: lvl === "segura" ? 0.25 : lvl === "semi" ? 0.28 : 0.35,
              }}
            />
          );
        })}

        {/* Place pins */}
        {visiblePlaces.map((p) => {
          const isVisited = visited.has(p.id);
          return (
            <button
              key={p.id}
              onClick={() => setSelected(p.id)}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10 active:scale-95 transition-transform"
              style={{ left: `${p.position.x}%`, top: `${p.position.y}%` }}
            >
              <div className={`relative ${p.isRecommended ? "pulse-ring rounded-full" : ""}`}>
                <div className={`w-9 h-9 rounded-full overflow-hidden ring-2 shadow-lg ${
                  selected === p.id
                    ? "ring-primary scale-125"
                    : p.isRecommended
                      ? "ring-accent"
                      : "ring-white/80"
                } transition-all`}>
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                </div>
                {isVisited && (
                  <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[oklch(0.72_0.16_155)] flex items-center justify-center ring-2 ring-background">
                    <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                  </div>
                )}
                {p.exclusive && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent flex items-center justify-center ring-2 ring-background">
                    <Crown className="w-2.5 h-2.5 text-accent-foreground" />
                  </div>
                )}
                {p.isRecommended && !p.exclusive && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent flex items-center justify-center ring-2 ring-background">
                    <Sparkles className="w-2.5 h-2.5 text-accent-foreground" />
                  </div>
                )}
              </div>
            </button>
          );
        })}

        {/* User pin */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
          style={{ left: "45%", top: "50%" }}
        >
          <div className="relative pulse-ring rounded-full">
            <div className="relative">
              <UserAvatar size={48} />
              <div className="absolute inset-0 rounded-full ring-[3px] ring-primary" />
            </div>
          </div>
        </div>
      </div>
      {/* end zoomable map layer */}
      </div>
      </div>
      {/* end gesture surface */}

      {/* Zoom controls */}
      <div className="absolute right-4 bottom-44 z-30 flex flex-col gap-2">
        <button
          onClick={zoomIn}
          disabled={zoom >= MAX_ZOOM}
          className="w-11 h-11 rounded-full glass flex items-center justify-center active:scale-90 transition-transform disabled:opacity-40"
          aria-label="Acercar"
        >
          <Plus className="w-5 h-5" />
        </button>
        <button
          onClick={zoomOut}
          disabled={zoom <= MIN_ZOOM}
          className="w-11 h-11 rounded-full glass flex items-center justify-center active:scale-90 transition-transform disabled:opacity-40"
          aria-label="Alejar"
        >
          <Minus className="w-5 h-5" />
        </button>
        <button
          onClick={resetZoom}
          className="w-11 h-11 rounded-full glass flex items-center justify-center active:scale-90 transition-transform"
          aria-label="Centrar"
        >
          <Locate className="w-4 h-4 text-primary" />
        </button>
        <div className="text-[10px] text-center text-muted-foreground font-medium tabular-nums">
          {Math.round(zoom * 100)}%
        </div>
      </div>

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-30 px-5 pt-12 pb-4">
        <div className="flex items-center gap-3">
          <Link to="/profile">
            <UserAvatar size={42} ring />
          </Link>
          <div className="flex-1 glass rounded-full px-4 py-2.5 flex items-center gap-2">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              placeholder="Busca un lugar en Juárez…"
              className="flex-1 bg-transparent text-sm focus:outline-none"
            />
            <Link to="/explore" className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
              <SlidersHorizontal className="w-3.5 h-3.5 text-primary-foreground" />
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-between mt-3">
          <div className="glass rounded-full px-3 py-1.5 flex items-center gap-1.5">
            <MapPin className="w-3 h-3 text-primary" />
            <span className="text-[11px] font-medium">Ciudad Juárez</span>
            <span className="text-[10px] text-muted-foreground">· {planLabel[plan]}</span>
          </div>
          <button
            onClick={() => setNight(!isNight)}
            className="glass rounded-full px-3 py-1.5 flex items-center gap-1.5 active:scale-95 transition-transform"
          >
            {isNight ? <Moon className="w-3.5 h-3.5 text-accent" /> : <Sun className="w-3.5 h-3.5 text-accent" />}
            <span className="text-[11px] font-medium">{isNight ? "Noche" : "Día"}</span>
          </button>
        </div>

        {/* Legend */}
        <div className="mt-3 flex items-center gap-3 text-[10px] text-muted-foreground">
          <Legend color="var(--safe)" label="Segura" />
          <Legend color="var(--medium)" label="Semi" />
          <Legend color="var(--unsafe)" label="Insegura" />
        </div>
      </div>

      {/* Selected place card */}
      {selectedPlace && (
        <div className="absolute bottom-28 left-4 right-4 z-30 animate-float-up">
          <button
            onClick={() => navigate({ to: "/place/$id", params: { id: selectedPlace.id } })}
            className="w-full glass rounded-3xl overflow-hidden text-left active:scale-[0.99] transition-transform"
          >
            <div className="flex gap-3 p-3">
              <div className="relative w-24 h-24 rounded-2xl overflow-hidden shrink-0">
                <img src={selectedPlace.image} alt={selectedPlace.name} className="w-full h-full object-cover" />
                {visited.has(selectedPlace.id) && (
                  <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[oklch(0.72_0.16_155)] flex items-center justify-center ring-2 ring-white/40">
                    <Check className="w-3 h-3 text-white" strokeWidth={3} />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0 py-1">
                <p className="text-[10px] uppercase tracking-wider text-primary font-semibold">
                  {selectedPlace.categoryLabel}
                </p>
                <h3 className="text-base font-bold truncate">{selectedPlace.name}</h3>
                <p className="text-xs text-muted-foreground truncate">📍 {selectedPlace.area}</p>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/15 text-primary font-semibold">
                    {selectedPlace.insight.precioLocal}
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1 truncate">
                  Visitante: {selectedPlace.insight.precioVisitante}
                </p>
              </div>
            </div>
          </button>
        </div>
      )}

      <BottomNav />
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1">
      <span className="w-2 h-2 rounded-full" style={{ background: color }} />
      <span>{label}</span>
    </div>
  );
}
