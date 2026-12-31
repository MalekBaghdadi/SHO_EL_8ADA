import foodTable from "../data/foods.json";
import { dishById, dishes } from "../data/dishes";
import type { Dish, WeekPlan } from "../types";
import { EMPTY_FILTERS } from "../types";
import { buildDeck, type Preferences } from "./engine";
import { LIGHT_KCAL, PROTEINS } from "./labels";
import { formatQty, isGymMeal, isWorkLunch, recipeOf, unitFor } from "./recipes";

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

/** How the dishes are spread over the week, longest run first: 3 dishes → Mon–Tue, Wed–Thu, Fri. */
const RUNS: Record<number, number[]> = { 1: [5], 2: [3, 2], 3: [2, 2, 1], 4: [2, 1, 1, 1], 5: [1, 1, 1, 1, 1] };
export const MEAL_COUNTS = [1, 2, 3, 4, 5];
export const runsFor = (meals: number) => RUNS[meals] ?? RUNS[3];

/** One dish for all five days is cooked twice, so it only has to last three. */
const mustKeep = (run: number) => Math.min(run, 3);
const keeps = (d: Dish) => recipeOf(d.id)?.pack?.days ?? 1;

/** Every work lunch that respects the wizard answers. */
export function lunchesFor(plan: WeekPlan): Dish[] {
  return dishes.filter((d) => {
    if (!isWorkLunch(d) || !d.protein.every((p) => plan.eat.includes(p))) return false;
    const r = recipeOf(d.id)!;
    if (plan.goal === "protein" && !isGymMeal(d)) return false;
    if (plan.goal === "light" && r.macros.kcal > LIGHT_KCAL) return false;
    if (!plan.microwave && r.pack!.how === "heat") return false;
    return plan.maxMinutes === null || r.minutes <= plan.maxMinutes;
  });
}

/** Are there enough lunches, and do they last long enough, for this many different meals? */
export const canPlan = (plan: WeekPlan, lunches = lunchesFor(plan)) =>
  runsFor(plan.meals).every((run, i) => lunches.filter((d) => keeps(d) >= mustKeep(run)).length > i);

/**
 * Pick one dish per run. Dishes in `avoid` come last, and the same protein doesn't
 * follow itself or fill more than two runs unless there is nothing else.
 */
export function pickMeals(plan: WeekPlan, prefs: Preferences, avoid: (string | null)[] = []): string[] {
  const ranked = buildDeck(lunchesFor(plan), { ...EMPTY_FILTERS, mode: "work" }, { ...prefs, exclude: new Set() });
  const pool = [...ranked.filter((d) => !avoid.includes(d.id)), ...ranked.filter((d) => avoid.includes(d.id))];
  const picked: Dish[] = [];
  for (const run of runsFor(plan.meals)) {
    const left = pool.filter((d) => !picked.includes(d) && keeps(d) >= mustKeep(run));
    const main = (d: Dish) => d.protein[0];
    const next =
      left.find((d) => main(d) !== picked.at(-1)?.protein[0] && picked.filter((x) => main(x) === main(d)).length < 2) ??
      left.find((d) => main(d) !== picked.at(-1)?.protein[0]) ??
      left[0];
    if (next) picked.push(next);
  }
  return picked.map((d) => d.id);
}

/** Another dish for run `index`. Ones already turned down come back only when nothing new is left. */
export function swapMeal(plan: WeekPlan, prefs: Preferences, meals: string[], index: number, rejected: string[]): string | null {
  const run = runsFor(plan.meals)[index];
  const options = buildDeck(lunchesFor(plan), { ...EMPTY_FILTERS, mode: "work" }, { ...prefs, exclude: new Set(meals) }).filter((d) => keeps(d) >= mustKeep(run));
  const fresh = options.filter((d) => !rejected.includes(d.id));
  const near = [meals[index - 1], meals[index + 1]].map((id) => id && dishById.get(id)?.protein[0]);
  const pool = fresh.length ? fresh : options;
  return (pool.find((d) => !near.includes(d.protein[0])) ?? pool[0])?.id ?? null;
}

/** "High protein, no microwave", or a shrug when every answer is the widest one. */
export function settingsText(plan: WeekPlan): string {
  const parts: string[] = [];
  if (plan.goal === "protein") parts.push("high protein");
  if (plan.goal === "light") parts.push(`up to ${LIGHT_KCAL} kcal`);
  if (!plan.microwave) parts.push("no microwave");
  if (plan.maxMinutes !== null) parts.push(`${plan.maxMinutes} min or less`);
  if (plan.eat.length < PROTEINS.length) parts.push(PROTEINS.filter((p) => plan.eat.includes(p.value)).map((p) => p.label.toLowerCase()).join(" and ") + " only");
  const text = parts.join(", ");
  return text ? text[0].toUpperCase() + text.slice(1) : "Any kind of lunch";
}

/** ["a", "b"] → ["a", "a", "a", "b", "b"] */
export const spread = (meals: string[]): string[] => meals.flatMap((id, i) => Array<string>(runsFor(meals.length)[i]).fill(id));

/** "Monday to Wednesday" for run `index` of a week with this many dishes. */
export function daySpan(meals: number, index: number): string {
  const runs = runsFor(meals);
  const start = runs.slice(0, index).reduce((s, n) => s + n, 0);
  const last = start + runs[index] - 1;
  if (last === start) return DAYS[start];
  return `${DAYS[start]} ${last === start + 1 ? "and" : "to"} ${DAYS[last]}`;
}

export interface DayNote {
  text: string;
  /** Portions to cook the evening before. Missing when the box is already in the fridge. */
  cook?: number;
}

const evening = (day: number) => `${day === 0 ? "Sunday" : DAYS[day - 1]} evening`;

/** What to do for each lunch. A run longer than the dish keeps is split into even batches. */
export function dayNotes(days: (string | null)[], people = 1): (DayNote | null)[] {
  const notes: (DayNote | null)[] = days.map(() => null);
  for (let start = 0; start < days.length; ) {
    let end = start + 1;
    while (end < days.length && days[end] === days[start]) end++;
    const id = days[start];
    if (id) {
      const length = end - start;
      const batches = Math.ceil(length / (recipeOf(id)?.pack?.days ?? 1));
      let day = start;
      for (let b = 0; b < batches; b++) {
        const size = Math.ceil((length - b) / batches);
        const cook = size * people;
        const what = b > 0 ? "Cook it again" : cook > 1 ? `Cook ${cook} portions` : "Cook it";
        notes[day] = { text: `${what} ${evening(day)}`, cook };
        for (let i = day + 1; i < day + size; i++) notes[i] = { text: "From the fridge" };
        day += size;
      }
    }
    start = end;
  }
  return notes;
}

/** "Sunday, Tuesday and Thursday" for the days in the plan that start with cooking. */
export function cookingEvenings(notes: (DayNote | null)[]): string {
  const names = notes.flatMap((n, i) => (n?.cook ? [i === 0 ? "Sunday" : DAYS[i - 1]] : []));
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : (names[0] ?? "");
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

