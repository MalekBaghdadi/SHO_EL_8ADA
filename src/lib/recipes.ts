import table from "../data/recipes.json";
import type { Dish, Pack, Recipe } from "../types";

const recipes = table as unknown as Record<string, Recipe>;

export const recipeOf = (id: string): Recipe | undefined => recipes[id];

/** Fits a lunch box: has packing notes and is eaten at lunch. */
export const isWorkLunch = (d: Dish) => !!recipes[d.id]?.pack && d.meals.includes("lunch");

export const GYM_MAX_KCAL = 600;
export const GYM_MIN_PROTEIN = 25;

/** At least 25 g of protein, making up a quarter of the calories, in 600 kcal or less. */
export function isGymMeal(d: Dish): boolean {
  const m = recipes[d.id]?.macros;
  return !!m && m.kcal <= GYM_MAX_KCAL && m.protein >= GYM_MIN_PROTEIN && (m.protein * 4) / m.kcal >= 0.25;
}

export const packLabel = (p: Pack) =>
  p.how === "cold" ? "Eat cold" : p.how === "heat" ? "Needs a microwave" : "Good cold or warm";

const NICE: [number, string][] = [
  [0, ""],
  [0.25, "¼"],
  [0.33, "⅓"],
  [0.5, "½"],
  [0.67, "⅔"],
  [0.75, "¾"],
  [1, ""],
];

/** 1.5 → "1½", 340 → "340". Big numbers are rounded to 5 so scaled recipes stay readable. */
export function formatQty(n: number): string {
  if (n >= 20) return String(Math.round(n / 5) * 5);
  const whole = Math.floor(n);
  const rest = n - whole;
  const [value, glyph] = NICE.reduce((best, x) => (Math.abs(x[0] - rest) < Math.abs(best[0] - rest) ? x : best));
  const base = value === 1 ? whole + 1 : whole;
  if (!base && !glyph) return "¼";
  return `${base || ""}${glyph}`;
}

const PLURAL: Record<string, string> = { can: "cans", clove: "cloves", slice: "slices", head: "heads" };
const SINGULAR = Object.fromEntries(Object.entries(PLURAL).map(([one, many]) => [many, one]));

export function unitFor(unit: string, qty: number): string {
  const one = SINGULAR[unit] ?? unit;
  return qty > 1 ? (PLURAL[one] ?? one) : one;
}

export function amount(qty: number | undefined, unit: string | undefined, factor = 1): string {
  if (qty === undefined) return "";
  const n = qty * factor;
  return unit ? `${formatQty(n)} ${unitFor(unit, n)}` : formatQty(n);
}
