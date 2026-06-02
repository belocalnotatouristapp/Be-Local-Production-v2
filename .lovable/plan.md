# Crear lugares reales desde el mapa

Implementar el flujo "Agregar lugar" en `/map` conectado a Supabase Storage + tabla `places`, sin datos mock. Se mantiene el diseño actual (glassmorphism, acento naranja, animaciones sutiles).

## Alcance

1. **Botón flotante "Agregar lugar"** en `src/routes/map.tsx`
   - FAB circular con icono `+`, esquina inferior-derecha, sobre la nav inferior
   - Estilo glass + glow naranja, consistente con el resto
   - Solo visible si hay sesión autenticada

2. **Sheet de creación** (`Sheet` de shadcn, desde abajo)
   - Campos:
     - **Nombre** (input, requerido, máx 80)
     - **Descripción** (textarea, máx 280)
     - **Categoría** (select: Comida, Café, Cultura, Noche, Naturaleza, Otro)
     - **Foto** (input file → upload a bucket `places`)
     - **Ubicación**: se toma del centro actual del mapa (con opción "Usar mi ubicación GPS" si está disponible)
   - Validación con `zod`
   - Estado de carga y errores con `toast` (sonner)

3. **Lógica de guardado**
   - Subir imagen a bucket `places` con path `${user.id}/${crypto.randomUUID()}.${ext}`
   - Obtener `publicUrl`
   - `INSERT` en `places` con `user_id`, `name`, `description`, `category`, `photo_url`, `lat`, `lng`, `city`
   - Trigger existente otorga +25 XP automáticamente
   - Invalidar query `['places', city]` para refrescar mapa y `/explore`

4. **Lectura real de lugares** (eliminar mock)
   - Crear hook `usePlaces(city)` en `src/lib/places.ts` con TanStack Query
     - `SELECT * FROM places WHERE city = ? ORDER BY created_at DESC`
   - Actualizar `src/routes/map.tsx` y `src/routes/explore.tsx` para consumirlo
   - Mantener el filtrado por radio (60 km) y por categoría/intent ya existente
   - Si la query retorna vacío: estado vacío elegante ("Sé el primero en agregar un lugar local")

5. **Tipos**
   - Usar `Tables<'places'>` desde `src/integrations/supabase/types.ts`
   - Mapear al shape que consume la UI (mantener compatibilidad con marcadores y cards)

## Lo que NO se toca

- Diseño visual, paleta, glassmorphism, animaciones
- Navegación inferior, identidades de ciudad, modo día/noche
- Auth, perfil, reseñas (eso queda para la siguiente entrega)
- `src/lib/data.ts` se conserva solo si algún componente secundario lo usa todavía; el mapa y explorar dejan de leerlo

## Detalles técnicos

- Storage: bucket `places` ya existe y es público
- RLS: políticas ya permiten `INSERT` con `auth.uid() = user_id` y `SELECT` público
- Mutación con `useMutation` + `queryClient.invalidateQueries`
- El `lat`/`lng` se lee del estado del mapa (centro actual de Mapbox) en el momento de abrir el sheet
- Compresión/validación de imagen: límite 5 MB, tipos `image/jpeg|png|webp`

## Archivos afectados

- `src/routes/map.tsx` — FAB + sheet + integración con query real
- `src/routes/explore.tsx` — consumir `usePlaces`
- `src/lib/places.ts` *(nuevo)* — hook `usePlaces` + mutación `useCreatePlace`

¿Apruebo y arranco la implementación?
