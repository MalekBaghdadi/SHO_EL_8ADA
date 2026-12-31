import { motion } from "framer-motion";
import { useState } from "react";
import { useDialog } from "../lib/dialog";
import { dishLink, mapsLink, recipeLink, share, videoLink } from "../lib/links";
import { photoCredit } from "../lib/photos";
import { recipeOf } from "../lib/recipes";
import { DAYS } from "../lib/week";
import type { Dish, WeekPlan } from "../types";
import DishImage from "./DishImage";
import Facts from "./Facts";
import { ArrowOutIcon, BackIcon, BookIcon, CheckIcon, DiceIcon, HeartIcon, PinIcon, PlayIcon, ShareIcon, WeekIcon } from "./Icons";
import RecipeBody from "./RecipeBody";
import Sheet from "./Sheet";

interface Props {
  dish: Dish;
  picked: boolean;
  fav: boolean;
  onToggleFav: () => void;
  onClose: () => void;
  onReject: () => void;
  week: WeekPlan;
  onWeek: (w: WeekPlan) => void;
}

const KICKERS = ["Yalla, decided!", "Khalas, that's the one.", "Sa7tein in advance!", "Done. No more arguing."];

export default function DishPage({ dish, picked, fav, onToggleFav, onClose, onReject, week, onWeek }: Props) {
  const ref = useDialog(true, onClose);
  const [kicker] = useState(() => KICKERS[Math.floor(Math.random() * KICKERS.length)]);
  const [copied, setCopied] = useState(false);
  const [planning, setPlanning] = useState(false);

  const recipe = recipeOf(dish.id);
  const credit = photoCredit(dish.id);
  const link = recipeLink(dish);
  const planned = week.days.includes(dish.id);

  const onShare = async () => {
    if (await share(`Sho el 8ada? ${dish.name} (${dish.nameAr})`, dishLink(dish))) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const setDay = (i: number) => onWeek({ ...week, days: week.days.map((d, j) => (j === i ? (d === dish.id ? null : dish.id) : d)) });

  return (
    <motion.div
      ref={ref}
      tabIndex={-1}
      className="page"
      role="dialog"
      aria-modal="true"
      aria-label={dish.name}
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 32 }}
      transition={{ type: "spring", damping: 34, stiffness: 340 }}
    >
      {picked && <Confetti />}
      <div className="page-bar">
        <button className="icon-btn" onClick={onClose} aria-label="Back">
          <BackIcon />
        </button>
        <span>
          <button className="icon-btn" onClick={onShare} aria-label="Share this dish">
            {copied ? <CheckIcon /> : <ShareIcon />}
          </button>
          <button className={`icon-btn ${fav ? "on" : ""}`} onClick={onToggleFav} aria-label={fav ? "Remove from favorites" : "Add to favorites"} aria-pressed={fav}>
            <HeartIcon filled={fav} />
          </button>
        </span>
      </div>

      <div className="page-grid">
        <div className="page-photo">
          <DishImage dish={dish} eager />
        </div>

        <div className="page-text">
          <header>
            <p className="kicker">{picked ? kicker : dish.origin}</p>
            <div className="page-names">
              <h1>{dish.name}</h1>
              <p className="ar" lang="ar" dir="rtl">
                {dish.nameAr}
              </p>
            </div>
            <p className="blurb">{dish.blurb}.</p>
            {recipe ? (
              <p className="meta">
                {recipe.minutes} minutes, serves {recipe.serves}
              </p>
            ) : (
              <Facts dish={dish} />
            )}
          </header>

          <div className="page-actions">
            {recipe?.pack && (
              <button className="btn primary" onClick={() => setPlanning(true)}>
                {planned ? <CheckIcon size={20} /> : <WeekIcon size={20} />} {planned ? "In your week" : "Add to my week"}
              </button>
            )}
            {picked && (
              <button className="btn" onClick={onReject}>
                <DiceIcon size={20} /> Nah, pick again
              </button>
            )}
          </div>

          <nav className={`links ${recipe ? "compact" : ""}`} aria-label="Recipe links">
            <a href={link.url} target="_blank" rel="noreferrer">
              <BookIcon />
              <span>
                <b>{recipe ? "Similar recipe" : "Recipe"}</b>
                {link.site}
              </span>
              <ArrowOutIcon size={18} />
            </a>
            <a href={videoLink(dish)} target="_blank" rel="noreferrer">
              <PlayIcon />
              <span>
                <b>{recipe ? "Video" : "Watch how to make it"}</b>
                YouTube
              </span>
              <ArrowOutIcon size={18} />
            </a>
            {dish.source.includes("out") && (
              <a href={mapsLink(dish)} target="_blank" rel="noreferrer">
                <PinIcon />
                <span>
                  <b>{recipe ? "Nearby" : "Find it nearby"}</b>
                  Google Maps
                </span>
                <ArrowOutIcon size={18} />
              </a>
            )}
          </nav>

          {recipe && <RecipeBody key={dish.id} recipe={recipe} />}

          <footer className="small-print">
            {recipe && <p>Nutrition is an estimate, worked out from the ingredients above with USDA food data.</p>}
            {credit && (
              <p>
                Photo:{" "}
                <a href={credit.source} target="_blank" rel="noreferrer">
                  {credit.author}
                </a>
                ,{" "}
                <a href={credit.licenseUrl} target="_blank" rel="noreferrer">
                  {credit.license}
                </a>
              </p>
            )}
          </footer>
        </div>
      </div>

      <Sheet
        open={planning}
        onClose={() => setPlanning(false)}
        title="Which days?"
        footer={
          <button className="btn primary" onClick={() => setPlanning(false)}>
            Done
          </button>
        }
      >
        <div className="options one">
          {DAYS.map((day, i) => (
            <button key={day} className="option" aria-pressed={week.days[i] === dish.id} onClick={() => setDay(i)}>
              {day}
              <DayDish id={week.days[i]} here={dish.id} />
            </button>
          ))}
        </div>
      </Sheet>
    </motion.div>
  );
}

function DayDish({ id, here }: { id: string | null; here: string }) {
  if (!id) return <small>Free</small>;
  return <small>{id === here ? "This dish" : "Taken, tap to replace"}</small>;
}

const COLORS = ["var(--band)", "var(--yes)", "var(--no)", "var(--ink)"];

/** Little paper squares, in the colors of the current mode. */
function Confetti() {
  const [bits] = useState(() =>
    Array.from({ length: 34 }, (_, i) => ({
      color: COLORS[i % COLORS.length],
      left: Math.random() * 100,
      size: 7 + Math.random() * 8,
      delay: Math.random() * 0.35,
      dur: 1.5 + Math.random() * 1.2,
      rot: (Math.random() - 0.5) * 900,
    })),
  );
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  return (
    <div className="confetti" aria-hidden>
      {bits.map((b, i) => (
        <motion.i
          key={i}
          style={{ left: `${b.left}%`, width: b.size, height: b.size, background: b.color }}
          initial={{ y: -30, rotate: 0, opacity: 1 }}
          animate={{ y: "105vh", rotate: b.rot, opacity: [1, 1, 0] }}
          transition={{ duration: b.dur, delay: b.delay, ease: "easeIn" }}
        />
      ))}
    </div>
  );
}
