import restaurantImg from "@/assets/place-restaurant.jpg";
import cafeImg from "@/assets/place-cafe.jpg";
import hotelImg from "@/assets/place-hotel.jpg";
import barImg from "@/assets/place-bar.jpg";
import tacosImg from "@/assets/place-tacos.jpg";
import museumImg from "@/assets/place-museum.jpg";
import dunasImg from "@/assets/place-dunas.jpg";

export type Budget = "bajo" | "medio" | "alto";
export type Safety = "segura" | "semi" | "insegura";
export type Category =
  | "desayuno"
  | "comida"
  | "cena"
  | "hospedaje"
  | "turistico"
  | "entretenimiento"
  | "transporte";
export type Plan = "adventurer" | "enjoy" | "executive";
export type City = "juarez" | "real";

export interface InsightLocal {
  precioLocal: string;          // ej: "$120–180 MXN"
  precioVisitante: string;      // ej: "hasta $300 MXN"
  comoActuar: string[];         // 2–3 tips
  seguridadDia: string;         // ej: "Alta afluencia, ambiente tranquilo"
  seguridadNoche: string;       // ej: "Baja actividad, evitar caminar solo"
  mejorMomento: string;         // ej: "7:30–10:00 AM entre semana"
  temporadaAlta: string;        // ej: "Fines de semana y festivos"
  temporadaBaja: string;        // ej: "Martes a jueves por la mañana"
  nota: string;                 // credibilidad
}

export interface Place {
  id: string;
  city: City;
  name: string;
  category: Category;
  categoryLabel: string;
  budget: Budget;
  safety: Safety;
  description: string;
  image: string;
  area: string;
  position: { x: number; y: number }; // % on map
  /** Real geo coordinates (lat/lng) for proximity-aware features */
  coords?: { lat: number; lng: number };
  /** Local activities to do at the place */
  activities?: string[];
  /** Recommended as a contextual experience near the user */
  recommended?: boolean;
  visited?: boolean;
  exclusive?: boolean; // executive only
  bestTime: "dia" | "noche" | "ambos";
  insight: InsightLocal;
  // Legacy (kept for compatibility, no longer surfaced)
  rating?: number;
  reviews?: number;
}

export const places: Place[] = [
  {
    id: "1",
    city: "juarez",
    name: "La Cocina de Don Pepe",
    category: "comida",
    categoryLabel: "Comida tradicional",
    budget: "medio",
    safety: "segura",
    description:
      "Cocina mexicana de autor en el corazón del Pronaf. Conocido por su mole y sus enchiladas suizas.",
    image: restaurantImg,
    area: "Pronaf, Cd. Juárez",
    position: { x: 42, y: 38 },
    coords: { lat: 31.7165, lng: -106.4361 },
    visited: true,
    bestTime: "ambos",
    insight: {
      precioLocal: "$180–260 MXN por plato",
      precioVisitante: "hasta $420 MXN con sugerencias adicionales",
      comoActuar: [
        "Pedir el menú impreso antes de ordenar",
        "Confirmar el precio de las recomendaciones del mesero",
        "Pagar en efectivo si buscas evitar propina sugerida",
      ],
      seguridadDia: "Zona de alta afluencia, ambiente familiar",
      seguridadNoche: "Estable hasta 23:00, llegar en transporte privado",
      mejorMomento: "14:00–15:30 entre semana",
      temporadaAlta: "Viernes y sábado por la noche",
      temporadaBaja: "Martes y miércoles a media tarde",
      nota: "Patrones consistentes en múltiples visitas recientes",
    },
  },
  {
    id: "2",
    city: "juarez",
    name: "Café Central",
    category: "desayuno",
    categoryLabel: "Café de especialidad",
    budget: "bajo",
    safety: "segura",
    description:
      "Café de especialidad con grano local y panadería propia. Punto habitual de la comunidad creativa.",
    image: cafeImg,
    area: "Centro, Cd. Juárez",
    position: { x: 28, y: 52 },
    coords: { lat: 31.7395, lng: -106.4869 },
    visited: true,
    bestTime: "dia",
    insight: {
      precioLocal: "$45–80 MXN café + pan",
      precioVisitante: "hasta $160 MXN con combos no anunciados",
      comoActuar: [
        "Pedir el menú visible en barra, no la sugerencia verbal",
        "Confirmar el tamaño antes de pagar",
      ],
      seguridadDia: "Zona céntrica con flujo constante de gente",
      seguridadNoche: "Cierra antes de 21:00, evitar la zona después",
      mejorMomento: "7:30–10:00 AM entre semana",
      temporadaAlta: "Sábados de 9:00 a 12:00",
      temporadaBaja: "Lunes y martes a primera hora",
      nota: "Datos consistentes en múltiples visitas",
    },
  },
  {
    id: "3",
    city: "juarez",
    name: "Tacos El Charly",
    category: "cena",
    categoryLabel: "Tacos al pastor",
    budget: "bajo",
    safety: "semi",
    description:
      "Taquería de barrio operando desde 1987. Pastor con piña, atención en banqueta.",
    image: tacosImg,
    area: "Av. Tecnológico, Cd. Juárez",
    position: { x: 55, y: 60 },
    coords: { lat: 31.6856, lng: -106.4290 },
    bestTime: "noche",
    insight: {
      precioLocal: "$15–22 MXN por taco",
      precioVisitante: "hasta $40 MXN si no se confirma el precio",
      comoActuar: [
        "Preguntar el precio por taco antes de ordenar",
        "Pedir cuenta detallada al final",
        "Llevar efectivo en billetes pequeños",
      ],
      seguridadDia: "Tránsito constante, ambiente de barrio",
      seguridadNoche: "Variación tras 23:30, mejor llegar acompañado",
      mejorMomento: "20:00–22:30 entre semana",
      temporadaAlta: "Jueves a sábado por la noche",
      temporadaBaja: "Domingo y lunes después de 21:00",
      nota: "Patrones observados recientemente en zona",
    },
  },
  {
    id: "4",
    city: "juarez",
    name: "Hotel Lucerna",
    category: "hospedaje",
    categoryLabel: "Hospedaje de gama alta",
    budget: "alto",
    safety: "segura",
    description:
      "Hospedaje de referencia en Pronaf. Spa, alberca climatizada y servicios completos.",
    image: hotelImg,
    area: "Pronaf, Cd. Juárez",
    position: { x: 48, y: 42 },
    coords: { lat: 31.7188, lng: -106.4318 },
    exclusive: true,
    bestTime: "ambos",
    insight: {
      precioLocal: "$2,400–3,200 MXN por noche (tarifa directa)",
      precioVisitante: "hasta $4,800 MXN vía intermediarios",
      comoActuar: [
        "Cotizar directo en recepción o por teléfono",
        "Confirmar impuestos y propinas incluidas",
        "Revisar tarifa corporativa si aplica",
      ],
      seguridadDia: "Zona controlada, acceso vigilado",
      seguridadNoche: "Estable, perímetro cerrado",
      mejorMomento: "Entre semana fuera de temporada de eventos",
      temporadaAlta: "Eventos en el centro de convenciones",
      temporadaBaja: "Domingo a martes sin eventos cercanos",
      nota: "Variación de precio confirmada en múltiples canales",
    },
  },
  {
    id: "5",
    city: "juarez",
    name: "Sky Lounge 360°",
    category: "entretenimiento",
    categoryLabel: "Rooftop",
    budget: "alto",
    safety: "segura",
    description:
      "Rooftop con vista a Juárez y El Paso. Coctelería de autor, música en vivo los jueves.",
    image: barImg,
    area: "Campos Elíseos, Cd. Juárez",
    position: { x: 62, y: 32 },
    coords: { lat: 31.7220, lng: -106.4180 },
    exclusive: true,
    bestTime: "noche",
    insight: {
      precioLocal: "$180–260 MXN por coctel",
      precioVisitante: "hasta $400 MXN con consumo mínimo aplicado",
      comoActuar: [
        "Confirmar consumo mínimo al entrar",
        "Revisar la cuenta antes de firmar",
        "Reservar mesa para evitar cargos por área",
      ],
      seguridadDia: "Acceso restringido, área controlada",
      seguridadNoche: "Estable, salida con valet recomendada",
      mejorMomento: "20:30–22:30 entre semana",
      temporadaAlta: "Jueves con música en vivo y fines de semana",
      temporadaBaja: "Martes y miércoles temprano",
      nota: "Variación de precio observada por noche del evento",
    },
  },
  {
    id: "6",
    city: "juarez",
    name: "Museo de la Revolución",
    category: "turistico",
    categoryLabel: "Museo y cultura",
    budget: "bajo",
    safety: "segura",
    description:
      "Museo dedicado a la historia de la frontera. Exposiciones permanentes y temporales.",
    image: museumImg,
    area: "Centro Histórico, Cd. Juárez",
    position: { x: 32, y: 46 },
    coords: { lat: 31.7414, lng: -106.4862 },
    bestTime: "dia",
    insight: {
      precioLocal: "$30–50 MXN entrada general",
      precioVisitante: "hasta $120 MXN con visitas guiadas externas",
      comoActuar: [
        "Comprar boleto en taquilla oficial",
        "Solicitar guía interno si está disponible",
      ],
      seguridadDia: "Zona céntrica con afluencia estable",
      seguridadNoche: "Cierra al anochecer, zona menos transitada después",
      mejorMomento: "10:00–12:30 entre semana",
      temporadaAlta: "Domingos con entrada reducida",
      temporadaBaja: "Martes y miércoles por la mañana",
      nota: "Datos consistentes con horarios oficiales",
    },
  },

  // ─────────────────────────────────────────────
  // Experiencia cercana a Ciudad Juárez
  // ─────────────────────────────────────────────
  {
    id: "jz-samalayuca",
    city: "juarez",
    name: "Dunas de Samalayuca",
    category: "turistico",
    categoryLabel: "Paisaje natural · dunas",
    budget: "bajo",
    safety: "semi",
    description:
      "Extensa zona de dunas de arena fina al sur de Ciudad Juárez. Paisaje desértico protegido, ideal para sandboard, recorridos en vehículos todoterreno y atardeceres.",
    image: dunasImg,
    area: "Samalayuca, Chihuahua",
    position: { x: 70, y: 86 },
    coords: { lat: 31.3372, lng: -106.4969 },
    activities: [
      "Sandboard sobre las dunas",
      "Caminatas y fotografía de paisaje",
      "Recorridos en vehículos todoterreno",
      "Cata de vino regional al atardecer",
    ],
    recommended: true,
    bestTime: "ambos",
    insight: {
      precioLocal: "Acceso libre · $300–500 MXN tour local",
      precioVisitante: "hasta $1,200 MXN con tour contratado en hotel",
      comoActuar: [
        "Contratar guía o tour en Samalayuca, no en hotel",
        "Llevar agua suficiente (mínimo 2 L por persona)",
        "Evitar alejarse del grupo en zonas amplias sin guía",
      ],
      seguridadDia: "Zona abierta, recomendable ir acompañado y con guía",
      seguridadNoche: "No recomendado sin tour organizado",
      mejorMomento: "Atardecer o temprano por la mañana",
      temporadaAlta: "Octubre a marzo (clima templado)",
      temporadaBaja: "Junio a agosto (calor extremo al mediodía)",
      nota: "Condiciones variables según clima y temporada",
    },
  },

  // ─────────────────────────────────────────────
  // Real de Catorce, San Luis Potosí
  // ─────────────────────────────────────────────
  {
    id: "rc1",
    city: "real",
    name: "Mesón de la Abundancia",
    category: "comida",
    categoryLabel: "Cocina del altiplano",
    budget: "medio",
    safety: "segura",
    description:
      "Cocina regional en construcción de piedra restaurada. Gorditas, asado y vinos del estado.",
    image: restaurantImg,
    area: "Calle Lanzagorta",
    position: { x: 38, y: 42 },
    bestTime: "ambos",
    insight: {
      precioLocal: "$140–220 MXN por plato fuerte",
      precioVisitante: "hasta $380 MXN con sugerencias del mesero",
      comoActuar: [
        "Pedir el menú escrito y confirmar precios",
        "Preguntar si el cubierto tiene cargo extra",
        "Revisar la cuenta antes de pagar",
      ],
      seguridadDia: "Calle peatonal, alta afluencia",
      seguridadNoche: "Tranquila hasta 22:00, poco alumbrado después",
      mejorMomento: "13:30–15:00 entre semana",
      temporadaAlta: "Semana Santa y octubre (peregrinación)",
      temporadaBaja: "Martes a jueves fuera de festividades",
      nota: "Patrones consistentes en temporadas recientes",
    },
  },
  {
    id: "rc2",
    city: "real",
    name: "Café Azoteas",
    category: "desayuno",
    categoryLabel: "Café de altura",
    budget: "bajo",
    safety: "segura",
    description:
      "Café con terraza sobre tejados del pueblo. Pan de pulque y café de olla.",
    image: cafeImg,
    area: "Centro",
    position: { x: 45, y: 38 },
    bestTime: "dia",
    insight: {
      precioLocal: "$50–90 MXN café + pan",
      precioVisitante: "hasta $180 MXN con combos no listados",
      comoActuar: [
        "Pedir la pizarra de precios visible",
        "Confirmar si la terraza tiene consumo mínimo",
      ],
      seguridadDia: "Acceso por escaleras, ambiente tranquilo",
      seguridadNoche: "Cierra al atardecer",
      mejorMomento: "8:00–10:30 con luz suave",
      temporadaAlta: "Fines de semana largos",
      temporadaBaja: "Lunes y martes por la mañana",
      nota: "Datos consistentes en múltiples visitas",
    },
  },
  {
    id: "rc3",
    city: "real",
    name: "Willys a Estación 14",
    category: "transporte",
    categoryLabel: "Jeep Willys compartido",
    budget: "bajo",
    safety: "semi",
    description:
      "Jeeps tradicionales que conectan Real con pueblos fantasma y miradores del altiplano.",
    image: museumImg,
    area: "Plaza principal",
    position: { x: 40, y: 50 },
    bestTime: "dia",
    insight: {
      precioLocal: "$80–120 MXN por persona viaje redondo",
      precioVisitante: "hasta $250 MXN si se contrata como tour cerrado",
      comoActuar: [
        "Tomar el jeep en la base oficial de la plaza",
        "Confirmar precio por persona, no por vehículo",
        "Acordar hora de regreso con el conductor",
      ],
      seguridadDia: "Recorrido frecuente, choferes identificados",
      seguridadNoche: "Servicio limitado tras el atardecer",
      mejorMomento: "9:00–11:00 antes del calor",
      temporadaAlta: "Octubre, Semana Santa y puentes",
      temporadaBaja: "Entre semana fuera de festividades",
      nota: "Tarifa base verificada con base de operadores",
    },
  },
  {
    id: "rc4",
    city: "real",
    name: "Túnel Ogarrio",
    category: "turistico",
    categoryLabel: "Acceso histórico",
    budget: "bajo",
    safety: "segura",
    description:
      "Único acceso vehicular al pueblo. Túnel minero de 2.3 km con paso controlado por horarios.",
    image: museumImg,
    area: "Entrada poniente",
    position: { x: 18, y: 55 },
    bestTime: "dia",
    insight: {
      precioLocal: "$30 MXN por vehículo (cuota fija)",
      precioVisitante: "hasta $100 MXN si se contrata transporte externo",
      comoActuar: [
        "Respetar el sentido de circulación por horarios",
        "Llegar 15 minutos antes del cambio de sentido",
      ],
      seguridadDia: "Paso regulado, alta visibilidad",
      seguridadNoche: "Cierre nocturno, sin paso libre",
      mejorMomento: "Antes de las 11:00 para evitar fila",
      temporadaAlta: "Festividad de San Francisco (octubre)",
      temporadaBaja: "Entre semana fuera de festividades",
      nota: "Horarios consistentes con operación oficial",
    },
  },
  {
    id: "rc5",
    city: "real",
    name: "Mirador del Quemado",
    category: "turistico",
    categoryLabel: "Mirador del altiplano",
    budget: "bajo",
    safety: "segura",
    description:
      "Punto alto con vista del valle y los pueblos fantasma. Acceso a pie o en jeep.",
    image: hotelImg,
    area: "Cerro del Quemado",
    position: { x: 65, y: 30 },
    bestTime: "dia",
    insight: {
      precioLocal: "Acceso libre, $40–80 MXN guía local",
      precioVisitante: "hasta $200 MXN con guía contratado en plaza",
      comoActuar: [
        "Subir antes de mediodía por el sol",
        "Llevar agua y calzado cerrado",
        "Acordar el costo del guía antes de subir",
      ],
      seguridadDia: "Sendero marcado, afluencia constante",
      seguridadNoche: "No recomendado, sin alumbrado",
      mejorMomento: "7:00–10:00 con luz suave",
      temporadaAlta: "Equinoccios y luna llena",
      temporadaBaja: "Martes y miércoles por la mañana",
      nota: "Patrones observados en visitas recientes",
    },
  },
];

export const safetyZones = [
  { id: "z1", x: 35, y: 40, r: 22, level: "segura" as Safety, label: "Pronaf · zona segura" },
  { id: "z2", x: 60, y: 30, r: 18, level: "segura" as Safety, label: "Campos Elíseos · zona segura" },
  { id: "z3", x: 28, y: 55, r: 16, level: "semi" as Safety, label: "Centro · variación de precios" },
  { id: "z4", x: 55, y: 62, r: 18, level: "semi" as Safety, label: "Av. Tecnológico · alta afluencia nocturna" },
  { id: "z5", x: 78, y: 70, r: 14, level: "insegura" as Safety, label: "Periférico Sur · baja afluencia" },
  { id: "z6", x: 15, y: 75, r: 12, level: "insegura" as Safety, label: "Anapra · baja afluencia" },
];

export const categories: { id: Category; label: string; icon: string }[] = [
  { id: "desayuno", label: "Desayuno", icon: "☕" },
  { id: "comida", label: "Comida", icon: "🍽️" },
  { id: "cena", label: "Cena", icon: "🌙" },
  { id: "hospedaje", label: "Hospedaje", icon: "🏨" },
  { id: "turistico", label: "Cultural", icon: "🏛️" },
  { id: "entretenimiento", label: "Entretenimiento", icon: "🎶" },
  { id: "transporte", label: "Transporte", icon: "🚙" },
];

export const budgetLabel: Record<Budget, string> = {
  bajo: "Bajo presupuesto",
  medio: "Presupuesto medio",
  alto: "Alto presupuesto",
};

export const safetyLabel: Record<Safety, string> = {
  segura: "Zona segura",
  semi: "Variación de precios",
  insegura: "Baja afluencia",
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

/** Reference coordinates per city (used for proximity-aware recommendations) */
export const cityCenter: Record<City, { lat: number; lng: number }> = {
  juarez: { lat: 31.6904, lng: -106.4245 },
  real: { lat: 23.6843, lng: -100.8856 },
};

/** Haversine distance in kilometers between two lat/lng points */
export function distanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.sqrt(h));
}
