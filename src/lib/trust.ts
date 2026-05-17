// Be Local — Recomendaciones basadas en confianza local.
// Seed estática: usuarios locales con 100+ XP que recomiendan cada lugar.

export interface TrustedRecommender {
  firstName: string;
  lastName: string;
  xp: number;
}

const POOL: TrustedRecommender[] = [
  { firstName: "Sofía", lastName: "Ramírez", xp: 320 },
  { firstName: "Mateo", lastName: "Hernández", xp: 410 },
  { firstName: "Camila", lastName: "Ortega", xp: 185 },
  { firstName: "Diego", lastName: "Salas", xp: 245 },
  { firstName: "Valentina", lastName: "Cárdenas", xp: 560 },
  { firstName: "Andrés", lastName: "Lujan", xp: 130 },
  { firstName: "Renata", lastName: "Solís", xp: 295 },
  { firstName: "Iván", lastName: "Mendoza", xp: 700 },
  { firstName: "Lucía", lastName: "Beltrán", xp: 165 },
  { firstName: "Bruno", lastName: "Quintana", xp: 210 },
  { firstName: "Paola", lastName: "Vega", xp: 480 },
  { firstName: "Emiliano", lastName: "Tapia", xp: 145 },
];

function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

/** Devuelve recomendadores locales (XP ≥ 100) para un lugar dado. */
export function trustedFor(placeId: string): TrustedRecommender[] {
  const seed = hash(placeId);
  const count = 2 + (seed % 4); // 2–5 recomendadores
  const list: TrustedRecommender[] = [];
  for (let i = 0; i < count; i++) {
    list.push(POOL[(seed + i * 7) % POOL.length]);
  }
  return list.filter((u) => u.xp >= 100);
}
