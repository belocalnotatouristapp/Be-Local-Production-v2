import { create } from "zustand";
import type { Plan, Budget, Category, Safety } from "./data";
import type { CityId } from "./cityThemes";

interface Profile {
  name: string;
  age: string;
  city: string;
  interests: string[];
  photo: string | null;
  xp?: number;
}

interface AppState {
  authed: boolean;
  profile: Profile;
  plan: Plan;
  visited: Set<string>;
  unlockedCities: Set<string>;
  isNight: boolean;
  cityId: CityId;
  modoLocal: boolean;
  filters: {
    budgets: Budget[];
    categories: Category[];
    safety: Safety[];
  };
  setAuthed: (v: boolean) => void;
  updateProfile: (p: Partial<Profile>) => void;
  setPlan: (p: Plan) => void;
  toggleVisited: (id: string) => void;
  unlockCity: (id: string) => void;
  setNight: (v: boolean) => void;
  setCityId: (id: CityId) => void;
  setModoLocal: (v: boolean) => void;
  toggleBudget: (b: Budget) => void;
  toggleCategory: (c: Category) => void;
  toggleSafety: (s: Safety) => void;
  clearFilters: () => void;
}

export const useApp = create<AppState>((set) => ({
  authed: false,
  profile: {
    name: "Sofía Ramírez",
    age: "28",
    city: "Ciudad Juárez",
    interests: ["Gastronomía", "Cultura", "Vida nocturna"],
    photo: null,
  },
  plan: "enjoy",
  visited: new Set(["1", "2"]),
  unlockedCities: new Set(["juarez", "chihuahua"]),
  isNight: false,
  cityId: "juarez",
  modoLocal: false,
  filters: { budgets: [], categories: [], safety: [] },
  setAuthed: (v) => set({ authed: v }),
  updateProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
  setPlan: (p) => set({ plan: p }),
  toggleVisited: (id) =>
    set((s) => {
      const n = new Set(s.visited);
      n.has(id) ? n.delete(id) : n.add(id);
      return { visited: n };
    }),
  unlockCity: (id) =>
    set((s) => {
      if (s.unlockedCities.has(id)) return {};
      const n = new Set(s.unlockedCities);
      n.add(id);
      return { unlockedCities: n };
    }),
  setNight: (v) => set({ isNight: v }),
  setCityId: (id) => set({ cityId: id }),
  setModoLocal: (v) => set({ modoLocal: v }),
  toggleBudget: (b) =>
    set((s) => ({
      filters: {
        ...s.filters,
        budgets: s.filters.budgets.includes(b)
          ? s.filters.budgets.filter((x) => x !== b)
          : [...s.filters.budgets, b],
      },
    })),
  toggleCategory: (c) =>
    set((s) => ({
      filters: {
        ...s.filters,
        categories: s.filters.categories.includes(c)
          ? s.filters.categories.filter((x) => x !== c)
          : [...s.filters.categories, c],
      },
    })),
  toggleSafety: (sf) =>
    set((s) => ({
      filters: {
        ...s.filters,
        safety: s.filters.safety.includes(sf)
          ? s.filters.safety.filter((x) => x !== sf)
          : [...s.filters.safety, sf],
      },
    })),
  clearFilters: () => set({ filters: { budgets: [], categories: [], safety: [] } }),
}));
