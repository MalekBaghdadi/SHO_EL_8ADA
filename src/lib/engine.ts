import type { Dish, Filters, HistoryEntry, Quick } from "../types";
import { isGymMeal, isWorkLunch, recipeOf } from "./recipes";

/** Learned preferences: feature key ("mood:spicy", "protein:fish", "origin:Italian") → score. */
export type Taste = Record<string, number>;

const DAY = 24 * 60 * 60 * 1000;
const TASTE_LIMIT = 4;

const QUICK: Record<Exclude<Quick, "breakfast">, (d: Dish) => boolean> = {
  cold: (d) => {
    const how = recipeOf(d.id)?.pack?.how;
    return how === "cold" || how === "either";
  },
  fast: (d) => (recipeOf(d.id)?.minutes ?? Infinity) <= 25,
  keeps: (d) => (recipeOf(d.id)?.pack?.days ?? 0) >= 3,
  protein: (d) => (recipeOf(d.id)?.macros.protein ?? 0) >= 40,
  lowcal: (d) => (recipeOf(d.id)?.macros.kcal ?? Infinity) <= 450,
  pack: (d) => !!recipeOf(d.id)?.pack,
};

export function matches(d: Dish, f: Filters): boolean {
  if (f.protein.length && !d.protein.some((p) => f.protein.includes(p))) return false;

  if (f.mode === "all") {
    if (f.meal && !d.meals.includes(f.meal)) return false;
    if (f.source && !d.source.includes(f.source)) return false;
    if (f.moods.length && !d.moods.some((m) => f.moods.includes(m))) return false;
    return true;
  }

  const breakfast = f.quick.includes("breakfast");
  if (breakfast && !d.meals.includes("breakfast")) return false;
  if (f.mode === "work" && !(breakfast ? recipeOf(d.id)?.pack : isWorkLunch(d))) return false;
  if (f.mode === "gym" && !isGymMeal(d)) return false;
  return f.quick.every((q) => q === "breakfast" || QUICK[q](d));
}

export function activeFilterCount(f: Filters): number {
  const shared = f.protein.length;
  return f.mode === "all" ? shared + (f.meal ? 1 : 0) + (f.source ? 1 : 0) + f.moods.length : shared + f.quick.length;
}

const features = (d: Dish) => [
  ...d.moods.map((m) => "mood:" + m),
  ...d.protein.map((p) => "protein:" + p),
  "origin:" + d.origin,
];

/** Nudge the taste profile after a swipe. Small steps so a few skips don't hide whole categories. */
export function learn(taste: Taste, d: Dish, liked: boolean): Taste {
  const next = { ...taste };
  const step = liked ? 0.35 : -0.2;
  for (const k of features(d)) {
    next[k] = Math.max(-TASTE_LIMIT, Math.min(TASTE_LIMIT, (next[k] ?? 0) + step));
  }
  return next;
}

function weight(d: Dish, f: Filters, taste: Taste, favorites: Set<string>, recent: Map<string, number>, now: number) {
  const feats = features(d);
  const t = feats.reduce((s, k) => s + (taste[k] ?? 0), 0) / feats.length;
  let w = Math.exp(t * 0.6);
  // More selected moods matched → better fit.
  if (f.mode === "all" && f.moods.length) w *= 1 + 0.5 * d.moods.filter((m) => f.moods.includes(m)).length;
  if (favorites.has(d.id)) w *= 1.4;
  const last = recent.get(d.id);
  if (last !== undefined) {
    const days = (now - last) / DAY;
    if (days < 7) w *= 0.15 + 0.85 * (days / 7); // ate it recently → less likely
  }
  return w;
}

export interface Preferences {
  taste: Taste;
  favorites: string[];
  history: HistoryEntry[];
}

/** Weighted random order (Efraimidis–Spirakis): heavier dishes tend to come first, but nothing is fixed. */
export function buildDeck(
  dishes: Dish[],
  f: Filters,
  opts: Preferences & { exclude: Set<string>; now?: number },
): Dish[] {
  const now = opts.now ?? Date.now();
  const fav = new Set(opts.favorites);
  const recent = new Map<string, number>();
  for (const h of opts.history) if (!recent.has(h.id)) recent.set(h.id, h.at);
  return dishes
    .filter((d) => matches(d, f) && !opts.exclude.has(d.id))
    .map((d) => ({ d, key: Math.pow(Math.random(), 1 / weight(d, f, opts.taste, fav, recent, now)) }))
    .sort((a, b) => b.key - a.key)
    .map((x) => x.d);
}
