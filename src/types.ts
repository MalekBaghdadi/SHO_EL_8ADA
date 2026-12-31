export type Meal = "breakfast" | "lunch" | "dinner" | "dessert";
export type Protein = "chicken" | "meat" | "fish" | "veggie";
export type Source = "home" | "out";
export type Mood = "light" | "heavy" | "comfort" | "healthy" | "quick" | "sweet" | "spicy" | "fresh";

/** What you are deciding for. Each mode narrows the dishes and swaps the filters. */
export type Mode = "all" | "work" | "gym";

/** One-tap filters used by the work and gym modes. They read the recipe, not the mood tags. */
export type Quick = "cold" | "fast" | "keeps" | "protein" | "lowcal" | "pack" | "breakfast";

export interface Dish {
  id: string;
  name: string;
  nameAr: string;
  blurb: string;
  origin: string;
  meals: Meal[];
  protein: Protein[];
  source: Source[];
  moods: Mood[];
}

export interface Filters {
  mode: Mode;
  meal: Meal | null;
  protein: Protein[];
  source: Source | null;
  moods: Mood[];
  quick: Quick[];
}

export const EMPTY_FILTERS: Filters = { mode: "all", meal: null, protein: [], source: null, moods: [], quick: [] };

export interface HistoryEntry {
  id: string;
  at: number;
}

export interface Ingredient {
  name: string;
  qty?: number;
  unit?: string;
  /** Key into foods.json. Missing for spices and "to taste" items, which are not counted. */
  food?: string;
  grams?: number;
}

export interface Macros {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface Pack {
  how: "cold" | "heat" | "either";
  days: number;
  tip: string;
}

export interface Recipe {
  serves: number;
  minutes: number;
  ingredients: Ingredient[];
  steps: string[];
  macros: Macros; // per serving
  pack?: Pack;
}

/** Which dish goes on Monday to Friday. */
export interface WeekPlan {
  days: (string | null)[];
  people: number;
  style: "batch" | "daily";
  gymOnly: boolean;
  bought: string[];
}

export const EMPTY_WEEK: WeekPlan = {
  days: [null, null, null, null, null],
  people: 1,
  style: "batch",
  gymOnly: false,
  bought: [],
};
