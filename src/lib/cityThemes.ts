// Be Local — City Identity System
// Each city has a unique cultural visual language: palette, particles, glow, label.
// Juárez is dual: Desert Day & Neon Night.

export type CityId =
  | "chihuahua"
  | "juarez"
  | "parral"
  | "cuauhtemoc"
  | "camargo"
  | "delicias"
  | "casasgrandes";

export interface CityPalette {
  background: string;
  water: string;
  land: string;
  landuseSand: string;
  parks: string;
  buildings: string;
  buildingsOutline: string;
  roadsMajor: string;
  roadsMinor: string;
  roadsTrunk: string;
  labelsText: string;
  labelsHalo: string;
  /** Brand tint over map */
  tint: string;
  tintOpacity: number;
  /** Glow color for HUD ambient lighting */
  glow: string;
  /** Particle color */
  particle: string;
  /** Whether roads should glow (neon line-blur) */
  neonRoads?: boolean;
}

export interface CityIdentity {
  id: CityId;
  name: string;
  tagline: string;
  /** Short cultural label shown on chip */
  era: string;
  emoji: string;
  center: { lat: number; lng: number };
  zoom: number;
  /** "desert" | "dust" | "ember" | "wheat" | "neon" */
  particles: "desert" | "dust" | "ember" | "wheat" | "neon" | "snow";
  /** Visual mood class added to <body>/wrapper for ambient styling */
  mood: string;
  palette: {
    day: CityPalette;
    night: CityPalette;
  };
}

const CHIH_DAY: CityPalette = {
  background: "#fbecd0",
  water: "#9bc8d4",
  land: "#f7d9aa",
  landuseSand: "#eec182",
  parks: "#bcc97a",
  buildings: "#e9a86a",
  buildingsOutline: "#b06a2e",
  roadsMajor: "#fff8e8",
  roadsMinor: "#fdeed1",
  roadsTrunk: "#d97706",
  labelsText: "#4a2410",
  labelsHalo: "#fbecd0",
  tint: "#d97706",
  tintOpacity: 0.05,
  glow: "rgba(217, 119, 6, 0.35)",
  particle: "rgba(255, 200, 120, 0.55)",
};

const CHIH_NIGHT: CityPalette = {
  background: "#1a0f08",
  water: "#0d1d28",
  land: "#241608",
  landuseSand: "#2e1a0a",
  parks: "#1a2410",
  buildings: "#3a2410",
  buildingsOutline: "#b87333",
  roadsMajor: "#d4a574",
  roadsMinor: "#7a4a1f",
  roadsTrunk: "#f59e0b",
  labelsText: "#f5e6c8",
  labelsHalo: "#1a0f08",
  tint: "#b87333",
  tintOpacity: 0.10,
  glow: "rgba(184, 115, 51, 0.45)",
  particle: "rgba(245, 158, 11, 0.55)",
};

const JUA_DAY: CityPalette = {
  background: "#fff1e0",
  water: "#7ec5d6",
  land: "#fce3c0",
  landuseSand: "#f8c98a",
  parks: "#c9d28b",
  buildings: "#f2b97a",
  buildingsOutline: "#d8884a",
  roadsMajor: "#ffffff",
  roadsMinor: "#fff7ec",
  roadsTrunk: "#ff7a45",
  labelsText: "#5a2a12",
  labelsHalo: "#fff1e0",
  tint: "#ff7a45",
  tintOpacity: 0.06,
  glow: "rgba(255, 122, 69, 0.4)",
  particle: "rgba(255, 180, 100, 0.5)",
};

const JUA_NIGHT: CityPalette = {
  background: "#06030f",
  water: "#0a0524",
  land: "#0d0822",
  landuseSand: "#120a2e",
  parks: "#1a0d3a",
  buildings: "#1b0d3d",
  buildingsOutline: "#a855f7",
  roadsMajor: "#22d3ee",
  roadsMinor: "#7c3aed",
  roadsTrunk: "#ec4899",
  labelsText: "#e0f2ff",
  labelsHalo: "#0a0524",
  tint: "#7c3aed",
  tintOpacity: 0.10,
  glow: "rgba(168, 85, 247, 0.5)",
  particle: "rgba(34, 211, 238, 0.6)",
  neonRoads: true,
};

const PAR_DAY: CityPalette = {
  background: "#f4ead2",
  water: "#7a9caf",
  land: "#e8d6a8",
  landuseSand: "#d4b676",
  parks: "#a8a560",
  buildings: "#c9925a",
  buildingsOutline: "#6b3410",
  roadsMajor: "#fdf3d8",
  roadsMinor: "#e8d6a8",
  roadsTrunk: "#a06820",
  labelsText: "#3a1f08",
  labelsHalo: "#f4ead2",
  tint: "#a06820",
  tintOpacity: 0.08,
  glow: "rgba(160, 104, 32, 0.4)",
  particle: "rgba(212, 175, 55, 0.5)",
};

const PAR_NIGHT: CityPalette = {
  background: "#0f0a05",
  water: "#0a1018",
  land: "#1a1208",
  landuseSand: "#241808",
  parks: "#181810",
  buildings: "#2a1c0c",
  buildingsOutline: "#d4af37",
  roadsMajor: "#d4af37",
  roadsMinor: "#7a5a20",
  roadsTrunk: "#f5d76e",
  labelsText: "#f5e6c8",
  labelsHalo: "#0f0a05",
  tint: "#d4af37",
  tintOpacity: 0.10,
  glow: "rgba(212, 175, 55, 0.5)",
  particle: "rgba(245, 215, 110, 0.55)",
};

const CUA_DAY: CityPalette = {
  background: "#eef5e0",
  water: "#a8d4e0",
  land: "#dceac2",
  landuseSand: "#e8e2b8",
  parks: "#a8c878",
  buildings: "#f5f0d8",
  buildingsOutline: "#7a8a4a",
  roadsMajor: "#ffffff",
  roadsMinor: "#f0f3e0",
  roadsTrunk: "#5a8a3a",
  labelsText: "#2a3a18",
  labelsHalo: "#eef5e0",
  tint: "#5a8a3a",
  tintOpacity: 0.05,
  glow: "rgba(90, 138, 58, 0.35)",
  particle: "rgba(220, 234, 194, 0.7)",
};

const CUA_NIGHT: CityPalette = {
  background: "#08100a",
  water: "#0a1820",
  land: "#0f1a10",
  landuseSand: "#121e12",
  parks: "#0a1a0a",
  buildings: "#162818",
  buildingsOutline: "#7ab87a",
  roadsMajor: "#a8e0a8",
  roadsMinor: "#3a5a3a",
  roadsTrunk: "#5ada5a",
  labelsText: "#d8f0d8",
  labelsHalo: "#08100a",
  tint: "#5ada5a",
  tintOpacity: 0.07,
  glow: "rgba(122, 184, 122, 0.4)",
  particle: "rgba(168, 224, 168, 0.55)",
};

// ─── Camargo — Desert river oasis / warm agricultural sunset ───
const CAM_DAY: CityPalette = {
  background: "#fbe4c2",
  water: "#7fb8c6",
  land: "#f5d2a0",
  landuseSand: "#eab97a",
  parks: "#c2c878",
  buildings: "#e8a65a",
  buildingsOutline: "#a85a20",
  roadsMajor: "#fff5e0",
  roadsMinor: "#fbe4c2",
  roadsTrunk: "#e07a1f",
  labelsText: "#4a2008",
  labelsHalo: "#fbe4c2",
  tint: "#e07a1f",
  tintOpacity: 0.06,
  glow: "rgba(224, 122, 31, 0.4)",
  particle: "rgba(255, 190, 110, 0.55)",
};

const CAM_NIGHT: CityPalette = {
  background: "#0a0f1c",
  water: "#0a1830",
  land: "#1a1408",
  landuseSand: "#241808",
  parks: "#181a10",
  buildings: "#2a1c10",
  buildingsOutline: "#d49050",
  roadsMajor: "#e8b070",
  roadsMinor: "#5a3a1a",
  roadsTrunk: "#ffb347",
  labelsText: "#f5dab0",
  labelsHalo: "#0a0f1c",
  tint: "#d49050",
  tintOpacity: 0.10,
  glow: "rgba(255, 179, 71, 0.45)",
  particle: "rgba(255, 200, 130, 0.55)",
};

// ─── Delicias — Modern agricultural city / clean urban energy ───
const DEL_DAY: CityPalette = {
  background: "#eaf6fa",
  water: "#7ac8d8",
  land: "#dceef2",
  landuseSand: "#e0eaec",
  parks: "#b8d8b0",
  buildings: "#f5fafc",
  buildingsOutline: "#4a8a9a",
  roadsMajor: "#ffffff",
  roadsMinor: "#eaf6fa",
  roadsTrunk: "#22b8d4",
  labelsText: "#0f3a4a",
  labelsHalo: "#eaf6fa",
  tint: "#22b8d4",
  tintOpacity: 0.05,
  glow: "rgba(34, 184, 212, 0.35)",
  particle: "rgba(180, 230, 240, 0.6)",
};

const DEL_NIGHT: CityPalette = {
  background: "#040810",
  water: "#06101e",
  land: "#0a1220",
  landuseSand: "#0d1626",
  parks: "#0a1820",
  buildings: "#101e30",
  buildingsOutline: "#22d3ee",
  roadsMajor: "#22d3ee",
  roadsMinor: "#1e3a5f",
  roadsTrunk: "#67e8f9",
  labelsText: "#d0f0ff",
  labelsHalo: "#040810",
  tint: "#22d3ee",
  tintOpacity: 0.09,
  glow: "rgba(34, 211, 238, 0.5)",
  particle: "rgba(103, 232, 249, 0.6)",
  neonRoads: true,
};

// ─── Casas Grandes — Ancient desert civilization / mystical archaeology ───
const CG_DAY: CityPalette = {
  background: "#f0dcc0",
  water: "#a89878",
  land: "#e8c89a",
  landuseSand: "#d4a870",
  parks: "#a89860",
  buildings: "#c8884a",
  buildingsOutline: "#5a2a10",
  roadsMajor: "#f8e8c8",
  roadsMinor: "#e8c89a",
  roadsTrunk: "#8a4a1a",
  labelsText: "#3a1808",
  labelsHalo: "#f0dcc0",
  tint: "#8a4a1a",
  tintOpacity: 0.08,
  glow: "rgba(138, 74, 26, 0.4)",
  particle: "rgba(212, 168, 112, 0.55)",
};

const CG_NIGHT: CityPalette = {
  background: "#0c0818",
  water: "#0a0820",
  land: "#160c20",
  landuseSand: "#1c1028",
  parks: "#140a1c",
  buildings: "#241430",
  buildingsOutline: "#8a5a3a",
  roadsMajor: "#c08a5a",
  roadsMinor: "#3a2030",
  roadsTrunk: "#a878c8",
  labelsText: "#e8d0b8",
  labelsHalo: "#0c0818",
  tint: "#7a4ac8",
  tintOpacity: 0.10,
  glow: "rgba(168, 120, 200, 0.45)",
  particle: "rgba(200, 138, 90, 0.55)",
};

export const CITIES: Record<CityId, CityIdentity> = {
  chihuahua: {
    id: "chihuahua",
    name: "Chihuahua Capital",
    tagline: "Desert Intelligence",
    era: "Sunset Sierra",
    emoji: "🏜️",
    center: { lat: 28.6353, lng: -106.0889 },
    zoom: 11.2,
    particles: "ember",
    mood: "mood-chihuahua",
    palette: { day: CHIH_DAY, night: CHIH_NIGHT },
  },
  juarez: {
    id: "juarez",
    name: "Ciudad Juárez",
    tagline: "Border Pulse",
    era: "Neon Frontier",
    emoji: "🌆",
    center: { lat: 31.6904, lng: -106.4245 },
    zoom: 11.5,
    particles: "neon",
    mood: "mood-juarez",
    palette: { day: JUA_DAY, night: JUA_NIGHT },
  },
  parral: {
    id: "parral",
    name: "Hidalgo del Parral",
    tagline: "Colonial Mining Legacy",
    era: "Vintage Gold",
    emoji: "⚒️",
    center: { lat: 26.9329, lng: -105.6661 },
    zoom: 12.2,
    particles: "dust",
    mood: "mood-parral",
    palette: { day: PAR_DAY, night: PAR_NIGHT },
  },
  cuauhtemoc: {
    id: "cuauhtemoc",
    name: "Cuauhtémoc",
    tagline: "Mennonite Fields",
    era: "Wheat & Wind",
    emoji: "🌾",
    center: { lat: 28.4053, lng: -106.8666 },
    zoom: 11.8,
    particles: "wheat",
    mood: "mood-cuauhtemoc",
    palette: { day: CUA_DAY, night: CUA_NIGHT },
  },
  camargo: {
    id: "camargo",
    name: "Camargo",
    tagline: "Oasis del Conchos",
    era: "Desert River Sunset",
    emoji: "🌅",
    center: { lat: 27.6776, lng: -105.1683 },
    zoom: 12.0,
    particles: "ember",
    mood: "mood-camargo",
    palette: { day: CAM_DAY, night: CAM_NIGHT },
  },
  delicias: {
    id: "delicias",
    name: "Delicias",
    tagline: "Modern Northern Pulse",
    era: "Cyan Boulevards",
    emoji: "💧",
    center: { lat: 28.1908, lng: -105.4708 },
    zoom: 12.0,
    particles: "neon",
    mood: "mood-delicias",
    palette: { day: DEL_DAY, night: DEL_NIGHT },
  },
  casasgrandes: {
    id: "casasgrandes",
    name: "Casas Grandes",
    tagline: "Paquimé Mystique",
    era: "Ancient Desert",
    emoji: "🏺",
    center: { lat: 30.4156, lng: -107.9211 },
    zoom: 12.2,
    particles: "dust",
    mood: "mood-casasgrandes",
    palette: { day: CG_DAY, night: CG_NIGHT },
  },
};

export const CITY_LIST: CityIdentity[] = [
  CITIES.chihuahua,
  CITIES.juarez,
  CITIES.parral,
  CITIES.cuauhtemoc,
  CITIES.camargo,
  CITIES.delicias,
  CITIES.casasgrandes,
];

/** Find the closest city to a user coordinate (haversine) */
export function nearestCity(coords: { lat: number; lng: number }): CityId {
  let best: CityId = "chihuahua";
  let bestD = Infinity;
  for (const c of CITY_LIST) {
    const d =
      (c.center.lat - coords.lat) ** 2 + (c.center.lng - coords.lng) ** 2;
    if (d < bestD) {
      bestD = d;
      best = c.id;
    }
  }
  return best;
}
