import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import type { Place } from "@/lib/data";

/**
 * Categorías disponibles al crear un lugar desde el mapa.
 * Se mapean a las categorías internas del prototipo para mantener compatibilidad
 * con marcadores, filtros e iconografía existente.
 */
export const CREATE_CATEGORIES = [
  { id: "comida", label: "Comida" },
  { id: "cafe", label: "Café" },
  { id: "cultura", label: "Cultura" },
  { id: "noche", label: "Vida nocturna" },
  { id: "naturaleza", label: "Naturaleza" },
  { id: "otro", label: "Otro" },
] as const;

export type CreateCategoryId = (typeof CREATE_CATEGORIES)[number]["id"];

const CATEGORY_META: Record<
  string,
  { label: string; cat: Place["category"] }
> = {
  comida: { label: "Comida local", cat: "comida" },
  cafe: { label: "Café de especialidad", cat: "desayuno" },
  cultura: { label: "Cultura", cat: "turistico" },
  noche: { label: "Vida nocturna", cat: "entretenimiento" },
  naturaleza: { label: "Naturaleza", cat: "turistico" },
  otro: { label: "Lugar local", cat: "turistico" },
};

/** Convierte una fila de Supabase al shape de Place que usa la UI. */
export function rowToPlace(row: Tables<"places">): Place {
  const meta = CATEGORY_META[row.category] ?? CATEGORY_META.otro;
  return {
    id: row.id,
    city: "juarez",
    name: row.name,
    category: meta.cat,
    categoryLabel: meta.label,
    budget: "medio",
    safety: "segura",
    description: row.description || "",
    image: row.photo_url || "",
    area: row.city,
    position: { x: 50, y: 50 },
    coords:
      row.lat != null && row.lng != null
        ? { lat: row.lat, lng: row.lng }
        : undefined,
    bestTime: "ambos",
    recommended: false,
    insight: {
      precioLocal: "Por confirmar al llegar",
      precioVisitante: "—",
      comoActuar: [
        "Pregunta el precio antes de ordenar",
        "Confirma con locales cercanos",
      ],
      seguridadDia: "Sin reportes aún",
      seguridadNoche: "Sin reportes aún",
      mejorMomento: "Por descubrir",
      temporadaAlta: "—",
      temporadaBaja: "—",
      nota: "Agregado por la comunidad Be Local",
    },
  };
}

/** Lugares creados por usuarios de Be Local en la ciudad indicada. */
export function useUserPlaces(cityId: string) {
  return useQuery({
    queryKey: ["places", cityId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("places")
        .select("*")
        .eq("city", cityId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map(rowToPlace);
    },
    staleTime: 30_000,
  });
}

export interface CreatePlaceInput {
  name: string;
  description: string;
  category: CreateCategoryId;
  city: string;
  lat: number;
  lng: number;
  file: File;
}

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function useCreatePlace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreatePlaceInput) => {
      if (input.file.size > MAX_BYTES) {
        throw new Error("La imagen no puede pesar más de 5 MB.");
      }
      if (!ALLOWED_TYPES.includes(input.file.type)) {
        throw new Error("Formato no soportado. Usa JPG, PNG o WebP.");
      }

      const { data: u, error: authErr } = await supabase.auth.getUser();
      if (authErr || !u.user) {
        throw new Error("Inicia sesión para agregar un lugar.");
      }
      const userId = u.user.id;
      const ext = input.file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${userId}/${crypto.randomUUID()}.${ext}`;

      const { error: upErr } = await supabase.storage
        .from("places")
        .upload(path, input.file, {
          contentType: input.file.type,
          upsert: false,
        });
      if (upErr) throw new Error(upErr.message);

      const { data: pub } = supabase.storage.from("places").getPublicUrl(path);

      const { data, error } = await supabase
        .from("places")
        .insert({
          user_id: userId,
          name: input.name.trim().slice(0, 80),
          description: input.description.trim().slice(0, 280),
          category: input.category,
          city: input.city,
          lat: input.lat,
          lng: input.lng,
          photo_url: pub.publicUrl,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["places", vars.city] });
    },
  });
}

export interface UpdatePlaceInput {
  id: string;
  name: string;
  description: string;
  category: CreateCategoryId;
  city: string;
  lat: number;
  lng: number;
  /** Foto nueva opcional. Si se proporciona, reemplaza la actual. */
  file?: File | null;
  /** URL pública actual, para limpiar el archivo previo si se sube uno nuevo. */
  currentPhotoUrl?: string | null;
}

/** Extrae la ruta dentro del bucket "places" a partir de su URL pública. */
function extractStoragePath(publicUrl: string): string | null {
  const marker = "/storage/v1/object/public/places/";
  const i = publicUrl.indexOf(marker);
  if (i === -1) return null;
  return publicUrl.slice(i + marker.length);
}

export function useUpdatePlace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdatePlaceInput) => {
      const { data: u, error: authErr } = await supabase.auth.getUser();
      if (authErr || !u.user) {
        throw new Error("Inicia sesión para editar el lugar.");
      }
      const userId = u.user.id;

      let newPhotoUrl: string | undefined;
      if (input.file) {
        if (input.file.size > MAX_BYTES) {
          throw new Error("La imagen no puede pesar más de 5 MB.");
        }
        if (!ALLOWED_TYPES.includes(input.file.type)) {
          throw new Error("Formato no soportado. Usa JPG, PNG o WebP.");
        }
        const ext = input.file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${userId}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("places")
          .upload(path, input.file, {
            contentType: input.file.type,
            upsert: false,
          });
        if (upErr) throw new Error(upErr.message);
        const { data: pub } = supabase.storage.from("places").getPublicUrl(path);
        newPhotoUrl = pub.publicUrl;
      }

      const update: {
        name: string;
        description: string;
        category: string;
        city: string;
        lat: number;
        lng: number;
        photo_url?: string;
      } = {
        name: input.name.trim().slice(0, 80),
        description: input.description.trim().slice(0, 280),
        category: input.category,
        city: input.city,
        lat: input.lat,
        lng: input.lng,
      };
      if (newPhotoUrl) update.photo_url = newPhotoUrl;


      const { data, error } = await supabase
        .from("places")
        .update(update)
        .eq("id", input.id)
        .eq("user_id", userId)
        .select()
        .single();
      if (error) throw new Error(error.message);

      // Limpieza best-effort de la foto anterior
      if (newPhotoUrl && input.currentPhotoUrl) {
        const oldPath = extractStoragePath(input.currentPhotoUrl);
        if (oldPath) {
          await supabase.storage.from("places").remove([oldPath]).catch(() => {});
        }
      }
      return data;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["places", vars.city] });
      qc.invalidateQueries({ queryKey: ["place", vars.id] });
      qc.invalidateQueries({ queryKey: ["place-row", vars.id] });
    },
  });
}

