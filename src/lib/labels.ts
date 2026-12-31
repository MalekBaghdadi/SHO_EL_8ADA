import type { Goal, Meal, Mode, Mood, Protein, Quick, Source } from "../types";

export const MODES: { value: Mode; label: string; ask: string }[] = [
  { value: "all", label: "Everything", ask: "Sho el 8ada?" },
  { value: "work", label: "Work lunch", ask: "What goes in the box?" },
  { value: "gym", label: "Gym", ask: "High protein, fewer calories" },
];

export const MEALS: { value: Meal; label: string; hint: string }[] = [
  { value: "breakfast", label: "Breakfast", hint: "Terwi2a" },
  { value: "lunch", label: "Lunch", hint: "8ada" },
  { value: "dinner", label: "Dinner", hint: "3asha" },
  { value: "dessert", label: "Dessert", hint: "Shi 7elo" },
];

export const PROTEINS: { value: Protein; label: string }[] = [
  { value: "chicken", label: "Chicken" },
  { value: "meat", label: "Meat" },
  { value: "fish", label: "Fish" },
  { value: "veggie", label: "Veggie" },
];

export const SOURCES: { value: Source; label: string; hint: string }[] = [
  { value: "home", label: "Cook at home", hint: "Tabkha" },
  { value: "out", label: "Order or eat out", hint: "Delivery" },
];

export const MOODS: { value: Mood; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "heavy", label: "Heavy" },
  { value: "comfort", label: "Comfort" },
  { value: "healthy", label: "Healthy" },
  { value: "quick", label: "Quick" },
  { value: "sweet", label: "Sweet" },
  { value: "spicy", label: "Spicy" },
  { value: "fresh", label: "Fresh" },
];

export const LIGHT_KCAL = 450;

export const GOALS: { value: Goal; label: string; hint: string }[] = [
  { value: "any", label: "Anything good", hint: "No limits" },
  { value: "protein", label: "High protein", hint: "25 g or more" },
  { value: "light", label: "Lighter", hint: `${LIGHT_KCAL} kcal or less` },
];

export const TIMES: { value: number | null; label: string }[] = [
  { value: 25, label: "25 min" },
  { value: 45, label: "45 min" },
  { value: null, label: "Any" },
];

const QUICK_LABEL: Record<Quick, string> = {
  cold: "No microwave",
  fast: "25 min or less",
  keeps: "Keeps 3+ days",
  protein: "40 g+ protein",
  lowcal: "Under 450 kcal",
  pack: "Easy to carry",
  breakfast: "Breakfast",
};

export const QUICKS: Record<Exclude<Mode, "all">, { value: Quick; label: string }[]> = {
  work: (["cold", "fast", "keeps", "protein", "lowcal", "breakfast"] as Quick[]).map((value) => ({ value, label: QUICK_LABEL[value] })),
  gym: (["lowcal", "protein", "fast", "pack", "breakfast"] as Quick[]).map((value) => ({ value, label: QUICK_LABEL[value] })),
};

export const labelOf = <T extends string>(list: { value: T; label: string }[], v: T) => list.find((x) => x.value === v)!.label;
