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
  /** Additional real photos (gallery). First image is main hero fallback. */
  photos?: string[];
  /** Plan tiers that can see/visit this place. Defaults to all. */
  plans?: Plan[];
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
  // Destinos clave del Estado de Chihuahua
  // ─────────────────────────────────────────────
  {
    id: "chih-catedral",
    city: "juarez",
    name: "Catedral de Chihuahua",
    category: "turistico",
    categoryLabel: "Patrimonio barroco",
    budget: "bajo",
    safety: "segura",
    description:
      "Catedral barroca del siglo XVIII en el corazón de la capital. Plaza de Armas con vida local todo el día.",
    image: museumImg,
    area: "Chihuahua capital",
    position: { x: 50, y: 70 },
    coords: { lat: 28.6353, lng: -106.0889 },
    activities: [
      "Recorrido por el Centro Histórico a pie",
      "Café en los portales de la plaza",
      "Visita al Museo de Arte Sacro (cripta)",
    ],
    recommended: true,
    bestTime: "dia",
    insight: {
      precioLocal: "Acceso libre · museo $20 MXN",
      precioVisitante: "hasta $150 MXN con tour contratado en hotel",
      comoActuar: [
        "Entrar directamente sin intermediarios",
        "Tomar café local en los portales, no en zonas turísticas",
        "Caminar al Palacio de Gobierno (gratis, 4 cuadras)",
      ],
      seguridadDia: "Zona céntrica con vigilancia constante",
      seguridadNoche: "Tranquila hasta 22:00, iluminada",
      mejorMomento: "9:00–11:00 entre semana",
      temporadaAlta: "Diciembre y Semana Santa",
      temporadaBaja: "Lunes y martes por la mañana",
      nota: "Patrones consistentes en visitas recientes",
    },
  },
  {
    id: "chih-creel",
    city: "juarez",
    name: "Creel · Pueblo Mágico",
    category: "turistico",
    categoryLabel: "Sierra Tarahumara",
    budget: "medio",
    safety: "segura",
    description:
      "Pueblo de montaña en la Sierra Tarahumara, puerta de entrada a las Barrancas del Cobre. Cultura rarámuri viva.",
    image: hotelImg,
    area: "Creel, Chihuahua",
    position: { x: 35, y: 78 },
    coords: { lat: 27.7510, lng: -107.6353 },
    activities: [
      "Lago de Arareko y Valle de los Hongos",
      "Cuevas habitadas rarámuris",
      "Ruta a Cusárare y su cascada",
    ],
    recommended: true,
    bestTime: "dia",
    insight: {
      precioLocal: "Tour local $400–700 MXN por día",
      precioVisitante: "hasta $1,800 MXN con paquete de hotel",
      comoActuar: [
        "Contratar guía rarámuri en la plaza, no en agencias externas",
        "Comprar artesanía directo al artesano",
        "Llevar efectivo (cajeros limitados)",
      ],
      seguridadDia: "Pueblo tranquilo, alta afluencia turística",
      seguridadNoche: "Calmado, baja actividad después de 21:00",
      mejorMomento: "Octubre a marzo (clima templado)",
      temporadaAlta: "Diciembre (nieve) y Semana Santa",
      temporadaBaja: "Mayo y septiembre entre semana",
      nota: "Información verificada con operadores locales",
    },
  },
  {
    id: "chih-barrancas",
    city: "juarez",
    name: "Barrancas del Cobre",
    category: "turistico",
    categoryLabel: "Cañón natural · Chepe",
    budget: "alto",
    safety: "segura",
    description:
      "Sistema de cañones más extenso que el Gran Cañón. Tirolesa, teleférico y el tren Chepe Express.",
    image: dunasImg,
    area: "Divisadero, Chihuahua",
    position: { x: 30, y: 82 },
    coords: { lat: 27.5306, lng: -107.8222 },
    activities: [
      "Teleférico sobre el cañón",
      "Tirolesa de 2.5 km (la más larga del mundo)",
      "Tren Chepe Express por la sierra",
      "Mirador de las tres barrancas",
    ],
    recommended: true,
    exclusive: true,
    bestTime: "dia",
    insight: {
      precioLocal: "Parque aventura $600–900 MXN combo",
      precioVisitante: "hasta $2,500 MXN con paquete completo de hotel",
      comoActuar: [
        "Comprar boletos en taquilla del parque, no en línea con sobreprecio",
        "Llegar antes de 10:00 para evitar fila del teleférico",
        "Llevar chamarra (clima cambia rápido)",
      ],
      seguridadDia: "Parque controlado con personal capacitado",
      seguridadNoche: "Cierra al atardecer, hospedarse en Posada Barrancas",
      mejorMomento: "Marzo–mayo y septiembre–noviembre",
      temporadaAlta: "Semana Santa, julio y diciembre",
      temporadaBaja: "Enero y febrero entre semana",
      nota: "Tarifas verificadas con el parque oficial",
    },
  },
  {
    id: "chih-basaseachi",
    city: "juarez",
    name: "Cascada de Basaseachi",
    category: "turistico",
    categoryLabel: "Cascada · 246 m",
    budget: "bajo",
    safety: "semi",
    description:
      "Segunda cascada de caída libre más alta de México. Senderos en parque nacional protegido.",
    image: dunasImg,
    area: "Parque Nacional Basaseachi",
    position: { x: 25, y: 75 },
    coords: { lat: 28.1956, lng: -108.2103 },
    activities: [
      "Sendero al mirador superior (1 hora)",
      "Descenso al pozo de la cascada (3-4 horas)",
      "Camping en zona habilitada",
    ],
    bestTime: "dia",
    insight: {
      precioLocal: "Acceso $40 MXN · guía $300–500 MXN",
      precioVisitante: "hasta $1,000 MXN con tour cerrado",
      comoActuar: [
        "Tomar guía local en la entrada del parque",
        "Llevar agua, no hay venta dentro del sendero",
        "Calzado de montaña obligatorio para descenso",
      ],
      seguridadDia: "Sendero marcado, ir acompañado",
      seguridadNoche: "No recomendado, sin servicios",
      mejorMomento: "Julio–octubre (cascada con mayor caudal)",
      temporadaAlta: "Verano y Semana Santa",
      temporadaBaja: "Enero a marzo (caudal bajo)",
      nota: "Condiciones del sendero según temporada de lluvias",
    },
  },
  {
    id: "chih-paquime",
    city: "juarez",
    name: "Zona Arqueológica de Paquimé",
    category: "turistico",
    categoryLabel: "Patrimonio UNESCO",
    budget: "bajo",
    safety: "segura",
    description:
      "Ciudad de adobe prehispánica, Patrimonio Mundial UNESCO. Museo de las Culturas del Norte adyacente.",
    image: museumImg,
    area: "Casas Grandes, Chihuahua",
    position: { x: 45, y: 30 },
    coords: { lat: 30.3709, lng: -107.9528 },
    activities: [
      "Recorrido a la zona arqueológica",
      "Museo de las Culturas del Norte",
      "Compra de cerámica Mata Ortiz cercana",
    ],
    recommended: true,
    bestTime: "dia",
    insight: {
      precioLocal: "Entrada $90 MXN (INAH)",
      precioVisitante: "hasta $400 MXN con guía contratado en hotel",
      comoActuar: [
        "Llegar temprano para evitar el calor (no hay sombra)",
        "Contratar guía certificado INAH en taquilla",
        "Visitar Mata Ortiz a 30 min para cerámica directa del artesano",
      ],
      seguridadDia: "Zona tranquila con vigilancia INAH",
      seguridadNoche: "Cierra a las 17:00, hospedarse en Nuevo Casas Grandes",
      mejorMomento: "8:00–10:30 antes del calor",
      temporadaAlta: "Octubre a marzo",
      temporadaBaja: "Junio a agosto (calor extremo)",
      nota: "Tarifa oficial INAH verificada",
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

/** Real photos (Wikimedia / Unsplash) for the headline destinations. */
export const placePhotos: Record<string, string[]> = {
  "jz-samalayuca": [
    "https://images.unsplash.com/photo-1547234935-80c7145ec969?w=1200&q=70",
    "https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?w=1200&q=70",
    "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200&q=70",
  ],
  "chih-catedral": [
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Catedral_de_Chihuahua_2.jpg/1200px-Catedral_de_Chihuahua_2.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Plaza_de_Armas_Chihuahua.jpg/1200px-Plaza_de_Armas_Chihuahua.jpg",
  ],
  "chih-creel": [
    "https://images.unsplash.com/photo-1518684079-3c830dcef090?w=1200&q=70",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Lago_Arareko.jpg/1200px-Lago_Arareko.jpg",
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=70",
  ],
  "chih-barrancas": [
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Copper_Canyon_Mexico.jpg/1200px-Copper_Canyon_Mexico.jpg",
    "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200&q=70",
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=70",
  ],
  "chih-basaseachi": [
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Cascada_de_Basaseachi.jpg/1200px-Cascada_de_Basaseachi.jpg",
    "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=1200&q=70",
  ],
  "chih-paquime": [
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Paquime_2.jpg/1200px-Paquime_2.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Paquim%C3%A9.jpg/1200px-Paquim%C3%A9.jpg",
  ],
};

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

/** Bounding box of the State of Chihuahua, Mexico [west, south, east, north] */
export const chihuahuaBounds: [number, number, number, number] = [
  -109.1, 25.5, -103.3, 32.0,
];
export const chihuahuaCenter: { lat: number; lng: number } = {
  lat: 28.6, lng: -106.1,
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
