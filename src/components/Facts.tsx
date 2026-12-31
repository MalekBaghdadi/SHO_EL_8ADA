import { SOURCES, MOODS, labelOf } from "../lib/labels";
import { recipeOf } from "../lib/recipes";
import type { Dish } from "../types";

/** The line under a dish: numbers when it has a recipe here, tags when it does not. */
export default function Facts({ dish, short = false }: { dish: Dish; short?: boolean }) {
  const r = recipeOf(dish.id);
  if (!r) {
    const where = dish.source.length === 2 ? "Home or out" : labelOf(SOURCES, dish.source[0]);
    return (
      <p className="tags">
        {[where, ...dish.moods.slice(0, short ? 1 : 3).map((m) => labelOf(MOODS, m))].map((t) => (
          <span key={t}>{t}</span>
        ))}
      </p>
    );
  }
  return (
    <dl className="facts">
      <div>
        <dt>protein</dt>
        <dd>{r.macros.protein} g</dd>
      </div>
      <div>
        <dt>calories</dt>
        <dd>{r.macros.kcal}</dd>
      </div>
      {!short && (
        <div>
          <dt>to cook</dt>
          <dd>{r.minutes} min</dd>
        </div>
      )}
      {!short && r.pack && (
        <div>
          <dt>in the fridge</dt>
          <dd>
            {r.pack.days} {r.pack.days === 1 ? "day" : "days"}
          </dd>
        </div>
      )}
    </dl>
  );
}
