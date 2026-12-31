import { useState } from "react";
import { activeFilterCount } from "../lib/engine";
import { MEALS, MODES, MOODS, PROTEINS, QUICKS, SOURCES, labelOf } from "../lib/labels";
import type { Filters, Mode } from "../types";
import { EMPTY_FILTERS } from "../types";
import { BoxIcon, ChevronIcon, DumbbellIcon, PlateIcon } from "./Icons";
import Sheet from "./Sheet";

type Group = "meal" | "protein" | "source" | "moods";
const TITLES: Record<Group, string> = { meal: "Meal", protein: "Protein", source: "Where", moods: "Mood" };
const MODE_ICON = { all: PlateIcon, work: BoxIcon, gym: DumbbellIcon };

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const short = (labels: string[]) => (labels.length ? labels[0] + (labels.length > 1 ? ` +${labels.length - 1}` : "") : null);

function summary(f: Filters, g: Group): string | null {
  if (g === "meal") return f.meal && labelOf(MEALS, f.meal);
  if (g === "source") return f.source && (f.source === "home" ? "At home" : "Order out");
  if (g === "protein") return short(f.protein.map((p) => labelOf(PROTEINS, p)));
  return short(f.moods.map((m) => labelOf(MOODS, m)));
}

interface Props {
  filters: Filters;
  onChange: (f: Filters) => void;
  count: number;
}

export function ModeSwitch({ filters, onChange }: Omit<Props, "count">) {
  return (
    <div className="modes" role="group" aria-label="What are you deciding for?">
      {MODES.map(({ value, label }) => {
        const Icon = MODE_ICON[value];
        return (
          <button key={value} aria-pressed={filters.mode === value} onClick={() => onChange({ ...filters, mode: value as Mode, quick: [] })}>
            <Icon size={20} />
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function FilterChips({ filters, onChange, count }: Props) {
  const [open, setOpen] = useState<Group | null>(null);
  const [shown, setShown] = useState<Group>("meal"); // keeps the content in place while the sheet slides away
  const active = activeFilterCount(filters);
  const groups: Group[] = filters.mode === "all" ? ["meal", "protein", "source", "moods"] : ["protein"];
  const show = (g: Group) => {
    setShown(g);
    setOpen(g);
  };
  const close = () => setOpen(null);
  const clear = () => onChange({ ...EMPTY_FILTERS, mode: filters.mode });

  return (
    <>
      <div className="chips" role="group" aria-label="Filters">
        {active > 0 && (
          <button className="chip clear" onClick={clear}>
            Clear
          </button>
        )}
        {groups.map((g) => {
          const s = summary(filters, g);
          return (
            <button key={g} className={`chip ${s ? "on" : ""}`} onClick={() => show(g)} aria-haspopup="dialog" aria-label={`${TITLES[g]}: ${s ?? "any"}`}>
              {s ?? TITLES[g]}
              <ChevronIcon size={16} />
            </button>
          );
        })}
        {filters.mode !== "all" &&
          QUICKS[filters.mode].map(({ value, label }) => {
            const on = filters.quick.includes(value);
            return (
              <button key={value} className={`chip ${on ? "on" : ""}`} aria-pressed={on} onClick={() => onChange({ ...filters, quick: toggle(filters.quick, value) })}>
                {label}
              </button>
            );
          })}
      </div>

      <Sheet
        open={open !== null}
        onClose={close}
        title={TITLES[shown]}
        footer={
          <>
            <button
              className="btn"
              onClick={() => {
                onChange({ ...filters, [shown]: EMPTY_FILTERS[shown] });
                close();
              }}
            >
              Any
            </button>
            <button className="btn primary" onClick={close}>
              {count === 0 ? "No matches" : `Show ${count}`}
            </button>
          </>
        }
      >
        <div className="options">
          {shown === "meal" &&
            MEALS.map((m) => (
              <Option
                key={m.value}
                on={filters.meal === m.value}
                label={m.label}
                hint={m.hint}
                onClick={() => {
                  onChange({ ...filters, meal: filters.meal === m.value ? null : m.value });
                  close();
                }}
              />
            ))}
          {shown === "source" &&
            SOURCES.map((s) => (
              <Option
                key={s.value}
                on={filters.source === s.value}
                label={s.label}
                hint={s.hint}
                onClick={() => {
                  onChange({ ...filters, source: filters.source === s.value ? null : s.value });
                  close();
                }}
              />
            ))}
          {shown === "protein" &&
            PROTEINS.map((p) => (
              <Option key={p.value} on={filters.protein.includes(p.value)} label={p.label} onClick={() => onChange({ ...filters, protein: toggle(filters.protein, p.value) })} />
            ))}
          {shown === "moods" &&
            MOODS.map((m) => (
              <Option key={m.value} on={filters.moods.includes(m.value)} label={m.label} onClick={() => onChange({ ...filters, moods: toggle(filters.moods, m.value) })} />
            ))}
        </div>
        {(shown === "protein" || shown === "moods") && <p className="note">Pick as many as you like.</p>}
      </Sheet>
    </>
  );
}

function Option({ on, label, hint, onClick }: { on: boolean; label: string; hint?: string; onClick: () => void }) {
  return (
    <button className="option" onClick={onClick} aria-pressed={on}>
      {label}
      {hint && <small>{hint}</small>}
    </button>
  );
}
