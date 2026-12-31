import { useEffect, useMemo, useRef, useState } from "react";
import { dishById } from "../data/dishes";
import type { Preferences } from "../lib/engine";
import { GOALS, PROTEINS, TIMES } from "../lib/labels";
import { MEAL_COUNTS, canPlan, cookingEvenings, dayNotes, daySpan, lunchesFor, pickMeals, runsFor, spread, swapMeal, weekAverage } from "../lib/week";
import type { WeekPlan } from "../types";
import DishImage from "./DishImage";
import Facts from "./Facts";
import { CheckIcon, DiceIcon, SwapIcon } from "./Icons";
import { Stepper } from "./RecipeBody";
import Sheet from "./Sheet";

const STEPS = ["How many different meals?", "What kind of lunches?", "What do you eat?"];
const RESULT = STEPS.length;

interface Props {
  open: boolean;
  plan: WeekPlan;
  prefs: Preferences;
  onClose: () => void;
  onDone: (p: WeekPlan) => void;
}

/** Three short questions, then a proposed week to tweak. Nothing is saved until "Use this week". */
export default function WeekWizard({ open, plan, prefs, onClose, onDone }: Props) {
  const [draft, setDraft] = useState(plan);
  const [step, setStep] = useState(0);
  const [meals, setMeals] = useState<string[]>([]);
  const [rejected, setRejected] = useState<string[]>([]);
  const top = useRef<HTMLDivElement>(null);

  const lunches = useMemo(() => lunchesFor(draft), [draft]);
  const ready = canPlan(draft, lunches);
  const set = (patch: Partial<WeekPlan>) => setDraft({ ...draft, ...patch });

  useEffect(() => {
    top.current?.closest(".sheet-body")?.scrollTo(0, 0);
  }, [step]);

  const pick = (avoid: string[]) => setMeals(pickMeals(draft, prefs, [...plan.days, ...avoid]));
  const next = () => {
    if (step + 1 === RESULT) {
      setRejected([]);
      pick([]);
    }
    setStep(step + 1);
  };
  const shuffleAll = () => {
    const seen = [...rejected, ...meals];
    setRejected(seen);
    pick(seen);
  };
  const swap = (i: number) => {
    const seen = [...rejected, meals[i]];
    const id = swapMeal(draft, prefs, meals, i, seen);
    if (!id) return;
    setRejected(seen);
    setMeals(meals.map((m, j) => (j === i ? id : m)));
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={STEPS[step] ?? "Your week"}
      footer={
        <>
          {step > 0 && (
            <button className="btn" onClick={() => setStep(step - 1)}>
              Back
            </button>
          )}
          {step < RESULT ? (
            <button className="btn primary" onClick={next} disabled={step === RESULT - 1 && !ready}>
              {step === RESULT - 1 ? "Show my week" : "Next"}
            </button>
          ) : (
            <button className="btn primary" onClick={() => onDone({ ...draft, days: spread(meals), bought: [] })}>
              <CheckIcon size={20} /> Use this week
            </button>
          )}
        </>
      }
    >
      <div ref={top} className="wizard">
        {step < RESULT && (
          <div className="wizard-steps">
            <span className="sr-only" role="status">
              Step {step + 1} of {RESULT}. {STEPS[step]}
            </span>
            {STEPS.map((s, i) => (
              <i key={s} className={i <= step ? "on" : ""} />
            ))}
          </div>
        )}

        {step === 0 && (
          <>
            <div className="counts" role="group" aria-label={STEPS[0]}>
              {MEAL_COUNTS.map((n) => (
                <button key={n} aria-pressed={draft.meals === n} onClick={() => set({ meals: n })}>
                  {n}
                </button>
              ))}
            </div>
            <WeekShape meals={draft.meals} />
          </>
        )}

        {step === 1 && (
          <>
            <div className="options one" role="group" aria-label={STEPS[1]}>
              {GOALS.map((g) => (
                <button key={g.value} className="option" aria-pressed={draft.goal === g.value} onClick={() => set({ goal: g.value })}>
                  {g.label}
                  <small>{g.hint}</small>
                </button>
              ))}
            </div>
            <h3 id="wiz-microwave">Is there a microwave at work?</h3>
            <div className="segmented" role="group" aria-labelledby="wiz-microwave">
              <button aria-pressed={draft.microwave} onClick={() => set({ microwave: true })}>
                Yes
              </button>
              <button aria-pressed={!draft.microwave} onClick={() => set({ microwave: false })}>
                No
              </button>
            </div>
            <h3 id="wiz-time">Longest you want to cook</h3>
            <div className="segmented" role="group" aria-labelledby="wiz-time">
              {TIMES.map((t) => (
                <button key={t.label} aria-pressed={draft.maxMinutes === t.value} onClick={() => set({ maxMinutes: t.value })}>
                  {t.label}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="options" role="group" aria-label={STEPS[2]}>
              {PROTEINS.map((p) => {
                const on = draft.eat.includes(p.value);
                return (
                  <button
                    key={p.value}
                    className="option"
                    aria-pressed={on}
                    onClick={() => set({ eat: on ? draft.eat.filter((x) => x !== p.value) : [...draft.eat, p.value] })}
                  >
                    {p.label}
                    {on && <CheckIcon size={18} />}
                  </button>
                );
              })}
            </div>
            <h3>Cooking for</h3>
            <Stepper value={draft.people} onChange={(people) => set({ people })} label={(n) => (n === 1 ? "1 person" : `${n} people`)} max={8} />
          </>
        )}

        {(step === 1 || step === 2) && (
          <p className={`note ${ready ? "" : "warn"}`} role="status">
            {fitText(draft, lunches.length, ready)}
          </p>
        )}

        {step === RESULT && <Proposal draft={draft} meals={meals} onSwap={swap} onShuffle={shuffleAll} />}
      </div>
    </Sheet>
  );
}

function fitText(draft: WeekPlan, count: number, ready: boolean): string {
  if (!draft.eat.length) return "Pick at least one.";
  if (ready) return count === 1 ? "1 lunch fits." : `${count} lunches fit.`;
  if (!count) return "No lunch fits all of that. Loosen one of your answers.";
  if (count < draft.meals) return `Only ${count} ${count === 1 ? "lunch fits" : "lunches fit"}. Loosen an answer, or go back and pick fewer different meals.`;
  return `${count} lunches fit, but too few of them last in the fridge. Loosen an answer, or go back and pick more different meals.`;
}

/** Monday to Friday as five columns, with one bar per dish, and when you would cook. */
function WeekShape({ meals }: { meals: number }) {
  const runs = runsFor(meals);
  const starts = runs.map((_, i) => runs.slice(0, i).reduce((s, n) => s + n, 0));
  const evenings = meals === 1 ? "Sunday and Wednesday" : cookingEvenings(["", "", "", "", ""].map((_, i) => (starts.includes(i) ? { text: "", cook: 1 } : null)));
  return (
    <>
      <div className="shape" aria-hidden>
        {["Mon", "Tue", "Wed", "Thu", "Fri"].map((d) => (
          <span key={d}>{d}</span>
        ))}
        {runs.map((n, i) => (
          <b key={i} style={{ gridColumn: `span ${n}` }}>
            {i + 1}
          </b>
        ))}
      </div>
      <p className="shape-text" role="status">
        {meals === 1 ? "The same lunch every day." : meals === 5 ? "Something new every day." : `${meals} meals, some days repeat.`} You cook {meals === 5 ? "every evening from Sunday to Thursday" : `on ${evenings} evening`}.
      </p>
    </>
  );
}

function Proposal({ draft, meals, onSwap, onShuffle }: { draft: WeekPlan; meals: string[]; onSwap: (i: number) => void; onShuffle: () => void }) {
  const days = spread(meals);
  const notes = dayNotes(days, draft.people);
  const average = weekAverage(days)!;
  return (
    <>
      <div className="proposal-head">
        <p>
          About {average.kcal} kcal and {average.protein} g of protein a day. You cook on {cookingEvenings(notes)} evening.
        </p>
        <button className="btn small" onClick={onShuffle}>
          <DiceIcon size={18} /> Shuffle all
        </button>
      </div>
      <ol className="days">
        {meals.map((id, i) => {
          const dish = dishById.get(id)!;
          const span = daySpan(meals.length, i);
          return (
            <li key={i}>
              <h3>{span}</h3>
              <div className="day-photo">
                <DishImage dish={dish} />
              </div>
              <div className="day-text">
                <h4>{dish.name}</h4>
                <Facts dish={dish} short />
                <p>{dish.blurb}</p>
              </div>
              <div className="day-actions">
                <button className="icon-btn" onClick={() => onSwap(i)} aria-label={`Swap ${dish.name}`}>
                  <SwapIcon size={20} />
                </button>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
