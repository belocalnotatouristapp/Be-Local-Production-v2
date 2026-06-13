import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import type { Place, Category } from "@/lib/data";

/** Las 7 categorías oficiales de Be Local (matchean el CHECK en Supabase). */
export const CREATE_CATEGORIES = [
  { id: "desayuno", label: "Desayuno" },
  { id: "comida", label: "Comida" },
  { id: "cena", label: "Cena" },
  { id: "hospedaje", label: "Hospedaje" },
  { id: "cultural", label: "Cultural" },
  { id: "entretenimiento", label: "Entretenimiento" },
  { id: "transporte", label: "Transporte" },
] as const;

export type CreateCategoryId = (typeof CREATE_CATEGORIES)[number]["id"];

export const BUDGET_OPTIONS = [
  { id: "bajo", label: "Bajo presupuesto" },
  { id: "alto", label: "Alto presupuesto" },
] as const;
export type BudgetId = (typeof BUDGET_OPTIONS)[number]["id"];

export const SAFETY_TAGS = [
  { id: "segura", label: "Zona segura" },
  { id: "variacion_precios", label: "Variación de precios" },
  { id: "baja_afluencia", label: "Baja afluencia" },
] as const;
export type SafetyTag = (typeof SAFETY_TAGS)[number]["id"];

const CATEGORY_LABEL: Record<CreateCategoryId, string> = {
  desayuno: "Desayuno",
  comida: "Comida",
  cena: "Cena",
  hospedaje: "Hospedaje",
  cultural: "Cultural",
  entretenimiento: "Entretenimiento",
  transporte: "Transporte",
};

/** Convierte una fila de Supabase al shape de Place que usa la UI. */
export function rowToPlace(row: Tables<"places">): Place {
  const cat = (CATEGORY_LABEL[row.category as CreateCategoryId] ? row.category : "comida") as Category;
  const safetyArr = (row.safety ?? []) as SafetyTag[];
  return {
    id: row.id,
    city: "juarez",
    name: row.name,
    category: cat,
    categoryLabel: CATEGORY_LABEL[cat as CreateCategoryId] ?? "Lugar local",
    budget: (row.budget === "alto" ? "alto" : "bajo"),
    safety: safetyArr.includes("segura") ? "segura" : safetyArr.includes("baja_afluencia") ? "insegura" : "semi",
    description: row.description || "",
    image: row.photo_url || "",
    area: row.city,
    position: { x: 50, y: 50 },
    coords: row.lat != null && row.lng != null ? { lat: row.lat, lng: row.lng } : undefined,
    bestTime: "ambos",
    recommended: false,
    insight: {
  precioLocal: row.budget === "alto" ? "Rango alto" : "Rango bajo",
  precioVisitante: row.precio_visitante ?? "—",
  comoActuar: row.como_actuar ?? [],
  seguridadDia: row.seguridad_dia ?? "Sin información",
  seguridadNoche: row.seguridad_noche ?? "Sin información",
  mejorMomento: row.mejor_momento ?? "Por descubrir",
  temporadaAlta: row.temporada_alta ?? "—",
  temporadaBaja: row.temporada_baja ?? "—",
  nota: row.nota_local ?? "Agregado por la comunidad Be Local",
},
  };
}

/** Lugares creados por usuarios de Be Local. */
export function useUserPlaces(cityId?: string) {
  return useQuery({
    queryKey: ["places", cityId ?? "all"],
    queryFn: async () => {
      let q = supabase.from("places").select("*").order("created_at", { ascending: false });
      if (cityId) q = q.eq("city", cityId);
      const { data, error } = await q;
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
  budget: BudgetId;
  safety: SafetyTag[];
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
      if (input.file.size > MAX_BYTES) throw new Error("La imagen no puede pesar más de 5 MB.");
      if (!ALLOWED_TYPES.includes(input.file.type)) throw new Error("Formato no soportado. Usa JPG, PNG o WebP.");

      const { data: u, error: authErr } = await supabase.auth.getUser();
      if (authErr || !u.user) throw new Error("Inicia sesión para agregar un lugar.");
      const userId = u.user.id;
      const { data: profile } = await supabase
        .from("profiles")
        .select("is_creator")
        .eq("id", userId)
        .single();

      if (!profile?.is_creator) {
        throw new Error("Tu cuenta aún no puede publicar lugares.");
      };
      const ext = input.file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${userId}/${crypto.randomUUID()}.${ext}`;

      const { error: upErr } = await supabase.storage
        .from("places")
        .upload(path, input.file, { contentType: input.file.type, upsert: false });
      if (upErr) throw new Error(upErr.message);

      const { data: pub } = supabase.storage.from("places").getPublicUrl(path);

      const { data, error } = await supabase
        .from("places")
        .insert({
          user_id: userId,
          name: input.name.trim().slice(0, 80),
          description: input.description.trim().slice(0, 280),
          category: input.category,
          budget: input.budget,
          safety: input.safety,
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
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["places", vars.city] });
      qc.invalidateQueries({ queryKey: ["places", "all"] });
      qc.invalidateQueries({ queryKey: ["profile-counts"] });
    },
  });
}

export interface UpdatePlaceInput {
  id: string;
  name: string;
  description: string;
  category: CreateCategoryId;
  budget: BudgetId;
  safety: SafetyTag[];
  city: string;
  lat: number;
  lng: number;
  precioVisitante?: string;
  comoActuar?: string[];
  seguridadDia?: string;
  seguridadNoche?: string;
  mejorMomento?: string;
  temporadaAlta?: string;
  temporadaBaja?: string;
  notaLocal?: string;
  file?: File | null;
  currentPhotoUrl?: string | null;
}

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
      if (authErr || !u.user) throw new Error("Inicia sesión para editar el lugar.");
      const userId = u.user.id;

      let newPhotoUrl: string | undefined;
      if (input.file) {
        if (input.file.size > MAX_BYTES) throw new Error("La imagen no puede pesar más de 5 MB.");
        if (!ALLOWED_TYPES.includes(input.file.type)) throw new Error("Formato no soportado.");
        const ext = input.file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${userId}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("places")
          .upload(path, input.file, { contentType: input.file.type, upsert: false });
        if (upErr) throw new Error(upErr.message);
        const { data: pub } = supabase.storage.from("places").getPublicUrl(path);
        newPhotoUrl = pub.publicUrl;
      }

      const update = {
        name: input.name.trim().slice(0, 80),
        description: input.description.trim().slice(0, 280),
        category: input.category,
        budget: input.budget,
        safety: input.safety,
        city: input.city,
        lat: input.lat,
        lng: input.lng,
        precio_visitante: input.precioVisitante,
        como_actuar: input.comoActuar,
        seguridad_dia: input.seguridadDia,
        seguridad_noche: input.seguridadNoche,
        mejor_momento: input.mejorMomento,
        temporada_alta: input.temporadaAlta,
        temporada_baja: input.temporadaBaja,
        nota_local: input.notaLocal,
        ...(newPhotoUrl ? { photo_url: newPhotoUrl } : {}),
      };

      const { data, error } = await supabase
        .from("places")
        .update(update)
        .eq("id", input.id)
        .eq("user_id", userId)
        .select()
        .single();
      if (error) throw new Error(error.message);

      if (newPhotoUrl && input.currentPhotoUrl) {
        const oldPath = extractStoragePath(input.currentPhotoUrl);
        if (oldPath) await supabase.storage.from("places").remove([oldPath]).catch(() => {});
      }
      return data;
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["places", vars.city] });
      qc.invalidateQueries({ queryKey: ["places", "all"] });
      qc.invalidateQueries({ queryKey: ["place-row", vars.id] });
    },
  });
}

/** Conteos para el perfil (lugares y reseñas creadas). */
export function useProfileCounts(userId: string | null | undefined) {
  return useQuery({
    queryKey: ["profile-counts", userId],
    enabled: !!userId,
    queryFn: async () => {
      const [places, reviews] = await Promise.all([
        supabase.from("places").select("*", { count: "exact", head: true }).eq("user_id", userId!),
        supabase.from("reviews").select("*", { count: "exact", head: true }).eq("user_id", userId!),
      ]);
      return { places: places.count ?? 0, reviews: reviews.count ?? 0 };
    },
    staleTime: 30_000,
  });
}

/** Color del aro/glow por categoría (solo para markers — no toca paleta UI). */
export const CATEGORY_GLOW: Record<CreateCategoryId, string> = {
  comida: "oklch(0.72 0.18 50)",
  desayuno: "oklch(0.85 0.15 85)",
  cena: "oklch(0.65 0.20 30)",
  cultural: "oklch(0.65 0.20 290)",
  hospedaje: "oklch(0.65 0.18 240)",
  entretenimiento: "oklch(0.70 0.25 350)",
  transporte: "oklch(0.75 0.15 200)",
};

export function categoryGlow(category: string): string {
  return CATEGORY_GLOW[(category as CreateCategoryId)] ?? "rgba(255,255,255,0.85)";
}

export function usePlaceReviews(placeId: string) {
  return useQuery({
    queryKey: ["reviews", placeId],
    enabled: !!placeId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("place_id", placeId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      return data ?? [];
    },
  });
}

export function useCreateReview() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({
      placeId,
      rating,
      comment,
    }: {
      placeId: string;
      rating: number;
      comment: string;
    }) => {
      const { data: userData } = await supabase.auth.getUser();

      if (!userData.user) {
        throw new Error("Inicia sesión");
      }

      const { error } = await supabase
        .from("reviews")
        .insert({
          place_id: placeId,
          user_id: userData.user.id,
          rating,
          comment,
        });

      if (error) throw error;
    },

    onSuccess: (_d, vars) => {
      qc.invalidateQueries({
        queryKey: ["reviews", vars.placeId],
      });

      qc.invalidateQueries({
        queryKey: ["profile-counts"],
      });
    },
  });
}