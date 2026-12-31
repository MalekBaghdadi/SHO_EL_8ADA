import { useState } from "react";
import { dishById, dishes } from "../data/dishes";
import { allCredits } from "../lib/photos";
import { GYM_MAX_KCAL, GYM_MIN_PROTEIN } from "../lib/recipes";
import type { Theme } from "../lib/theme";
import Sheet from "./Sheet";

interface Props {
  open: boolean;
  onClose: () => void;
  theme: Theme;
  onTheme: (t: Theme) => void;
  onResetTaste: () => void;
}

const THEMES: { value: Theme; label: string }[] = [
  { value: "auto", label: "Like my phone" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export default function About({ open, onClose, theme, onTheme, onResetTaste }: Props) {
  const [reset, setReset] = useState(false);
  return (
    <Sheet open={open} onClose={onClose} title="About and settings">
      <div className="about">
        <h3>Colors</h3>
        <div className="segmented" role="group" aria-label="Colors">
          {THEMES.map((t) => (
            <button key={t.value} aria-pressed={theme === t.value} onClick={() => onTheme(t.value)}>
              {t.label}
            </button>
          ))}
        </div>

        <h3>How it works</h3>
        <p>
          Swipe <b>right</b> on a dish that sounds good and <b>left</b> to skip, or let the app decide. It has {dishes.length} dishes, and it slowly learns what you
          like.
        </p>
        <p>
          <b>Work lunch</b> shows dishes that travel well, with how long they keep and whether they need a microwave. <b>Gym</b> shows meals with at least{" "}
          {GYM_MIN_PROTEIN} g of protein and no more than {GYM_MAX_KCAL} kcal.
        </p>
        <p>Calories and protein are estimates for one serving, worked out from each recipe's ingredients with USDA food data. Brands and portions will change them.</p>
        <p>Everything stays on this device. There is no account and no tracking.</p>
        <button
          className="btn"
          disabled={reset}
          onClick={() => {
            onResetTaste();
            setReset(true);
          }}
        >
          {reset ? "Forgotten" : "Forget what it learned about my taste"}
        </button>

        <h3>Photo credits</h3>
        <p>From Wikimedia Commons, Openverse, USDA MyPlate and StockSnap, under free licenses. Some are cropped. Thank you to everyone who shared them.</p>
        <ul className="credits">
          {allCredits().map(([id, c]) => (
            <li key={id}>
              {dishById.get(id)?.name}:{" "}
              <a href={c.source} target="_blank" rel="noreferrer">
                {c.author}
              </a>
              , {c.license}
            </li>
          ))}
        </ul>
        <p>Version {__APP_VERSION__}. Updates install by themselves.</p>
      </div>
    </Sheet>
  );
}
