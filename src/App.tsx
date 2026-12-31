import { AnimatePresence, MotionConfig } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import About from "./components/About";
import Browse from "./components/Browse";
import Deck, { type Dir } from "./components/Deck";
import DishPage from "./components/DishPage";
import { FilterChips, ModeSwitch } from "./components/Filters";
import { CheckIcon, DiceIcon, InfoIcon, UndoIcon, XIcon } from "./components/Icons";
import Nav from "./components/Nav";
import Saved from "./components/Saved";
import Shuffle from "./components/Shuffle";
import Week from "./components/Week";
import { dishById, dishes } from "./data/dishes";
import { activeFilterCount, buildDeck, learn, matches, type Taste } from "./lib/engine";
import { back, go, useRoute } from "./lib/router";
import { usePersisted } from "./lib/storage";
import { useTheme } from "./lib/theme";
import type { Dish, Filters, HistoryEntry, WeekPlan } from "./types";
import { EMPTY_FILTERS, EMPTY_WEEK } from "./types";

const HISTORY_MAX = 60;

type LastAction = { dish: Dish; dir: Dir; taste: Taste };

export default function App() {
  const route = useRoute();
  const [filters, setFilters] = usePersisted<Filters>("filters", EMPTY_FILTERS);
  const [favorites, setFavorites] = usePersisted<string[]>("favorites", []);
  const [history, setHistory] = usePersisted<HistoryEntry[]>("history", []);
  const [taste, setTaste] = usePersisted<Taste>("taste", {});
  const [week, setWeek] = usePersisted<WeekPlan>("week", EMPTY_WEEK);
  const [hintSeen, setHintSeen] = usePersisted("hint-seen", false);
  const [theme, setTheme] = useTheme(route.tab === "week" ? "work" : filters.mode);

  const [skipped, setSkipped] = useState<Set<string>>(() => new Set());
  const [deck, setDeck] = useState<Dish[]>([]);
  const [exitDir, setExitDir] = useState<Dir>("left");
  const [last, setLast] = useState<LastAction | null>(null);
  const [shuffle, setShuffle] = useState<{ pool: Dish[]; winner: Dish } | null>(null);
  const [about, setAbout] = useState(false);

  const prefs = { taste, favorites, history };
  const matchCount = useMemo(() => dishes.filter((d) => matches(d, filters)).length, [filters]);
  const open = route.dish ? dishById.get(route.dish) : undefined;
  const top = deck[0];

  // Rebuild the deck only when filters change (or it's reshuffled), so cards don't jump mid-swipe.
  const rebuild = useCallback(
    (exclude: Set<string>) => setDeck(buildDeck(dishes, filters, { ...prefs, exclude })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filters],
  );
  useEffect(() => {
    rebuild(skipped);
    setLast(null);
  }, [rebuild]); // eslint-disable-line react-hooks/exhaustive-deps

  // Each tab starts at the top; opening a dish leaves the page under it where it was.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.tab]);

  useEffect(() => {
    document.title = open ? `${open.name} · Sho El 8ada?` : "Sho El 8ada?";
  }, [open]);

  // An old or mistyped dish link lands on the start page.
  useEffect(() => {
    if (route.dish && !open) location.replace("#/");
  }, [route.dish, open]);

  const record = (d: Dish) => setHistory((h) => [{ id: d.id, at: Date.now() }, ...h].slice(0, HISTORY_MAX));

  const swipe = (dish: Dish, dir: Dir) => {
    setExitDir(dir);
    setDeck((dk) => dk.filter((d) => d.id !== dish.id));
    setLast({ dish, dir, taste });
    setTaste(learn(taste, dish, dir === "right"));
    setHintSeen(true);
    if (dir === "left") {
      setSkipped((s) => new Set(s).add(dish.id));
    } else {
      record(dish);
      go(`pick/${dish.id}`);
    }
  };

  /** Changed your mind on the dish page: it wasn't eaten, so don't remember it as a pick. */
  const reject = (dish: Dish) => {
    if (last?.dish.id === dish.id) setTaste(last.taste);
    setHistory((h) => (h[0]?.id === dish.id ? h.slice(1) : h));
    setSkipped((s) => new Set(s).add(dish.id));
    setLast(null);
    back();
  };

  const undo = () => {
    if (!last) return;
    setTaste(last.taste);
    setSkipped((s) => {
      const n = new Set(s);
      n.delete(last.dish.id);
      return n;
    });
    if (last.dir === "right") setHistory((h) => (h[0]?.id === last.dish.id ? h.slice(1) : h));
    setDeck((dk) => [last.dish, ...dk.filter((d) => d.id !== last.dish.id)]);
    setLast(null);
  };

  const decide = () => {
    if (!deck.length) return;
    const winner = deck[Math.floor(Math.random() * Math.min(5, deck.length))];
    const others = deck.filter((d) => d.id !== winner.id);
    const pool = others.length ? Array.from({ length: 14 }, (_, i) => others[i % others.length]) : [winner];
    setShuffle({ pool, winner });
  };

  const finishShuffle = () => {
    if (!shuffle) return;
    const { winner } = shuffle;
    setShuffle(null);
    setExitDir("right");
    setDeck((dk) => dk.filter((d) => d.id !== winner.id));
    setLast({ dish: winner, dir: "right", taste });
    setTaste(learn(taste, winner, true));
    record(winner);
    go(`pick/${winner.id}`);
  };

  const toggleFav = (id: string) => setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [id, ...f]));
  const openDish = (d: Dish) => go(`dish/${d.id}`);

  const startOver = () => {
    const fresh = new Set<string>();
    setSkipped(fresh);
    rebuild(fresh);
  };

  // Keyboard: ← skip, → pick, Enter details, D decide, U / Backspace undo.
  const busy = !!(open || shuffle || about) || route.tab !== "decide";
  useEffect(() => {
    if (busy) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector(".sheet")) return;
      const key = e.key.toLowerCase();
      if (key === "arrowleft" && top) swipe(top, "left");
      else if (key === "arrowright" && top) swipe(top, "right");
      else if (key === "d") decide();
      else if (key === "u" || key === "backspace") undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const filterable = route.tab === "decide" || route.tab === "browse";

  return (
    <MotionConfig reducedMotion="user">
      <div className={`app tab-${route.tab}`} inert={!!(open || shuffle)}>
        <header className="band">
          <div className="band-top">
            <a className="wordmark" href="#/" aria-label="Sho El 8ada? Start page">
              <span lang="ar" dir="rtl">
                شو الغدا؟
              </span>
              Sho el 8ada?
            </a>
            <button className="icon-btn" onClick={() => setAbout(true)} aria-label="About and settings">
              <InfoIcon />
            </button>
          </div>
          <Nav current={route.tab} />
          {filterable && (
            <>
              <ModeSwitch filters={filters} onChange={setFilters} />
              <FilterChips filters={filters} onChange={setFilters} count={matchCount} />
            </>
          )}
        </header>

        <main>
          {route.tab === "decide" && (
            <div className="decide">
              <h1 className="sr-only">What are we eating?</h1>
              <div className="deck">
                {top ? (
                  <Deck deck={deck} favorites={favorites} onToggleFav={toggleFav} onSwipe={swipe} onOpen={openDish} exitDir={exitDir} />
                ) : matchCount === 0 ? (
                  <div className="empty">
                    <h2>Nothing fits all that</h2>
                    <p>No dish matches every filter. Loosen one up, or clear them all.</p>
                    <button className="btn primary" onClick={() => setFilters({ ...EMPTY_FILTERS, mode: filters.mode })}>
                      Clear filters
                    </button>
                  </div>
                ) : (
                  <div className="empty">
                    <h2>You've seen them all</h2>
                    <p>That is every dish {activeFilterCount(filters) ? "for these filters" : "in this list"}. Go around again?</p>
                    <button className="btn primary" onClick={startOver}>
                      Shuffle again
                    </button>
                  </div>
                )}
              </div>

              <div className="actions">
                <button className="round small" onClick={undo} disabled={!last} aria-label="Undo last swipe">
                  <UndoIcon />
                </button>
                <button className="round no" onClick={() => top && swipe(top, "left")} disabled={!top} aria-label="Nah, skip it">
                  <XIcon size={28} />
                </button>
                <button className="round yes" onClick={() => top && swipe(top, "right")} disabled={!top} aria-label="Yalla, this one">
                  <CheckIcon size={30} />
                </button>
                <button className="decide-btn" onClick={decide} disabled={!top}>
                  <DiceIcon size={24} /> Decide for me
                </button>
              </div>
              <p className="hint">
                {hintSeen ? (
                  `${matchCount} ${matchCount === 1 ? "dish" : "dishes"} in the mix`
                ) : (
                  <>
                    <span className="touch">Swipe right for yes, left for no. Tap a dish to see more.</span>
                    <span className="keys">Press → for yes, ← for no, D to let the app decide.</span>
                  </>
                )}
              </p>
            </div>
          )}

          {route.tab === "browse" && <Browse filters={filters} onFilters={setFilters} favorites={favorites} onToggleFav={toggleFav} onOpen={openDish} />}
          {route.tab === "week" && <Week plan={week} onPlan={setWeek} prefs={prefs} onOpen={openDish} />}
          {route.tab === "saved" && <Saved favorites={favorites} history={history} onOpen={openDish} onToggleFav={toggleFav} onClearHistory={() => setHistory([])} />}
        </main>
      </div>

      <AnimatePresence>{shuffle && <Shuffle pool={shuffle.pool} winner={shuffle.winner} onDone={finishShuffle} />}</AnimatePresence>

      <AnimatePresence>
        {open && (
          <DishPage
            key={open.id}
            dish={open}
            picked={!!route.picked}
            fav={favorites.includes(open.id)}
            onToggleFav={() => toggleFav(open.id)}
            onClose={back}
            onReject={() => reject(open)}
            week={week}
            onWeek={setWeek}
          />
        )}
      </AnimatePresence>

      <About open={about} onClose={() => setAbout(false)} theme={theme} onTheme={setTheme} onResetTaste={() => setTaste({})} />
    </MotionConfig>
  );
}
