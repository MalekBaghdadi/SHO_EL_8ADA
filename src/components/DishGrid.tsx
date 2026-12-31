import type { ReactNode } from "react";
import type { Dish } from "../types";
import DishImage from "./DishImage";
import Facts from "./Facts";
import { HeartIcon } from "./Icons";

interface Props {
  dishes: Dish[];
  favorites: string[];
  onOpen: (d: Dish) => void;
  onToggleFav: (id: string) => void;
  /** Replaces the facts line, e.g. with a date. */
  note?: (d: Dish, i: number) => ReactNode;
}

export default function DishGrid({ dishes, favorites, onOpen, onToggleFav, note }: Props) {
  return (
    <ul className="grid">
      {dishes.map((d, i) => {
        const fav = favorites.includes(d.id);
        return (
          <li key={`${d.id}${i}`} className="cell">
            <div className="cell-photo">
              <DishImage dish={d} />
            </div>
            <h2>
              <button onClick={() => onOpen(d)}>{d.name}</button>
            </h2>
            <p className="ar" lang="ar" dir="rtl">
              {d.nameAr}
            </p>
            {note ? <p className="cell-note">{note(d, i)}</p> : <Facts dish={d} short />}
            <button className={`fav ${fav ? "on" : ""}`} onClick={() => onToggleFav(d.id)} aria-label={`${fav ? "Remove" : "Add"} ${d.name} ${fav ? "from" : "to"} favorites`} aria-pressed={fav}>
              <HeartIcon size={19} filled={fav} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
