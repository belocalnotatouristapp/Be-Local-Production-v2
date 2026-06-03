# Be Local — Estabilización MVP (entrega C)

Sin redesign. Conservo glassmorphism, identidad de ciudad, animaciones, paleta. Toda la copy en español MX.

## 1. Esquema Supabase (migración)

Agregar columnas a `public.places`:
- `budget text NOT NULL DEFAULT 'bajo'` (valores: `bajo` | `alto`)
- `safety text[] NOT NULL DEFAULT '{}'::text[]` (cualquiera de: `segura`, `variacion_precios`, `baja_afluencia`)
- CHECK constraints para validar valores.
- Normalizar `category` a las 7 oficiales: `desayuno`, `comida`, `cena`, `hospedaje`, `cultural`, `entretenimiento`, `transporte` (CHECK).

RLS ya existe y se mantiene. No se toca `profiles`/`reviews`.

## 2. Mapa — GPS real al arrancar (`src/routes/map.tsx`)

- Quitar `flyTo` automático al `map.load` hacia la ciudad seed.
- Centro inicial: el último GPS conocido si existe, sino esperar al primer `watchPosition`. Si el navegador niega permiso o tarda > 6s, fallback a `nearestCity` por IP/última ciudad guardada (sin flyTo cinemático, solo `setCenter`).
- Eliminar `autoDetectedRef` que cambia `cityId` automáticamente. La ciudad se infiere de GPS pero **no dispara flyTo cinemático en startup**; solo se usa para tematizar.
- Mantener `flyTo` cinemático SOLO en cambio manual de ciudad o intent.

## 3. Mapa — crear lugar por interacción

- Eliminar FAB `+` flotante (sheet `addOpen` se queda, se invoca de otra forma).
- `map.on('click')`: marca coordenadas temporales con un pin sutil (glow primario, pulse corto).
- `map.on('dblclick')` (y `touchend` con detección de double-tap < 300ms en móvil): abre `addOpen=true` con `pendingCoords = { lat, lng }`.
- El sheet usa `pendingCoords` (ya no centro del mapa ni GPS toggle). Indicador visible "📍 lat, lng" en el sheet.
- Limpiar pin temporal al cerrar sheet.

## 4. Sheet de creación — campos reales

Reemplazar campos actuales del sheet de creación con:
- Nombre (requerido, máx 80)
- Descripción (máx 280)
- Foto (file input, 5 MB, jpg/png/webp)
- Categoría (chips: las 7 oficiales)
- Presupuesto (chips: Bajo presupuesto / Alto presupuesto)
- Etiquetas de seguridad (multi-select: Zona segura / Variación de precios / Baja afluencia)
- Coords del tap (read-only)

Mismo flujo en `EditPlaceSheet.tsx`.

## 5. `src/lib/places.ts` — tipos y mutaciones

- `CREATE_CATEGORIES` → las 7 oficiales con label español.
- `CreatePlaceInput` / `UpdatePlaceInput`: agregar `budget: 'bajo'|'alto'` y `safety: string[]`.
- `rowToPlace`: mapear `category` 1-a-1 (ya no fake mapping), `budget` directo, derivar `safety` legacy (`segura` si incluye `segura`, sino `semi`).
- Hook `usePlaces(cityId, filters?)` con filtros server-side opcionales (`category in (...)`, `budget`, overlap de `safety`) usando PostgREST.

## 6. Marcadores con glow por categoría (`map.tsx`)

Nuevo mapa de color por categoría (solo `box-shadow` del marcador, no fondo de tarjetas):
- `comida` → naranja `oklch(0.72 0.18 50)`
- `desayuno` → amarillo cálido `oklch(0.85 0.15 85)`
- `cena` → rojo cálido `oklch(0.65 0.20 30)`
- `cultural` → púrpura `oklch(0.65 0.20 290)`
- `hospedaje` → azul `oklch(0.65 0.18 240)`
- `entretenimiento` → rosa neón `oklch(0.70 0.25 350)`
- `transporte` → cian `oklch(0.75 0.15 200)`

Reemplaza el ring blanco/acento. Mantiene tamaño, forma circular, badges visited/exclusive.

## 7. Explore — solo Supabase

`src/routes/explore.tsx`:
- Eliminar import de `places` seed; usar `useUserPlaces(cityId)`.
- Filtros: chips de las 7 categorías, 2 presupuestos, 3 etiquetas de seguridad. Filtrado client-side sobre los datos reales (lightweight, < 1000 lugares).
- Tarjeta mantiene diseño actual; `categoryLabel` viene del mapping nuevo.
- Estado vacío: "Aún no hay lugares en esta ciudad. Sé el primero en agregar uno."
- Panel de confianza local solo si hay datos `trustedFor`; si no, ocultar limpio.

## 8. Store (`src/lib/store.ts`)

- `Budget` → `'bajo' | 'alto'`.
- `Safety` → `'segura' | 'variacion_precios' | 'baja_afluencia'`.
- `Category` → las 7 oficiales.
- Limpiar valores residuales en filtros activos al cargar.

## 9. Perfil real

`src/routes/profile.tsx`:
- Cargar `profiles` (ya lo hace).
- Agregar queries: `count` de `places` y `reviews` donde `user_id = me`.
- `Stat` "Visitados" → "Lugares creados" con count real. "Reseñas" con count real. "Intereses" se queda.
- XP del perfil mostrado debajo del nombre (`{xp} XP`).
- Editar intereses: sheet sencillo con chips toggle (categorías oficiales) que persiste `profiles.interests` vía `update`.

## 10. Limpieza de mock en runtime

- `map.tsx`: dejar de mergear `seedPlaces`; solo `userPlacesQuery.data`.
- `place.$id.tsx`: si no es seed (ya hay fallback Supabase), todo viene de Supabase.
- `src/lib/data.ts` permanece para seeds visuales (UserAvatar fallback, hero, tipos compartidos) pero no se renderiza en mapa/explore.

## 11. Auth + navegación

Verificación rápida (sin redesign):
- `/_authenticated` ya gatea (revisar que existe en este proyecto; sino dejar guards locales existentes).
- Logout limpia `useApp` (set authed false) y navega `/login`.
- Sin loops: hard refresh en `/map` debe permitir invitado (mapa público con read-only).

## 12. Build / mobile

- `index.html` ya existe (Vite + TanStack Start lo gestiona). Verificar `viewport-fit=cover` (ya está en `__root.tsx`).
- No introducir Capacitor todavía; solo dejar el frontend compatible (sin APIs server-only en componentes).

## Archivos afectados

- **Migración SQL** (nueva)
- `src/lib/places.ts` — categorías, tipos, hook con filtros
- `src/lib/store.ts` — tipos Budget/Safety/Category nuevos
- `src/lib/data.ts` — alinear labels/tipos (no romper compatibilidad)
- `src/routes/map.tsx` — GPS startup, tap/dbltap, glow por categoría, sin seeds
- `src/routes/explore.tsx` — datos reales, filtros nuevos
- `src/routes/profile.tsx` — counts reales, editar intereses
- `src/components/EditPlaceSheet.tsx` — campos budget/safety
- (Sheet de creación dentro de `map.tsx` también)

## Lo que NO se toca

- Diseño visual, paleta, glassmorphism, animaciones, hero images.
- Sistema de identidad de ciudad (día/noche, particles, warp).
- Auth flows, `client.ts`, `types.ts`, `__root.tsx` shell.
- Intents, telemetría, `trust.ts`.

¿Apruebo y arranco?
