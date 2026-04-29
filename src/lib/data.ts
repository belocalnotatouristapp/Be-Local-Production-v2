import restaurantImg from "@/assets/place-restaurant.jpg";
import cafeImg from "@/assets/place-cafe.jpg";
import hotelImg from "@/assets/place-hotel.jpg";
import barImg from "@/assets/place-bar.jpg";
import tacosImg from "@/assets/place-tacos.jpg";
import museumImg from "@/assets/place-museum.jpg";

export type Budget = "bajo" | "medio" | "alto";
export type Safety = "segura" | "semi" | "insegura";
export type Category =
  | "desayuno"
  | "comida"
  | "cena"
  | "hospedaje"
  | "turistico"
  | "entretenimiento";
export type Plan = "adventurer" | "enjoy" | "executive";

export interface Place {
  id: string;
  name: string;
  category: Category;
  categoryLabel: string;
  budget: Budget;
  safety: Safety;
  rating: number;
  reviews: number;
  description: string;
  image: string;
  area: string;
  position: { x: number; y: number }; // % on map
  visited?: boolean;
  exclusive?: boolean; // executive only
  bestTime: "dia" | "noche" | "ambos";
}

export const places: Place[] = [
  {
    id: "1",
    name: "La Cocina de Don Pepe",
    category: "comida",
    categoryLabel: "Comida tradicional",
    budget: "medio",
    safety: "segura",
    rating: 4.8,
    reviews: 312,
    description:
      "Cocina mexicana de autor en el corazón del Pronaf. Los locales lo recomiendan por su mole y sus enchiladas suizas. Ambiente acogedor, perfecto para una comida sin prisas.",
    image: restaurantImg,
    area: "Pronaf",
    position: { x: 42, y: 38 },
    visited: true,
    bestTime: "ambos",
  },
  {
    id: "2",
    name: "Café Central",
    category: "desayuno",
    categoryLabel: "Café de especialidad",
    budget: "bajo",
    safety: "segura",
    rating: 4.7,
    reviews: 198,
    description:
      "El café favorito de los juarenses creativos. Granos locales, pan recién horneado y wifi rápido. Ideal para empezar el día como uno más del barrio.",
    image: cafeImg,
    area: "Centro",
    position: { x: 28, y: 52 },
    visited: true,
    bestTime: "dia",
  },
  {
    id: "3",
    name: "Tacos El Charly",
    category: "cena",
    categoryLabel: "Tacos al pastor",
    budget: "bajo",
    safety: "semi",
    rating: 4.9,
    reviews: 542,
    description:
      "La taquería favorita de la ciudad desde 1987. Llega caminando, pide al pastor con piña y siéntate en la banqueta. Así lo hacen los locales.",
    image: tacosImg,
    area: "Av. Tecnológico",
    position: { x: 55, y: 60 },
    bestTime: "noche",
  },
  {
    id: "4",
    name: "Hotel Lucerna",
    category: "hospedaje",
    categoryLabel: "Hotel de lujo",
    budget: "alto",
    safety: "segura",
    rating: 4.9,
    reviews: 1243,
    description:
      "Hospedaje icónico de Ciudad Juárez. Spa, alberca climatizada y vistas espectaculares. La opción ejecutiva por excelencia.",
    image: hotelImg,
    area: "Pronaf",
    position: { x: 48, y: 42 },
    exclusive: true,
    bestTime: "ambos",
  },
  {
    id: "5",
    name: "Sky Lounge 360°",
    category: "entretenimiento",
    categoryLabel: "Rooftop bar",
    budget: "alto",
    safety: "segura",
    rating: 4.6,
    reviews: 421,
    description:
      "La mejor vista nocturna de Juárez y El Paso al mismo tiempo. Cocteles de autor, música en vivo los jueves. Ambiente exclusivo y seguro.",
    image: barImg,
    area: "Campos Elíseos",
    position: { x: 62, y: 32 },
    exclusive: true,
    bestTime: "noche",
  },
  {
    id: "6",
    name: "Museo de la Revolución",
    category: "turistico",
    categoryLabel: "Cultura e historia",
    budget: "bajo",
    safety: "segura",
    rating: 4.5,
    reviews: 287,
    description:
      "La historia de la frontera contada como nunca. Arquitectura impresionante, exposiciones temporales y café en el patio. Imprescindible.",
    image: museumImg,
    area: "Centro Histórico",
    position: { x: 32, y: 46 },
    bestTime: "dia",
  },
];

export const safetyZones = [
  { id: "z1", x: 35, y: 40, r: 22, level: "segura" as Safety, label: "Pronaf" },
  { id: "z2", x: 60, y: 30, r: 18, level: "segura" as Safety, label: "Campos Elíseos" },
  { id: "z3", x: 28, y: 55, r: 16, level: "semi" as Safety, label: "Centro" },
  { id: "z4", x: 55, y: 62, r: 18, level: "semi" as Safety, label: "Av. Tecnológico" },
  { id: "z5", x: 78, y: 70, r: 14, level: "insegura" as Safety, label: "Periférico Sur" },
  { id: "z6", x: 15, y: 75, r: 12, level: "insegura" as Safety, label: "Anapra" },
];

export const categories: { id: Category; label: string; icon: string }[] = [
  { id: "desayuno", label: "Desayuno", icon: "☕" },
  { id: "comida", label: "Comida", icon: "🍽️" },
  { id: "cena", label: "Cena", icon: "🌙" },
  { id: "hospedaje", label: "Hospedaje", icon: "🏨" },
  { id: "turistico", label: "Turístico", icon: "🏛️" },
  { id: "entretenimiento", label: "Entretenimiento", icon: "🎶" },
];

export const budgetLabel: Record<Budget, string> = {
  bajo: "Bajo presupuesto",
  medio: "Presupuesto medio",
  alto: "Alto presupuesto",
};

export const safetyLabel: Record<Safety, string> = {
  segura: "Zona segura",
  semi: "Zona semi-segura",
  insegura: "Zona insegura",
};

export const safetyColor: Record<Safety, string> = {
  segura: "var(--safe)",
  semi: "var(--medium)",
  insegura: "var(--unsafe)",
};

export const planLabel: Record<Plan, string> = {
  adventurer: "Aventurero",
  enjoy: "Enjoy",
  executive: "Executive",
};
