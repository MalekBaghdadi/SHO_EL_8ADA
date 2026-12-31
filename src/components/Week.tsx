import { useMemo, useState } from "react";
import { dishById, dishes } from "../data/dishes";
import type { Preferences } from "../lib/engine";
import { share } from "../lib/links";
import { isWorkLunch } from "../lib/recipes";
import { searchScore } from "../lib/search";
import { DAYS, canPlan, cookingEvenings, dayNotes, lunchesFor, pickMeals, settingsText, shoppingList, shoppingText, spread, weekAverage } from "../lib/week";
import type { Dish, WeekPlan } from "../types";
import DishImage from "./DishImage";
import Facts from "./Facts";
import { CheckIcon, DiceIcon, PlusIcon, SearchIcon, ShareIcon, SlidersIcon, SwapIcon, UndoIcon, WeekIcon, XIcon } from "./Icons";
import { Stepper } from "./RecipeBody";
import Sheet from "./Sheet";
import WeekWizard from "./WeekWizard";

interface Props {
  plan: WeekPlan;
  onPlan: (p: WeekPlan) => void;
  prefs: Preferences;
  onOpen: (d: Dish) => void;
}

export default function Week({ plan, onPlan, prefs, onOpen }: Props) {
  const [choosing, setChoosing] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  // The number restarts the wizard with fresh answers every time it opens.
  const [wizard, setWizard] = useState({ open: false, run: 0 });
  const [before, setBefore] = useState<WeekPlan | null>(null);
  const notes = dayNotes(plan.days, plan.people);
  const average = weekAverage(plan.days);
  const { groups, extras } = useMemo(() => shoppingList(plan), [plan]);
  const empty = plan.days.every((d) => !d);
  const total = groups.reduce((s, g) => s + g.items.length, 0);
  const bought = groups.flatMap((g) => g.items).filter((i) => plan.bought.includes(i.key)).length;

  const set = (patch: Partial<WeekPlan>) => onPlan({ ...plan, ...patch });
  const openWizard = () => setWizard({ open: true, run: wizard.run + 1 });
  const replace = (next: WeekPlan) => {
    setBefore(empty ? null : plan);
    onPlan(next);
  };
  const shuffle = () => (canPlan(plan) ? replace({ ...plan, days: spread(pickMeals(plan, prefs, plan.days)), bought: [] }) : openWizard());
  const setDay = (i: number, id: string | null) => {
    setBefore(null);
    set({ days: plan.days.map((d, j) => (j === i ? id : d)) });
  };

  const onShare = async () => {
    if (await share(shoppingText(plan))) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="week">
      <section className="week-plan">
        <div className="view-head">
          <h1>Lunch for the week</h1>
          <p>
            {average
              ? `About ${average.kcal} kcal and ${average.protein} g of protein a day. You cook on ${cookingEvenings(notes)} evening.`
              : "Answer three quick questions and get five lunches you can carry, with one shopping list."}
          </p>
        </div>

        {empty ? (
          <button className="btn primary week-start" onClick={openWizard}>
            <WeekIcon size={20} /> Plan my week
          </button>
        ) : (
          <div className="week-options">
            <button className="week-settings" onClick={openWizard} aria-haspopup="dialog">
              <SlidersIcon size={22} />
              <span>
                <b>{plan.meals === 1 ? "Same meal all week" : `${plan.meals} different meals`}</b>
                <small>{settingsText(plan)}</small>
              </span>
              <em>Change</em>
            </button>
            <button className="btn" onClick={shuffle}>
              <DiceIcon size={20} /> Shuffle
            </button>
            {before && (
              <button
                className="btn"
                onClick={() => {
                  onPlan(before);
                  setBefore(null);
                }}
              >
                <UndoIcon size={20} /> Undo
              </button>
            )}
          </div>
        )}

        <ol className="days">
          {DAYS.map((day, i) => {
            const dish = plan.days[i] ? dishById.get(plan.days[i]) : undefined;
            const note = notes[i];
            return (
              <li key={day} className={dish ? "" : "free"}>
                <h2>{day}</h2>
                {dish ? (
                  <>
                    <div className="day-photo">
                      <DishImage dish={dish} />
                    </div>
                    <div className="day-text">
                      <h3>
                        <button onClick={() => onOpen(dish)}>{dish.name}</button>
                      </h3>
                      <Facts dish={dish} short />
                      {note && <p className={note.cook ? "cook" : ""}>{note.text}</p>}
                    </div>
                    <div className="day-actions">
                      <button className="icon-btn" onClick={() => setChoosing(i)} aria-label={`Change ${day}`}>
                        <SwapIcon size={20} />
                      </button>
                      <button className="icon-btn" onClick={() => setDay(i, null)} aria-label={`Clear ${day}`}>
                        <XIcon size={18} />
                      </button>
                    </div>
                  </>
                ) : (
                  <button className="add-day" onClick={() => setChoosing(i)} aria-label={`Choose a lunch for ${day}`}>
                    <PlusIcon size={20} /> Choose a lunch
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      {!empty && (
        <section className="shopping">
          <div className="section-head">
            <h2>Shopping list</h2>
            <Stepper value={plan.people} onChange={(people) => set({ people })} label={(n) => (n === 1 ? "1 person" : `${n} people`)} max={8} />
          </div>
          <div className="shopping-bar">
            <p>
              {bought} of {total} in the basket
            </p>
            <button className="btn small" onClick={onShare}>
              {copied ? <CheckIcon size={18} /> : <ShareIcon size={18} />} {copied ? "Copied" : "Share list"}
            </button>
          </div>
          {groups.map((g) => (
            <div key={g.label} className="aisle">
              <h3>{g.label}</h3>
              <ul>
                {g.items.map((item) => {
                  const done = plan.bought.includes(item.key);
                  return (
                    <li key={item.key}>
                      <label>
                        <input type="checkbox" checked={done} onChange={() => set({ bought: done ? plan.bought.filter((k) => k !== item.key) : [...plan.bought, item.key] })} />
                        <span>{item.label}</span>
                        <b>{item.amount}</b>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          {extras.length > 0 && (
            <div className="aisle">
              <h3>Check you have</h3>
              <p>{extras.join(", ")}</p>
            </div>
          )}
          <p className="small-print">Going to be out of a fridge for more than two hours? Put an ice pack in the bag.</p>
        </section>
      )}

      <WeekWizard
        key={wizard.run}
        open={wizard.open}
        plan={plan}
        prefs={prefs}
        onClose={() => setWizard({ ...wizard, open: false })}
        onDone={(next) => {
          replace(next);
          setWizard({ ...wizard, open: false });
        }}
      />

      <Chooser
        day={choosing}
        plan={plan}
        onClose={() => setChoosing(null)}
        onChoose={(d) => {
          setDay(choosing!, d.id);
          setChoosing(null);
        }}
      />
    </div>
  );
}

const ALL_LUNCHES = dishes.filter(isWorkLunch);

function Chooser({ day, plan, onClose, onChoose }: { day: number | null; plan: WeekPlan; onClose: () => void; onChoose: (d: Dish) => void }) {
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  const fitting = useMemo(() => lunchesFor(plan), [plan]);
  const narrowed = fitting.length < ALL_LUNCHES.length;
  const list = (all || !narrowed ? ALL_LUNCHES : fitting).filter((d) => searchScore(d, query) > 0);
  return (
    <Sheet open={day !== null} onClose={onClose} title={day === null ? "Lunch" : `${DAYS[day]} lunch`}>
      <div className="search">
        <SearchIcon size={20} />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search lunches" aria-label="Search lunches" autoComplete="off" />
      </div>
      {narrowed && (
        <div className="segmented chooser-scope" role="group" aria-label="Which lunches?">
          <button aria-pressed={!all} onClick={() => setAll(false)}>
            Fits my settings <small>{fitting.length}</small>
          </button>
          <button aria-pressed={all} onClick={() => setAll(true)}>
            All <small>{ALL_LUNCHES.length}</small>
          </button>
        </div>
      )}
      <ul className="rows">
        {list.map((d) => (
          <li key={d.id}>
            <button onClick={() => onChoose(d)}>
              <span className="row-photo">
                <DishImage dish={d} />
              </span>
              <span>
                <b>{d.name}</b>
                <Facts dish={d} short />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {!list.length && <p className="note">No lunch matches that.</p>}
    </Sheet>
  );
}
