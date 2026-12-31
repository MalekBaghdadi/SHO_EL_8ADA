import { useDeferredValue, useMemo, useState } from "react";
import { dishes } from "../data/dishes";
import { matches } from "../lib/engine";
import { recipeOf } from "../lib/recipes";
import { searchScore } from "../lib/search";
import type { Dish, Filters } from "../types";
import { EMPTY_FILTERS } from "../types";
import DishGrid from "./DishGrid";
import { SearchIcon, XIcon } from "./Icons";

type Sort = "menu" | "protein" | "kcal" | "time" | "name";
const SORTS: { value: Sort; label: string }[] = [
  { value: "menu", label: "Menu order" },
  { value: "protein", label: "Most protein" },
  { value: "kcal", label: "Fewest calories" },
  { value: "time", label: "Quickest to cook" },
  { value: "name", label: "A to Z" },
];

// Dishes without numbers go last when sorting by numbers.
const COMPARE: Record<Exclude<Sort, "menu">, (a: Dish, b: Dish) => number> = {
  protein: (a, b) => (recipeOf(b.id)?.macros.protein ?? -1) - (recipeOf(a.id)?.macros.protein ?? -1),
  kcal: (a, b) => (recipeOf(a.id)?.macros.kcal ?? 1e6) - (recipeOf(b.id)?.macros.kcal ?? 1e6),
  time: (a, b) => (recipeOf(a.id)?.minutes ?? 1e6) - (recipeOf(b.id)?.minutes ?? 1e6),
  name: (a, b) => a.id.localeCompare(b.id),
};

interface Props {
  filters: Filters;
  onFilters: (f: Filters) => void;
  favorites: string[];
  onToggleFav: (id: string) => void;
  onOpen: (d: Dish) => void;
}

export default function Browse({ filters, onFilters, favorites, onToggleFav, onOpen }: Props) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("menu");
  const deferred = useDeferredValue(query);

  const list = useMemo(() => {
    const found = dishes
      .filter((d) => matches(d, filters))
      .map((d) => ({ d, score: searchScore(d, deferred) }))
      .filter((x) => x.score > 0);
    if (sort !== "menu") found.sort((a, b) => COMPARE[sort](a.d, b.d));
    else if (deferred.trim()) found.sort((a, b) => b.score - a.score);
    return found.map((x) => x.d);
  }, [filters, deferred, sort]);

  // Nothing in this mode, but maybe it exists elsewhere in the app.
  const elsewhere = useMemo(() => (list.length || !deferred.trim() ? 0 : dishes.filter((d) => searchScore(d, deferred) > 0).length), [list, deferred]);

  return (
    <div className="browse">
      <h1 className="sr-only">Browse dishes</h1>
      <div className="search">
        <SearchIcon size={20} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="7ommos, chicken, عدس…"
          aria-label="Search dishes and ingredients"
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
        />
        {query && (
          <button className="icon-btn" onClick={() => setQuery("")} aria-label="Clear search">
            <XIcon size={18} />
          </button>
        )}
      </div>

      <div className="browse-head">
        <p aria-live="polite">{list.length === 1 ? "1 dish" : `${list.length} dishes`}</p>
        <label>
          <span className="sr-only">Sort by</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {list.length ? (
        <DishGrid dishes={list} favorites={favorites} onOpen={onOpen} onToggleFav={onToggleFav} />
      ) : (
        <div className="empty">
          <h2>Nothing here</h2>
          <p>{elsewhere ? `“${query.trim()}” is in the app, just not with these filters.` : "Try another spelling, or an ingredient like chickpeas or salmon."}</p>
          <button
            className="btn primary"
            onClick={() => {
              onFilters(EMPTY_FILTERS);
              if (!elsewhere) setQuery("");
            }}
          >
            {elsewhere ? `Show ${elsewhere} in everything` : "Show all dishes"}
          </button>
        </div>
      )}
    </div>
  );
}
