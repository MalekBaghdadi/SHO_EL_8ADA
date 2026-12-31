import { useState } from "react";
import { amount, packLabel } from "../lib/recipes";
import type { Macros, Recipe } from "../types";
import { FridgeIcon, HeatIcon, MinusIcon, PlusIcon } from "./Icons";

export function MacroBar({ macros: m }: { macros: Macros }) {
  const parts = [
    { key: "protein", label: "Protein", grams: m.protein, kcal: m.protein * 4 },
    { key: "carbs", label: "Carbs", grams: m.carbs, kcal: m.carbs * 4 },
    { key: "fat", label: "Fat", grams: m.fat, kcal: m.fat * 9 },
  ];
  return (
    <section className="macros" aria-label="Nutrition per serving">
      <p className="kcal">
        <b>{m.kcal}</b> kcal <span>per serving</span>
      </p>
      <div className="macro-bar" aria-hidden>
        {parts.map((p) => (
          <i key={p.key} className={p.key} style={{ flexGrow: p.kcal }} />
        ))}
      </div>
      <dl>
        {parts.map((p) => (
          <div key={p.key} className={p.key}>
            <dt>{p.label}</dt>
            <dd>{p.grams} g</dd>
          </div>
        ))}
        <div>
          <dt>Fiber</dt>
          <dd>{m.fiber} g</dd>
        </div>
      </dl>
    </section>
  );
}

export function Stepper({ value, onChange, label, max = 12 }: { value: number; onChange: (n: number) => void; label: (n: number) => string; max?: number }) {
  return (
    <div className="stepper">
      <button onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Fewer">
        <MinusIcon size={18} />
      </button>
      <span aria-live="polite">{label(value)}</span>
      <button onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="More">
        <PlusIcon size={18} />
      </button>
    </div>
  );
}

export default function RecipeBody({ recipe }: { recipe: Recipe }) {
  const [serves, setServes] = useState(recipe.serves);
  const factor = serves / recipe.serves;
  const { pack } = recipe;

  return (
    <>
      <MacroBar macros={recipe.macros} />

      {pack && (
        <section className="pack">
          {pack.how === "cold" ? <FridgeIcon size={26} /> : <HeatIcon size={26} />}
          <p>
            <b>
              {packLabel(pack)}. Keeps {pack.days} {pack.days === 1 ? "day" : "days"} in the fridge.
            </b>{" "}
            {pack.tip}
          </p>
        </section>
      )}

      <section>
        <div className="section-head">
          <h2>Ingredients</h2>
          <Stepper value={serves} onChange={setServes} label={(n) => (n === 1 ? "1 serving" : `${n} servings`)} />
        </div>
        <ul className="ingredients">
          {recipe.ingredients.map((i) => (
            <li key={i.name}>
              <b>{amount(i.qty, i.unit, factor)}</b>
              <span>{i.qty === undefined ? i.name[0].toUpperCase() + i.name.slice(1) : i.name}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Method</h2>
        <ol className="steps">
          {recipe.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>
    </>
  );
}
