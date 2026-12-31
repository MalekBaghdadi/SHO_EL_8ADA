// Turns scripts/recipes.txt into src/data/recipes.json and works out the
// macros per serving from USDA figures (scripts/nutrition.json, raw weights).
// Also writes src/data/foods.json, the names and units the shopping list uses.
import { readFileSync, writeFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const foods = JSON.parse(read("./nutrition.json"));
const fail = (line, why) => {
  throw new Error(`recipes.txt line ${line + 1}: ${why}`);
};

const FRACTIONS = { "1/4": 0.25, "1/2": 0.5, "3/4": 0.75 };
const recipes = {};
const used = new Set();
let current;

read("./recipes.txt").split("\n").forEach((raw, i) => {
  const line = raw.trim();
  if (!line || line.startsWith("#")) return;

  if (line.startsWith("== ")) {
    const [id, serves, minutes] = line.slice(3).split("|").map((s) => s.trim());
    if (recipes[id]) fail(i, `${id} appears twice`);
    if (!(Number(serves) > 0) || !(Number(minutes) > 0)) fail(i, "needs servings and minutes");
    current = { serves: Number(serves), minutes: Number(minutes), ingredients: [], steps: [], sum: {} };
    recipes[id] = current;
    return;
  }
  if (!current) fail(i, "text before the first recipe");

  if (line.startsWith("pack:")) {
    const [how, days, tip] = line.slice(5).split("|").map((s) => s.trim());
    if (!["cold", "heat", "either"].includes(how)) fail(i, `unknown pack type "${how}"`);
    current.pack = { how, days: Number(days), tip };
    return;
  }
  if (line.startsWith("> ")) {
    current.steps.push(line.slice(2));
    return;
  }
  if (!line.startsWith("- ")) fail(i, "not a pack, ingredient or step line");

  const [amount, name, food] = line.slice(1).split("|").map((s) => s.trim());
  const [, count, unit] = amount.match(/^(\d+\/\d+|[\d.]+)?\s*(.*)$/);
  const qty = count ? (FRACTIONS[count] ?? Number(count)) : undefined;
  const item = { name };
  if (qty) item.qty = qty;
  if (unit) item.unit = unit;

  if (food) {
    const [key, given] = food.split(/\s+/);
    if (!foods[key]) fail(i, `unknown food "${key}"`);
    const grams = given ? Number(given) : unit === "g" ? qty : NaN;
    if (!(grams > 0)) fail(i, "needs grams");
    item.food = key;
    item.grams = grams;
    used.add(key);
    for (const [k, v] of Object.entries(foods[key].per100g)) {
      current.sum[k] = (current.sum[k] ?? 0) + (v * grams) / 100;
    }
  }
  current.ingredients.push(item);
});

for (const r of Object.values(recipes)) {
  const per = (k) => r.sum[k] / r.serves;
  r.macros = {
    kcal: Math.round(per("kcal") / 10) * 10,
    protein: Math.round(per("protein")),
    carbs: Math.round(per("carbs")),
    fat: Math.round(per("fat")),
    fiber: Math.round(per("fiber")),
  };
  delete r.sum;
}

writeFileSync(new URL("../src/data/recipes.json", import.meta.url), JSON.stringify(recipes, null, 1) + "\n");

const shop = Object.fromEntries(
  Object.entries(foods)
    .filter(([key]) => used.has(key))
    .map(([key, { label, aisle, each, unit }]) => [key, { label, aisle, each, unit }]),
);
writeFileSync(new URL("../src/data/foods.json", import.meta.url), JSON.stringify(shop, null, 1) + "\n");

for (const [id, { macros: m, pack, minutes }] of Object.entries(recipes)) {
  const share = Math.round((m.protein * 400) / m.kcal);
  console.log(
    id.padEnd(28),
    `${m.kcal} kcal`.padEnd(9),
    `P${m.protein} C${m.carbs} F${m.fat}`.padEnd(14),
    `${share}% protein`.padEnd(13),
    `${minutes} min`.padEnd(7),
    pack ? `${pack.how}, ${pack.days}d` : "",
  );
}
console.log(Object.keys(recipes).length, "recipes");
