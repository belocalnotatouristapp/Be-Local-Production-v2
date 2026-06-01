# Be Local — De prototipo a app real

Vamos a estabilizar la app y conectarla a un backend real **sin tocar el diseño actual**. El plan se ejecuta en fases para evitar romper la UI.

## Fase 1 — Backend (Lovable Cloud / Supabase)
Activar Lovable Cloud y crear el esquema base:

- `profiles` (id = auth.users.id, name, city, interests[], photo_url, xp, plan)
- `places` (id, user_id, name, description, category, photo_url, lat, lng, city, created_at)
- `reviews` (id, place_id, user_id, rating, comment, created_at)
- Storage buckets: `avatars` (público), `places` (público)
- RLS: lectura pública en `places`/`reviews`/`profiles` mínimos; escritura solo del dueño
- Trigger `handle_new_user` → crea fila en `profiles` al registrarse
- Función `add_xp(user_id, amount)` para gamificación simple

## Fase 2 — Autenticación real
- Email + password con Supabase Auth (auto-confirm activado)
- `/signup` → crea cuenta → redirige a `/profile-setup`
- `/login` → valida con Supabase → redirige a `/map`
- Layout `_authenticated` que protege `/map`, `/explore`, `/profile`, `/plans`, `/place/$id`
- Listener `onAuthStateChange` en `__root` con invalidación de queries
- Logout funcional desde `/profile`

## Fase 3 — Datos reales (eliminar hardcode)
- Reemplazar `src/lib/data.ts` (mock) por hooks/queries a Supabase
- `useApp` (zustand) se queda solo para estado UI local (filtros, isNight, modoLocal)
- Perfil, visitados, XP, plan → leídos desde `profiles`
- Mapa y Explorar → leen `places` desde Supabase filtrando por ciudad
- Detalle de lugar → carga place + reviews por id

## Fase 4 — Crear lugar + reseñas
- Botón "Agregar lugar" en `/map` abre sheet con: nombre, descripción, categoría, foto (upload a bucket `places`), ubicación (centro del mapa o GPS)
- Al guardar: insert en `places` + `add_xp(+25)`
- En `/place/$id`: formulario de reseña (rating 1-5 + comentario) → insert en `reviews` + `add_xp(+10)`
- La foto subida es la imagen oficial del lugar (marker circular en mapa, cover en Explorar, hero en detalle)

## Fase 5 — Perfil editable
- `/profile` con edición de nombre, ciudad, intereses
- Upload de foto a bucket `avatars`
- Guardar actualiza `profiles` y refresca UI

## Fase 6 — Limpieza y estabilidad
- Remover features experimentales pesadas que el usuario pidió eliminar: radar IA complejo, partículas/temas dinámicos del mapa más allá del day/night ya existente
- Mantener: identidad visual de ciudad (hero, day/night), glassmorphism, navegación inferior, paleta naranja
- Verificar todas las rutas, sin pantallas en blanco, sin botones muertos
- Asegurar build limpio para futura exportación móvil

## Detalles técnicos
- Stack: TanStack Start + Supabase (Lovable Cloud) + Mapbox GL + Zustand (solo UI) + TanStack Query para datos del servidor
- Server functions con `requireSupabaseAuth` para escrituras sensibles
- RLS estricto + GRANTs explícitos en cada tabla
- Imágenes vía Supabase Storage con URLs públicas

## Lo que NO se cambia
- Paleta, tipografías, glassmorphism, navegación inferior, animaciones, identidades de ciudad, textos en español mexicano

## Alcance de esta iteración
Por tamaño, propongo ejecutarlo en **dos entregas**:
1. **Entrega A (esta):** Fases 1, 2, 3 — backend + auth real + reemplazo de datos mock por Supabase en mapa/explorar/perfil.
2. **Entrega B (siguiente turno):** Fases 4, 5, 6 — crear lugar con foto, reseñas, edición de perfil, limpieza final.

¿Apruebas el plan y arrancamos con la Entrega A?
