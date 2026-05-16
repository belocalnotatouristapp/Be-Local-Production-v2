// Be Local — Radar de Intención Humana
// Mapea intenciones del usuario a filtros sobre el catálogo de lugares.

import type { Place, Category, Safety } from "@/lib/data";
import {
  UtensilsCrossed,
  Coffee,
  Moon,
  ShieldCheck,
  Footprints,
  Landmark,
  Gamepad2,
  Camera,
  Sparkles,
  Briefcase,
  BedDouble,
  type LucideIcon,
} from "lucide-react";

export type IntentId =
  | "hambre"
  | "cafe"
  | "nocturna"
  | "seguro"
  | "caminar"
  | "cultura"
  | "arcade"
  | "foto"
  | "relax"
  | "negocios"
  | "hotel";

export interface IntentDef {
  id: IntentId;
  label: string;
  icon: LucideIcon;
  /** Categorías de lugar que satisfacen la intención */
  categories?: Category[];
  /** Restricción de seguridad (mínima) */
  safety?: Safety[];
  /** Filtra por mejor momento del día */
  time?: Array<Place["bestTime"]>;
  /** Palabras clave para coincidir contra nombre / categoryLabel / activities */
  keywords?: string[];
  /** Mensaje corto al activar */
  hint: string;
}

export const INTENTS: IntentDef[] = [
  {
    id: "hambre",
    label: "Tengo hambre",
    icon: UtensilsCrossed,
    categories: ["comida", "cena", "desayuno"],
    hint: "Mostrando lugares para comer cerca",
  },
  {
    id: "cafe",
    label: "Quiero café",
    icon: Coffee,
    categories: ["desayuno"],
    keywords: ["café", "cafe"],
    hint: "Cafés y desayunos con buen ambiente",
  },
  {
    id: "nocturna",
    label: "Vida nocturna",
    icon: Moon,
    categories: ["entretenimiento", "cena"],
    time: ["noche", "ambos"],
    hint: "Lugares para la noche",
  },
  {
    id: "seguro",
    label: "Lugar seguro",
    icon: ShieldCheck,
    safety: ["segura"],
    hint: "Solo zonas con seguridad alta",
  },
  {
    id: "caminar",
    label: "Quiero caminar",
    icon: Footprints,
    categories: ["turistico"],
    safety: ["segura"],
    time: ["dia", "ambos"],
    hint: "Rutas tranquilas para caminar",
  },
  {
    id: "cultura",
    label: "Cultura",
    icon: Landmark,
    categories: ["turistico"],
    keywords: ["museo", "catedral", "patrimonio", "arqueológic", "histórico"],
    hint: "Museos, historia y patrimonio",
  },
  {
    id: "arcade",
    label: "Arcade",
    icon: Gamepad2,
    categories: ["entretenimiento"],
    keywords: ["arcade", "juegos", "retro"],
    hint: "Salones de juegos y arcades",
  },
  {
    id: "foto",
    label: "Fotografía",
    icon: Camera,
    categories: ["turistico"],
    keywords: ["mirador", "dunas", "cascada", "paisaje", "barrancas", "rooftop"],
    hint: "Spots fotográficos icónicos",
  },
  {
    id: "relax",
    label: "Relajarme",
    icon: Sparkles,
    categories: ["hospedaje", "turistico"],
    keywords: ["spa", "alberca", "lago", "parque"],
    hint: "Lugares para desconectar",
  },
  {
    id: "negocios",
    label: "Reunión de negocios",
    icon: Briefcase,
    categories: ["hospedaje", "comida"],
    safety: ["segura"],
    keywords: ["lounge", "rooftop", "lucerna"],
    hint: "Espacios discretos y confiables",
  },
  {
    id: "hotel",
    label: "Hotel confiable",
    icon: BedDouble,
    categories: ["hospedaje"],
    safety: ["segura"],
    hint: "Hospedajes con buena reputación",
  },
];

export const INTENT_BY_ID: Record<IntentId, IntentDef> = INTENTS.reduce(
  (acc, i) => ({ ...acc, [i.id]: i }),
  {} as Record<IntentId, IntentDef>,
);

const SAFETY_SCORE: Record<Safety, number> = { segura: 3, semi: 2, insegura: 1 };

/** Devuelve los lugares que satisfacen la intención, ordenados por relevancia. */
export function matchPlacesForIntent(
  intent: IntentDef,
  places: (Place & { distanceKm?: number | null })[],
  opts: { onlySafe?: boolean } = {},
): (Place & { distanceKm?: number | null; intentScore: number })[] {
  const kw = intent.keywords?.map((k) => k.toLowerCase()) ?? [];

  return places
    .map((p) => {
      let score = 0;
      let matches = false;

      if (intent.categories?.includes(p.category)) {
        score += 3;
        matches = true;
      }
      if (kw.length) {
        const hay = `${p.name} ${p.categoryLabel} ${(p.activities ?? []).join(" ")}`.toLowerCase();
        if (kw.some((k) => hay.includes(k))) {
          score += 4;
          matches = true;
        }
      }
      if (!matches) return null;

      // Seguridad mínima requerida por la intención
      if (intent.safety && !intent.safety.includes(p.safety)) return null;
      // Toggle "solo seguros" del radar
      if (opts.onlySafe && p.safety !== "segura") return null;

      // Momento del día
      if (intent.time && !intent.time.includes(p.bestTime)) {
        score -= 1; // no descarta, sólo penaliza
      }

      // Bonus por seguridad y recomendación
      score += SAFETY_SCORE[p.safety];
      if (p.recommended) score += 2;

      // Penaliza por distancia si la conocemos (más cerca = mejor)
      if (typeof p.distanceKm === "number") {
        score -= Math.min(p.distanceKm / 10, 5);
      }

      return { ...p, intentScore: score };
    })
    .filter((x): x is Place & { distanceKm?: number | null; intentScore: number } => x !== null)
    .sort((a, b) => b.intentScore - a.intentScore);
}
