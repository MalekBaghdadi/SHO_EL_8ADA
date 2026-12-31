import { useState } from "react";
import { dishById } from "../data/dishes";
import type { Dish, HistoryEntry } from "../types";
import DishGrid from "./DishGrid";

interface Props {
  favorites: string[];
  history: HistoryEntry[];
  onOpen: (d: Dish) => void;
  onToggleFav: (id: string) => void;
  onClearHistory: () => void;
}

const midnight = (t: number) => new Date(t).setHours(0, 0, 0, 0);

const when = (t: number) => {
  const days = Math.round((midnight(Date.now()) - midnight(t)) / 86400000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short" });
};

export default function Saved({ favorites, history, onOpen, onToggleFav, onClearHistory }: Props) {
  const [tab, setTab] = useState<"fav" | "hist">("fav");
  const favs = favorites.map((id) => dishById.get(id)).filter((d): d is Dish => !!d);
  const past = history.flatMap((h) => {
    const d = dishById.get(h.id);
    return d ? [{ d, at: h.at }] : [];
  });
  const shared = { favorites, onOpen, onToggleFav };

  return (
    <div className="saved">
      <div className="view-head">
        <h1>Your food</h1>
        <div className="segmented" role="group" aria-label="Show">
          <button aria-pressed={tab === "fav"} onClick={() => setTab("fav")}>
            Favorites {favs.length > 0 && <small>{favs.length}</small>}
          </button>
          <button aria-pressed={tab === "hist"} onClick={() => setTab("hist")}>
            Picked before {past.length > 0 && <small>{past.length}</small>}
          </button>
        </div>
      </div>

      {tab === "fav" &&
        (favs.length ? (
          <DishGrid dishes={favs} {...shared} />
        ) : (
          <div className="empty">
            <h2>No favorites yet</h2>
            <p>Tap the heart on a dish to keep it here. Favorites also come up a bit more often.</p>
          </div>
        ))}

      {tab === "hist" &&
        (past.length ? (
          <>
            <DishGrid dishes={past.map((p) => p.d)} note={(_, i) => when(past[i].at)} {...shared} />
            <button className="btn center" onClick={onClearHistory}>
              Clear this list
            </button>
          </>
        ) : (
          <div className="empty">
            <h2>Nothing picked yet</h2>
            <p>Dishes you say yes to land here. The app avoids repeating them for a few days.</p>
          </div>
        ))}
    </div>
  );
}
