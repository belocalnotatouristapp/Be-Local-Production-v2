import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Search, SlidersHorizontal, Sun, Moon, Check, Crown, MapPin, Locate, Sparkles, Star, ShieldCheck, X, Camera, Loader2 } from "lucide-react";
import { distanceKm, chihuahuaBounds } from "@/lib/data";
import { useApp } from "@/lib/store";
import { UserAvatar } from "@/components/UserAvatar";
import { BottomNav } from "@/components/BottomNav";
import { CityParticles } from "@/components/CityParticles";
import { CityAtmosphere } from "@/components/CityAtmosphere";
import { CITIES, nearestCity, type CityId, type CityPalette } from "@/lib/cityThemes";
import { logMapEvent } from "@/lib/mapTelemetry";
import { INTENTS, INTENT_BY_ID, matchPlacesForIntent, type IntentId } from "@/lib/intents";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  CREATE_CATEGORIES,
  BUDGET_OPTIONS,
  SAFETY_TAGS,
  useCreatePlace,
  useUserPlaces,
  categoryGlow,
  type CreateCategoryId,
  type BudgetId,
  type SafetyTag,
} from "@/lib/places";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

/** Perímetro del radar local (km) alrededor del centro de la ciudad activa */
const RADAR_RADIUS_KM = 60;

type QuickFilter = "recomendado" | "visitado" | "exclusivo";

export const Route = createFileRoute("/map")({
  component: MapScreen,
});

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN as string | undefined;

function MapScreen() {
  const navigate = useNavigate();
  const { isNight, setNight, visited, plan, unlockCity } = useApp();
  const [selected, setSelected] = useState<string | null>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [slowLoad, setSlowLoad] = useState(false);
  const [themeFading, setThemeFading] = useState(false);
  const [cityId, setCityId] = useState<CityId>("juarez");
  const [warpKey, setWarpKey] = useState(0);
  const [intent, setIntent] = useState<IntentId | null>(null);
  const [onlySafe, setOnlySafe] = useState(false);
  const [quickFilter, setQuickFilter] = useState<QuickFilter | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [pendingCoords, setPendingCoords] = useState<{ lat: number; lng: number } | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const userMarkerRef = useRef<mapboxgl.Marker | null>(null);

  const city = CITIES[cityId];
  const palette: CityPalette = isNight ? city.palette.night : city.palette.day;
  // Auth + lugares creados por la comunidad (Supabase)
  const { user } = useAuth();
  const userPlacesQuery = useUserPlaces(cityId);
  const allPlaces = userPlacesQuery.data ?? [];

  const selectedPlace = allPlaces.find((p) => p.id === selected);

  // Solo lugares dentro del perímetro del radar de la ciudad activa
  const basePlaces = allPlaces
    .filter((p) => !!p.coords)
    .filter((p) => distanceKm(p.coords!, city.center) <= RADAR_RADIUS_KM)
    .map((p) => ({
      ...p,
      isRecommended: !!p.recommended,
      distanceKm: p.coords && userCoords ? distanceKm(userCoords, p.coords) : null,
    }));

  // Filtros rápidos (Recomendado / Visitado / Exclusivo)
  const quickFiltered = basePlaces.filter((p) => {
    if (quickFilter === "recomendado") return p.isRecommended;
    if (quickFilter === "visitado") return visited.has(p.id);
    if (quickFilter === "exclusivo") return !!p.exclusive;
    return true;
  });

  // Radar de Intención (dentro del dropdown) + toggle "solo seguros"
  const intentDef = intent ? INTENT_BY_ID[intent] : null;
  const rankedMatches = intentDef
    ? matchPlacesForIntent(intentDef, quickFiltered, { onlySafe })
    : null;
  const visiblePlaces = rankedMatches
    ? rankedMatches
    : onlySafe
      ? quickFiltered.filter((p) => p.safety === "segura")
      : quickFiltered;
  const topMatch = rankedMatches && rankedMatches[0];

  // Geolocation watcher
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      logMapEvent("geo:unavailable");
      return;
    }
    logMapEvent("geo:watch_start");
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        logMapEvent("geo:position", { acc: Math.round(pos.coords.accuracy) });
      },
      (err) => logMapEvent("geo:error", { code: err.code, message: err.message }),
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 10_000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, []);

  // Initialize Mapbox map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current || !MAPBOX_TOKEN) {
      if (!MAPBOX_TOKEN) logMapEvent("map:no_token");
      return;
    }
    mapboxgl.accessToken = MAPBOX_TOKEN;
    const initStart = performance.now();
    logMapEvent("map:init", {
      isNight,
      plan,
      online: typeof navigator !== "undefined" ? navigator.onLine : null,
      ua: typeof navigator !== "undefined" ? navigator.userAgent : null,
    });

    let map: mapboxgl.Map;
    try {
      map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: isNight
          ? "mapbox://styles/mapbox/dark-v11"
          : "mapbox://styles/mapbox/light-v11",
        center: [city.center.lng, city.center.lat],
        zoom: 5.2,
        minZoom: 4.5,
        maxZoom: 16,
        // Sin maxBounds: el GPS real del usuario puede estar fuera de Chihuahua.
        attributionControl: false,
        logoPosition: "bottom-left",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "No se pudo iniciar el mapa";
      logMapEvent("map:init_error", { message, elapsed: performance.now() - initStart });
      setMapError(message);
      return;
    }

    // Slow-load watchdog: surface a hint if map doesn't load in 8s
    const slowTimer = setTimeout(() => {
      if (!mapRef.current || !mapReady) {
        logMapEvent("map:slow", { elapsed: performance.now() - initStart });
        setSlowLoad(true);
      }
    }, 8000);
    // Hard timeout: 20s without load = error
    const errorTimer = setTimeout(() => {
      if (!mapReady) {
        logMapEvent("map:timeout", {
          elapsed: performance.now() - initStart,
          online: navigator.onLine,
        });
        setMapError("El mapa tardó demasiado en responder. Revisa tu conexión.");
      }
    }, 20000);

    map.on("styledata", () => logMapEvent("map:styledata", { elapsed: performance.now() - initStart }));
    map.on("sourcedataloading", () => {
      // Only log first source loading to avoid spam
    });

    map.on("load", () => {
      clearTimeout(slowTimer);
      clearTimeout(errorTimer);
      setSlowLoad(false);
      const loadMs = performance.now() - initStart;
      logMapEvent("map:load", { loadMs: Math.round(loadMs) });

      // GPS-first centering: si ya tenemos GPS lo usamos sin vuelo cinemático.
      // Si no, esperamos en el centro neutro (no forzamos flyTo a otra ciudad).
      try {
        applyBeLocalTheme(map, palette);
      } catch (err) {
        logMapEvent("map:tint_error", {
          message: err instanceof Error ? err.message : String(err),
        });
      }

      setMapReady(true);
    });

    map.on("error", (e) => {
      const errObj = e?.error as (Error & { status?: number; url?: string }) | undefined;
      const msg = errObj?.message || "Error al cargar el mapa";
      logMapEvent("map:error", {
        message: msg,
        status: errObj?.status,
        url: errObj?.url,
        afterReady: mapReady,
        elapsed: performance.now() - initStart,
      });
      // Ignore transient tile errors after ready
      if (!mapReady) setMapError(msg);
    });

    mapRef.current = map;

    // Ensure map fills container even after late layout / dvh changes.
    // Guard every resize: after `map.remove()` the internal canvas is gone,
    // and any late resize call throws "Cannot set properties of undefined".
    let disposed = false;
    const safeResize = () => {
      if (disposed) return;
      const m = mapRef.current;
      if (!m) return;
      try {
        const canvas = (m as unknown as { getCanvas?: () => HTMLCanvasElement }).getCanvas?.();
        if (!canvas) return;
        m.resize();
      } catch {
        // ignore transient resize errors during teardown
      }
    };
    const ro = new ResizeObserver(safeResize);
    ro.observe(mapContainerRef.current);
    window.addEventListener("resize", safeResize);
    window.addEventListener("orientationchange", safeResize);
    // Multiple resize attempts to catch mobile browser chrome settling
    const resizeTimers = [50, 200, 500, 1000].map((t) => setTimeout(safeResize, t));

    return () => {
      disposed = true;
      clearTimeout(slowTimer);
      clearTimeout(errorTimer);
      resizeTimers.forEach((t) => clearTimeout(t));
      ro.disconnect();
      window.removeEventListener("resize", safeResize);
      window.removeEventListener("orientationchange", safeResize);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      userMarkerRef.current?.remove();
      userMarkerRef.current = null;
      try {
        map.remove();
      } catch {
        // ignore
      }
      mapRef.current = null;
      logMapEvent("map:dispose");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Toggle day/night style + apply Be Local theming when style reloads
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    setThemeFading(true);
    const newStyle = isNight
      ? "mapbox://styles/mapbox/dark-v11"
      : "mapbox://styles/mapbox/light-v11";
    map.setStyle(newStyle);
    let fadeTimer: ReturnType<typeof setTimeout> | null = null;
    const onStyle = () => {
      try {
        applyBeLocalTheme(map, palette);
      } catch {
        // ignore
      }
      fadeTimer = setTimeout(() => setThemeFading(false), 350);
    };
    map.once("style.load", onStyle);
    return () => {
      map.off("style.load", onStyle);
      if (fadeTimer) clearTimeout(fadeTimer);
    };
  }, [isNight, mapReady, palette]);

  // Cambio de tema al cambiar de ciudad — SIN vuelo cinemático automático.
  // El vuelo solo ocurre por interacción explícita (intent o locateMe).
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    setWarpKey((k) => k + 1);
    unlockCity(cityId);
    logMapEvent("user:city_change", { cityId });
    try {
      applyBeLocalTheme(map, palette);
    } catch {
      // ignore
    }
  }, [cityId, mapReady, palette, unlockCity]);

  // Vuelo a la mejor coincidencia cuando se activa una intención
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !intent || !topMatch?.coords) return;
    map.flyTo({
      center: [topMatch.coords.lng, topMatch.coords.lat],
      zoom: Math.max(map.getZoom(), 11.5),
      speed: 1.0,
      curve: 1.5,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intent, mapReady]);

  // GPS real al arrancar: centra (sin vuelo cinemático) en la ubicación del usuario.
  // Solo una vez, cuando el GPS llega por primera vez después de cargar el mapa.
  const gpsCenteredRef = useRef(false);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !userCoords || gpsCenteredRef.current) return;
    gpsCenteredRef.current = true;
    logMapEvent("user:gps_initial_center", { lat: userCoords.lat, lng: userCoords.lng });
    map.jumpTo({ center: [userCoords.lng, userCoords.lat], zoom: 13 });
    // Tematizar según la ciudad más cercana (sin moverse después).
    const detected = nearestCity(userCoords);
    if (detected !== cityId) setCityId(detected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userCoords, mapReady]);

  // Detección continua de ciudad mientras el usuario se mueve.
  // Cambia la identidad sin tocar la cámara, con histéresis para evitar
  // parpadeo en fronteras entre ciudades cercanas.
  useEffect(() => {
    if (!mapReady || !userCoords) return;
    const detected = nearestCity(userCoords);
    if (detected === cityId) return;
    const dCurrent = distanceKm(userCoords, CITIES[cityId].center);
    const dDetected = distanceKm(userCoords, CITIES[detected].center);
    // Solo cambia si la nueva ciudad está claramente más cerca (>8 km de margen).
    if (dCurrent - dDetected < 8) return;
    logMapEvent("user:city_auto_switch", { from: cityId, to: detected, dCurrent, dDetected });
    setCityId(detected);
  }, [userCoords, mapReady, cityId]);


  // Tap simple = activa la identidad de la ciudad del área tocada (sin mover la cámara).
  // Doble tap = abre el sheet para crear un lugar en esas coordenadas.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    let clickTimer: ReturnType<typeof setTimeout> | null = null;
    const onSingle = (e: mapboxgl.MapMouseEvent) => {
      const c = { lat: e.lngLat.lat, lng: e.lngLat.lng };
      if (clickTimer) clearTimeout(clickTimer);
      clickTimer = setTimeout(() => {
        const detected = nearestCity(c);
        if (detected !== cityId) {
          const next = CITIES[detected];
          logMapEvent("user:city_tap_switch", { from: cityId, to: detected });
          setCityId(detected);
          toast(`${next.emoji}  ${next.name}`, {
            description: next.tagline,
            duration: 1800,
            className: "glass-strong animate-city-glow",
            style: {
              ["--belocal-glow" as never]: next.palette.night.glow,
              border: "1px solid rgba(255,255,255,0.08)",
            },
          });
        }
      }, 260);
    };
    const onDouble = (e: mapboxgl.MapMouseEvent) => {
      if (clickTimer) {
        clearTimeout(clickTimer);
        clickTimer = null;
      }
      e.preventDefault?.();
      if (!user) {
        toast.error("Inicia sesión para agregar un lugar");
        return;
      }
      const c = { lat: e.lngLat.lat, lng: e.lngLat.lng };
      setPendingCoords(c);
      setAddOpen(true);
    };
    map.on("click", onSingle);
    map.on("dblclick", onDouble);
    map.doubleClickZoom.disable();
    return () => {
      map.off("click", onSingle);
      map.off("dblclick", onDouble);
      if (clickTimer) clearTimeout(clickTimer);
    };
  }, [mapReady, user, cityId]);

  // Marker temporal de coords pendientes
  const pendingMarkerRef = useRef<mapboxgl.Marker | null>(null);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    pendingMarkerRef.current?.remove();
    pendingMarkerRef.current = null;
    if (!pendingCoords) return;
    const el = document.createElement("div");
    el.style.cssText = `
      width:18px;height:18px;border-radius:9999px;
      background:var(--primary);
      box-shadow:0 0 0 4px rgba(255,122,69,0.30), 0 0 0 2px var(--background);
      animation:pulse-ring 1.6s infinite;
    `;
    pendingMarkerRef.current = new mapboxgl.Marker({ element: el })
      .setLngLat([pendingCoords.lng, pendingCoords.lat])
      .addTo(map);
    return () => {
      pendingMarkerRef.current?.remove();
      pendingMarkerRef.current = null;
    };
  }, [pendingCoords, mapReady]);

  // Render place markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    visiblePlaces.forEach((p) => {
      if (!p.coords) return;
      const el = document.createElement("button");
      el.type = "button";
      el.className = "belocal-marker";
      el.style.cssText = `
        width: 40px; height: 40px; border-radius: 9999px;
        padding: 0; border: none; cursor: pointer;
        background: transparent; position: relative;
        transition: transform .15s ease;
      `;
      const isVisited = visited.has(p.id);
      const isSel = selected === p.id;
      const ringColor = isSel ? "var(--primary)" : categoryGlow(p.category);
      el.innerHTML = `
        <div style="position:relative;width:100%;height:100%;">
          ${p.isRecommended ? `<span style="position:absolute;inset:-4px;border-radius:9999px;background:var(--primary);opacity:.35;animation:pulse-ring 2s infinite;"></span>` : ""}
          <div style="
            position:relative;width:100%;height:100%;
            border-radius:9999px;overflow:hidden;
            box-shadow: 0 6px 18px -4px rgba(0,0,0,.55), 0 0 0 2px ${ringColor};
            ${isSel ? "transform: scale(1.18);" : ""}
            transition: transform .2s ease;
          ">
            <img src="${p.image}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;" />
          </div>
          ${
            isVisited
              ? `<div style="position:absolute;bottom:-2px;right:-2px;width:16px;height:16px;border-radius:9999px;background:oklch(0.72 0.16 155);display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px var(--background);">
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                </div>`
              : ""
          }
          ${
            p.exclusive
              ? `<div style="position:absolute;top:-3px;right:-3px;width:16px;height:16px;border-radius:9999px;background:var(--accent);display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px var(--background);">
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" style="color:var(--accent-foreground);"><path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z"/></svg>
                </div>`
              : p.isRecommended
                ? `<div style="position:absolute;top:-3px;right:-3px;width:16px;height:16px;border-radius:9999px;background:var(--accent);display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px var(--background);">
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" style="color:var(--accent-foreground);"><path d="M12 2l1.5 4.5L18 8l-4.5 1.5L12 14l-1.5-4.5L6 8l4.5-1.5L12 2z"/></svg>
                  </div>`
                : ""
          }
        </div>
      `;
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        logMapEvent("user:marker_click", { id: p.id, name: p.name });
        setSelected(p.id);
        map.flyTo({ center: [p.coords!.lng, p.coords!.lat], zoom: Math.max(map.getZoom(), 9), speed: 1.2 });
      });

      const marker = new mapboxgl.Marker({ element: el, anchor: "center" })
        .setLngLat([p.coords.lng, p.coords.lat])
        .addTo(map);
      markersRef.current.push(marker);
    });
  }, [mapReady, visiblePlaces.length, selected, visited, plan]);

  // User marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !userCoords) return;
    if (userMarkerRef.current) {
      userMarkerRef.current.setLngLat([userCoords.lng, userCoords.lat]);
      return;
    }
    const el = document.createElement("div");
    el.style.cssText = `
      width: 22px; height: 22px; border-radius: 9999px;
      background: var(--primary);
      box-shadow: 0 0 0 4px rgba(255,122,69,0.25), 0 0 0 2px var(--background);
      position: relative;
    `;
    el.innerHTML = `<span style="position:absolute;inset:0;border-radius:9999px;background:var(--primary);opacity:.5;animation:pulse-ring 2s infinite;"></span>`;
    userMarkerRef.current = new mapboxgl.Marker({ element: el })
      .setLngLat([userCoords.lng, userCoords.lat])
      .addTo(map);
  }, [userCoords, mapReady]);

  const locateMe = () => {
    logMapEvent("user:locate_me", { hasCoords: !!userCoords });
    if (userCoords) {
      mapRef.current?.flyTo({ center: [userCoords.lng, userCoords.lat], zoom: 12, speed: 1.4 });
    } else {
      mapRef.current?.flyTo({
        center: [city.center.lng, city.center.lat],
        zoom: city.zoom,
        speed: 1.0,
        curve: 1.6,
      });
    }
  };

  return (
    <div className="fixed inset-0 w-screen h-[100dvh] overflow-hidden bg-background">
      {/* Mapbox container — full-screen interactive background */}
      <div
        ref={mapContainerRef}
        className="absolute inset-0 z-0"
        style={{ width: "100%", height: "100%" }}
      />

      {/* City atmospheric overlay (skyline / haze / ambient glow) */}
      {mapReady && <CityAtmosphere city={city} isNight={isNight} />}

      {/* City ambient particles + glow */}
      {mapReady && <CityParticles city={city} isNight={isNight} />}


      {/* Cinematic city-warp flash (re-mounted on key change) */}
      {mapReady && (
        <div
          key={warpKey}
          className="pointer-events-none absolute inset-0 z-[4] animate-warp"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${palette.glow} 0%, transparent 60%)`,
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* Smooth day↔night transition overlay */}
      <div
        className={`pointer-events-none absolute inset-0 z-[2] transition-opacity duration-700 ${
          themeFading ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background: `radial-gradient(ellipse at center, ${palette.glow}, ${palette.background})`,
        }}
      />

      {!MAPBOX_TOKEN && (
        <div className="absolute inset-0 flex items-center justify-center p-6 z-40 bg-background/90">
          <div className="glass rounded-2xl p-5 text-sm text-center max-w-xs">
            <p className="font-semibold mb-1">Mapa real no configurado</p>
            <p className="text-muted-foreground text-xs">
              Falta la variable <code>VITE_MAPBOX_PUBLIC_TOKEN</code>. Agrégala para activar el mapa de Chihuahua.
            </p>
          </div>
        </div>
      )}

      {/* Loading skeleton — shown until map.load fires */}
      {MAPBOX_TOKEN && !mapReady && !mapError && (
        <div className="absolute inset-0 z-20 pointer-events-none animate-fade-in">
          <div
            className="absolute inset-0"
            style={{ background: "var(--gradient-map)" }}
          />
          {/* Animated shimmer grid to suggest a map */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "linear-gradient(oklch(1 0 0 / 0.06) 1px, transparent 1px), linear-gradient(90deg, oklch(1 0 0 / 0.06) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(110deg, transparent 30%, oklch(1 0 0 / 0.06) 50%, transparent 70%)",
              backgroundSize: "200% 100%",
              animation: "shimmer 2s linear infinite",
            }}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-full glass-strong flex items-center justify-center shadow-floating">
              <MapPin className="w-5 h-5 text-primary animate-pulse" />
            </div>
            <p className="text-xs font-medium text-muted-foreground">
              {slowLoad ? "Tardando más de lo normal…" : "Cargando mapa de Chihuahua…"}
            </p>
            {slowLoad && (
              <p className="text-[10px] text-muted-foreground/70 max-w-[220px] text-center">
                Verifica tu conexión a internet. Seguimos intentando.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Error state */}
      {mapError && (
        <div className="absolute inset-0 z-40 flex items-center justify-center p-6 bg-background/85 animate-fade-in pointer-events-auto">
          <div className="glass-strong rounded-3xl p-6 text-center max-w-xs shadow-floating">
            <div className="w-12 h-12 rounded-full bg-destructive/15 mx-auto mb-3 flex items-center justify-center">
              <MapPin className="w-6 h-6 text-destructive" />
            </div>
            <p className="font-semibold mb-1">No se pudo cargar el mapa</p>
            <p className="text-muted-foreground text-xs mb-4">{mapError}</p>
            <button
              onClick={() => {
                logMapEvent("user:retry", { previousError: mapError });
                setMapError(null);
                setMapReady(false);
                setSlowLoad(false);
                if (mapRef.current) {
                  mapRef.current.remove();
                  mapRef.current = null;
                }
                // Force re-init by toggling a key would be cleaner; trigger reload
                window.location.reload();
              }}
              className="btn-premium rounded-full px-5 py-2 text-xs font-semibold"
            >
              Reintentar
            </button>
          </div>
        </div>
      )}

      {/* Subtle vignette to blend Mapbox with Be Local UI */}
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 55%, rgba(15, 17, 28, 0.55) 100%)",
        }}
      />

      {/* Solo botón Mi ubicación (zoom/identidades eliminados para reducir clutter) */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-2">
        <button
          onClick={locateMe}
          className="w-11 h-11 rounded-full glass-strong flex items-center justify-center active:scale-90 transition-transform shadow-floating"
          aria-label="Mi ubicación"
        >
          <Locate className="w-4 h-4 text-primary" />
        </button>
      </div>

      {/* Barra superior — búsqueda + filtros + accesos rápidos */}
      <div className="absolute top-0 left-0 right-0 z-30 px-4 pt-[max(env(safe-area-inset-top),2.5rem)] pb-3 pointer-events-none">
        <div className="mx-auto w-full max-w-[460px] space-y-2.5">
          <div className="flex items-center gap-2.5 pointer-events-auto">
            <Link to="/profile">
              <UserAvatar size={40} ring />
            </Link>
            <div className="flex-1 glass-strong rounded-full px-4 py-2.5 flex items-center gap-2 shadow-floating">
              <Search className="w-4 h-4 text-muted-foreground" />
              <input
                placeholder={`Busca en ${city.name}…`}
                className="flex-1 bg-transparent text-sm focus:outline-none min-w-0"
              />
              <Popover open={filterOpen} onOpenChange={setFilterOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-label="Filtros"
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      intent || onlySafe
                        ? "bg-accent text-accent-foreground"
                        : "bg-primary text-primary-foreground"
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  align="end"
                  sideOffset={10}
                  className="w-[280px] glass-strong border-white/10 p-3 rounded-2xl"
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
                      ¿Qué buscas?
                    </p>
                    {(intent || onlySafe) && (
                      <button
                        type="button"
                        onClick={() => {
                          setIntent(null);
                          setOnlySafe(false);
                        }}
                        className="text-[10.5px] text-primary font-semibold flex items-center gap-0.5"
                      >
                        <X className="w-3 h-3" /> Limpiar
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setOnlySafe(!onlySafe)}
                    aria-pressed={onlySafe}
                    className={`w-full flex items-center justify-between rounded-xl px-3 py-2 mb-2 text-[12px] font-semibold transition-colors ${
                      onlySafe
                        ? "bg-[oklch(0.72_0.16_155)]/20 text-[oklch(0.82_0.16_155)]"
                        : "bg-white/5 text-foreground/85 hover:bg-white/10"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Solo lugares seguros
                    </span>
                    <span
                      className={`w-8 h-4 rounded-full relative transition-colors ${
                        onlySafe ? "bg-[oklch(0.72_0.16_155)]" : "bg-white/15"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${
                          onlySafe ? "left-4" : "left-0.5"
                        }`}
                      />
                    </span>
                  </button>

                  <div className="grid grid-cols-2 gap-1.5 max-h-[260px] overflow-y-auto no-scrollbar">
                    {INTENTS.map((it) => {
                      const Icon = it.icon;
                      const isActive = intent === it.id;
                      return (
                        <button
                          key={it.id}
                          type="button"
                          onClick={() => {
                            const next: IntentId | null = isActive ? null : it.id;
                            logMapEvent("user:intent", { id: next });
                            setIntent(next);
                            if (next) setFilterOpen(false);
                          }}
                          className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11.5px] font-semibold transition-colors text-left ${
                            isActive
                              ? "bg-primary text-primary-foreground"
                              : "bg-white/5 text-foreground/85 hover:bg-white/10"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{it.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <button
              onClick={() => setNight(!isNight)}
              className="w-10 h-10 rounded-full glass-strong flex items-center justify-center active:scale-95 transition-transform shadow-floating shrink-0"
              aria-label="Día / Noche"
            >
              {isNight ? <Moon className="w-4 h-4 text-accent" /> : <Sun className="w-4 h-4 text-accent" />}
            </button>
          </div>

          {/* Filtros rápidos — solo 3 categorías esenciales */}
          <div className="flex items-center gap-1.5 pointer-events-auto">
            {([
              { id: "recomendado" as QuickFilter, label: "Recomendado", icon: Star },
              { id: "visitado" as QuickFilter, label: "Visitado", icon: Check },
              { id: "exclusivo" as QuickFilter, label: "Exclusivo", icon: Crown },
            ]).map((f) => {
              const Icon = f.icon;
              const active = quickFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setQuickFilter(active ? null : f.id)}
                  aria-pressed={active}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all shadow-floating ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "glass-strong text-foreground/85"
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {f.label}
                </button>
              );
            })}
            {(intent || quickFilter || onlySafe) && (
              <span className="ml-auto text-[10px] text-muted-foreground">
                {visiblePlaces.length} {visiblePlaces.length === 1 ? "lugar" : "lugares"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Legend — bottom-left, compact, above bottom nav */}
      {!selectedPlace && !intent && (
        <div className="absolute left-4 bottom-28 z-20 pointer-events-auto">
          <div className="glass-strong rounded-full px-3 py-1.5 flex items-center gap-3 shadow-floating">
            <Legend color="var(--accent)" label="Recom." icon="sparkle" />
            <Legend color="oklch(0.72 0.16 155)" label="Visitado" icon="check" />
            <Legend color="var(--accent)" label="Exclusivo" icon="crown" />
          </div>
        </div>
      )}

      {/* Smart pick — sugerencia top cuando hay intención activa */}
      {intent && topMatch && !selectedPlace && (
        <div className="absolute left-4 right-4 bottom-28 z-20 pointer-events-auto animate-float-up">
          <button
            type="button"
            onClick={() => {
              setSelected(topMatch.id);
              if (mapRef.current && topMatch.coords) {
                mapRef.current.flyTo({
                  center: [topMatch.coords.lng, topMatch.coords.lat],
                  zoom: Math.max(mapRef.current.getZoom(), 12),
                  speed: 1.2,
                });
              }
            }}
            className="w-full glass-strong rounded-2xl px-3 py-2 flex items-center gap-3 shadow-floating text-left active:scale-[0.99] transition-transform"
          >
            <span
              className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center shrink-0"
              style={{ boxShadow: "0 0 16px var(--primary)" }}
            >
              <Sparkles className="w-4 h-4 text-primary" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-primary font-semibold">
                Mejor opción para ti
              </p>
              <p className="text-sm font-bold truncate">{topMatch.name}</p>
              <p className="text-[10.5px] text-muted-foreground truncate">
                {topMatch.area}
                {typeof topMatch.distanceKm === "number" &&
                  ` · ${topMatch.distanceKm.toFixed(1)} km`}
              </p>
            </div>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                topMatch.safety === "segura"
                  ? "bg-[oklch(0.72_0.16_155)]/20 text-[oklch(0.82_0.16_155)]"
                  : topMatch.safety === "semi"
                    ? "bg-[oklch(0.80_0.16_80)]/20 text-[oklch(0.85_0.16_80)]"
                    : "bg-destructive/20 text-destructive"
              }`}
            >
              {topMatch.safety === "segura"
                ? "Segura"
                : topMatch.safety === "semi"
                  ? "Precaución"
                  : "Riesgo"}
            </span>
          </button>
        </div>
      )}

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
                {selectedPlace.exclusive && (
                  <div className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-accent flex items-center justify-center ring-2 ring-white/40">
                    <Crown className="w-3 h-3 text-accent-foreground" />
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

      {/* Hint de creación por gestos (solo autenticados, sin clutter visual) */}
      {user && mapReady && !selectedPlace && !addOpen && !pendingCoords && (
        <div className="absolute left-4 right-4 bottom-44 z-20 pointer-events-none flex justify-center">
          <div className="glass rounded-full px-3 py-1 text-[10.5px] text-muted-foreground">
            Toca un punto · doble toque para agregar lugar
          </div>
        </div>
      )}

      <AddPlaceSheet
        open={addOpen}
        onOpenChange={(v) => {
          setAddOpen(v);
          if (!v) setPendingCoords(null);
        }}
        cityId={cityId}
        coords={pendingCoords}
      />


      <BottomNav />
    </div>
  );
}

function Legend({ color, label, icon }: { color: string; label: string; icon: "sparkle" | "check" | "crown" }) {
  return (
    <div className="flex items-center gap-1">
      <span
        className="w-3 h-3 rounded-full flex items-center justify-center"
        style={{ background: color }}
      >
        {icon === "sparkle" && <Sparkles className="w-2 h-2 text-accent-foreground" />}
        {icon === "check" && <Check className="w-2 h-2 text-white" strokeWidth={3} />}
        {icon === "crown" && <Crown className="w-2 h-2 text-accent-foreground" />}
      </span>
      <span>{label}</span>
    </div>
  );
}

// ───────────────────────────────────────────────────────────────────
// Be Local Mapbox theming — driven by city identity palette.
// Recolors stock light-v11 / dark-v11 layers in place; safe to re-run.
// ───────────────────────────────────────────────────────────────────
function applyBeLocalTheme(map: mapboxgl.Map, c: CityPalette) {
  const style = map.getStyle();
  if (!style?.layers) return;

  const setPaint = (id: string, prop: string, value: unknown) => {
    try {
      if (map.getLayer(id)) map.setPaintProperty(id, prop as never, value as never);
    } catch {
      // ignore unsupported layer/prop combinations
    }
  };

  setPaint("background", "background-color", c.background);

  for (const layer of style.layers) {
    const id = layer.id;
    const type = layer.type;
    const lid = id.toLowerCase();

    if (type === "fill") {
      if (lid.includes("water")) setPaint(id, "fill-color", c.water);
      else if (lid.includes("park") || lid.includes("grass") || lid.includes("vegetation"))
        setPaint(id, "fill-color", c.parks);
      else if (lid.includes("sand") || lid.includes("desert"))
        setPaint(id, "fill-color", c.landuseSand);
      else if (lid.includes("building")) {
        setPaint(id, "fill-color", c.buildings);
        setPaint(id, "fill-outline-color", c.buildingsOutline);
      } else if (lid.includes("land") || lid.includes("landuse"))
        setPaint(id, "fill-color", c.land);
    }

    if (type === "line" && lid.includes("road")) {
      if (lid.includes("trunk") || lid.includes("motorway") || lid.includes("primary"))
        setPaint(id, "line-color", c.roadsTrunk);
      else if (lid.includes("secondary") || lid.includes("tertiary"))
        setPaint(id, "line-color", c.roadsMajor);
      else setPaint(id, "line-color", c.roadsMinor);

      if (c.neonRoads) {
        setPaint(id, "line-blur", 0.8);
      }
    }

    if (type === "symbol") {
      setPaint(id, "text-color", c.labelsText);
      setPaint(id, "text-halo-color", c.labelsHalo);
      setPaint(id, "text-halo-width", c.neonRoads ? 1.8 : 1.4);
      if (c.neonRoads) setPaint(id, "text-halo-blur", 1.2);
    }
  }

  try {
    if (map.getLayer("belocal-tint")) map.removeLayer("belocal-tint");
    map.addLayer({
      id: "belocal-tint",
      type: "background",
      paint: {
        "background-color": c.tint,
        "background-opacity": c.tintOpacity,
      },
    });
  } catch {
    // ignore
  }
}

// ───────────────────────────────────────────────────────────────────
// Add Place Sheet — crea un lugar real (foto + ubicación + categoría)
// ───────────────────────────────────────────────────────────────────
function AddPlaceSheet({
  open,
  onOpenChange,
  cityId,
  coords,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  cityId: CityId;
  coords: { lat: number; lng: number } | null;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<CreateCategoryId>("comida");
  const [budget, setBudget] = useState<BudgetId>("bajo");
  const [safety, setSafety] = useState<SafetyTag[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const createPlace = useCreatePlace();

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!open) {
      setName("");
      setDescription("");
      setCategory("comida");
      setBudget("bajo");
      setSafety([]);
      setFile(null);
    }
  }, [open]);

  const toggleSafety = (id: SafetyTag) =>
    setSafety((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Ponle un nombre al lugar");
    if (!file) return toast.error("Agrega una foto del lugar");
    if (!coords) return toast.error("Selecciona la ubicación tocando el mapa");
    try {
      await createPlace.mutateAsync({
        name,
        description,
        category,
        budget,
        safety,
        city: cityId,
        lat: coords.lat,
        lng: coords.lng,
        file,
      });
      toast.success("Lugar agregado · +25 XP");
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo guardar");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl border-t border-white/10 glass-strong p-0 max-h-[92vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="p-5 pb-[max(env(safe-area-inset-bottom),1.5rem)]">
          <SheetHeader className="text-left mb-4">
            <SheetTitle className="text-lg">Agregar lugar</SheetTitle>
            <p className="text-xs text-muted-foreground">
              Comparte un lugar real con la comunidad. Recibirás +25 XP.
            </p>
          </SheetHeader>

          <label className="block mb-4">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Foto</span>
            <div className="mt-1.5 relative rounded-2xl overflow-hidden border border-white/10 aspect-[16/10] bg-card flex items-center justify-center cursor-pointer">
              {preview ? (
                <img src={preview} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-1 text-muted-foreground text-xs">
                  <Camera className="w-5 h-5" />
                  Toca para elegir foto
                </div>
              )}
              <input type="file" accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="absolute inset-0 opacity-0 cursor-pointer" />
            </div>
          </label>

          <label className="block mb-3">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Nombre</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Ej. Tacos Don Memo"
              className="mt-1.5 w-full bg-card border border-white/10 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary/60" />
          </label>

          <label className="block mb-3">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Descripción</span>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={280} rows={3} placeholder="¿Por qué vale la pena?"
              className="mt-1.5 w-full bg-card border border-white/10 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary/60 resize-none" />
            <span className="text-[10px] text-muted-foreground">{description.length}/280</span>
          </label>

          <div className="mb-4">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Categoría</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {CREATE_CATEGORIES.map((c) => (
                <button key={c.id} type="button" onClick={() => setCategory(c.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${category === c.id ? "bg-primary text-primary-foreground" : "bg-card border border-white/10 text-muted-foreground"}`}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Presupuesto</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {BUDGET_OPTIONS.map((b) => (
                <button key={b.id} type="button" onClick={() => setBudget(b.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${budget === b.id ? "bg-primary text-primary-foreground" : "bg-card border border-white/10 text-muted-foreground"}`}>
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Seguridad</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {SAFETY_TAGS.map((s) => {
                const active = safety.includes(s.id);
                return (
                  <button key={s.id} type="button" onClick={() => toggleSafety(s.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${active ? "bg-accent text-accent-foreground" : "bg-card border border-white/10 text-muted-foreground"}`}>
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-5 rounded-xl px-3.5 py-2.5 bg-card border border-white/10 flex items-center gap-2 text-xs">
            <Locate className="w-3.5 h-3.5 text-primary" />
            <span className="text-muted-foreground">Ubicación seleccionada:</span>
            <span className="font-semibold">
              {coords ? `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}` : "Toca el mapa primero"}
            </span>
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={() => onOpenChange(false)}
              className="flex-1 py-3 rounded-full bg-card border border-white/10 text-sm font-semibold">
              Cancelar
            </button>
            <button type="submit" disabled={createPlace.isPending}
              className="flex-1 btn-premium py-3 rounded-full text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
              {createPlace.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              {createPlace.isPending ? "Guardando…" : "Guardar lugar"}
            </button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
