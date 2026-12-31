import foodTable from "../data/foods.json";
import { dishById, dishes } from "../data/dishes";
import type { Dish, WeekPlan } from "../types";
import { EMPTY_FILTERS } from "../types";
import { buildDeck, type Preferences } from "./engine";
import { formatQty, isGymMeal, recipeOf, unitFor } from "./recipes";

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

interface Food {
  label: string;
  aisle: Aisle;
  each?: number;
  unit?: string;
}
type Aisle = "produce" | "meat" | "fish" | "dairy" | "bakery" | "frozen" | "pantry";
const foods = foodTable as Record<string, Food>;

const AISLES: { key: Aisle; label: string }[] = [
  { key: "produce", label: "Fruit, vegetables and herbs" },
  { key: "meat", label: "Meat and chicken" },
  { key: "fish", label: "Fish" },
  { key: "dairy", label: "Dairy, eggs and fridge" },
  { key: "bakery", label: "Bread" },
  { key: "frozen", label: "Frozen" },
  { key: "pantry", label: "Cupboard" },
];

/** Fill Monday to Friday. "batch" cooks twice: one dish for three days, another for two. */
export function planWeek(plan: WeekPlan, prefs: Preferences): WeekPlan {
  const ranked = buildDeck(dishes, { ...EMPTY_FILTERS, mode: "work" }, { ...prefs, exclude: new Set() }).filter(
    (d) => !plan.gymOnly || isGymMeal(d),
  );
  const keeps = (d: Dish) => recipeOf(d.id)!.pack!.days;
  const fresh = ranked.filter((d) => !plan.days.includes(d.id));
  const pool = fresh.length >= 8 ? fresh : ranked;

  let days: (string | null)[];
  if (plan.style === "batch") {
    const first = pool.find((d) => keeps(d) >= 3)!;
    const rest = pool.filter((d) => d !== first && keeps(d) >= 2);
    const second = rest.find((d) => d.protein[0] !== first.protein[0]) ?? rest[0];
    days = [first.id, first.id, first.id, second.id, second.id];
  } else {
    const picked: Dish[] = [];
    while (picked.length < 5) {
      const left = pool.filter((d) => !picked.includes(d));
      const prev = picked.at(-1);
      picked.push(left.find((d) => d.protein[0] !== prev?.protein[0]) ?? left[0]);
    }
    days = picked.map((d) => d.id);
  }
  return { ...plan, days, bought: [] };
}

export interface DayNote {
  text: string;
  warn?: boolean;
}

/** "Cook Sunday evening" on the first day of a run, "from the fridge" after it, and a nudge when it won't last. */
export function dayNotes(days: (string | null)[]): (DayNote | null)[] {
  let start = 0;
  return days.map((id, i) => {
    if (!id) return null;
    if (i === 0 || days[i - 1] !== id) start = i;
    if (i === start) return { text: `Cook ${i === 0 ? "Sunday" : DAYS[i - 1]} evening` };
    const keeps = recipeOf(id)?.pack?.days ?? 1;
    // Cooked the evening before `start`, so this box is i - start + 1 days old.
    if (i - start + 1 > keeps) return { text: `Keeps ${keeps} ${keeps === 1 ? "day" : "days"}, so cook again`, warn: true };
    return { text: "From the fridge" };
  });
}

export function weekAverage(days: (string | null)[]) {
  const macros = days.map((id) => (id ? recipeOf(id)?.macros : undefined)).filter((m) => !!m);
  if (!macros.length) return null;
  const mean = (k: "kcal" | "protein") => macros.reduce((s, m) => s + m[k], 0) / macros.length;
  return { kcal: Math.round(mean("kcal") / 10) * 10, protein: Math.round(mean("protein")) };
}

export interface ShopItem {
  key: string;
  label: string;
  amount: string;
}
export interface ShopGroup {
  label: string;
  items: ShopItem[];
}

const shopAmount = (food: Food, grams: number) => {
  if (!food.each) return grams >= 1000 ? `${Math.round(grams / 50) / 20} kg` : `${Math.max(5, Math.ceil(grams / 10) * 10)} g`;
  const n = Math.max(1, Math.ceil(grams / food.each - 0.1));
  return food.unit ? `${formatQty(n)} ${unitFor(food.unit, n)}` : String(n);
};

/** Everything the week needs, added up across dishes and grouped the way a shop is laid out. */
export function shoppingList(plan: WeekPlan): { groups: ShopGroup[]; extras: string[] } {
  const grams = new Map<string, number>();
  const extras = new Set<string>();
  for (const id of plan.days) {
    const recipe = id && recipeOf(id);
    if (!recipe) continue;
    const factor = plan.people / recipe.serves;
    for (const i of recipe.ingredients) {
      if (i.food && i.grams) grams.set(i.food, (grams.get(i.food) ?? 0) + i.grams * factor);
      else for (const spice of spices(i.name)) extras.add(spice);
    }
  }
  const groups = AISLES.map(({ key, label }) => ({
    label,
    items: [...grams]
      .filter(([k]) => foods[k].aisle === key)
      .map(([k, g]) => ({ key: k, label: foods[k].label, amount: shopAmount(foods[k], g) }))
      .sort((a, b) => a.label.localeCompare(b.label)),
  })).filter((g) => g.items.length);
  return { groups, extras: [...extras].sort((a, b) => a.localeCompare(b)) };
}

/** "cumin, chili flakes and salt" → ["Cumin", "Chili flakes", "Salt"] */
function spices(text: string): string[] {
  return text
    .replace(/^a pinch of /, "")
    .split(/, | and | or /)
    .map((s) => s.replace(/^(a pinch of|dried|optional) /, "").trim())
    .filter((s) => s && !/^(mixed|to taste|ice cubes)$/.test(s))
    .map((s) => s[0].toUpperCase() + s.slice(1));
}

export function shoppingText(plan: WeekPlan): string {
  const { groups, extras } = shoppingList(plan);
  const menu = DAYS.map((day, i) => {
    const d = plan.days[i] && dishById.get(plan.days[i]);
    return d ? `${day}: ${d.name}` : "";
  }).filter(Boolean);
  const lines = groups.map((g) => [g.label.toUpperCase(), ...g.items.map((x) => `- ${x.label}, ${x.amount}`)].join("\n"));
  if (extras.length) lines.push(`CHECK YOU HAVE\n- ${extras.join(", ")}`);
  return [`Work lunches\n${menu.join("\n")}`, ...lines].join("\n\n");
}

