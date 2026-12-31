import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { Dish } from "../types";
import DishImage from "./DishImage";

/** Slot-machine style flicker through candidates that slows down and lands on `winner`. */
export default function Shuffle({ pool, winner, onDone }: { pool: Dish[]; winner: Dish; onDone: () => void }) {
  const [current, setCurrent] = useState(pool[0] ?? winner);
  const [landed, setLanded] = useState(false);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: number[] = [];
    let t = 0;
    for (let i = 0; i < (reduce ? 0 : 14); i++) {
      t += 55 + i * i * 1.6; // eases out
      const d = pool[(i + 1) % pool.length];
      timers.push(window.setTimeout(() => setCurrent(d), t));
    }
    timers.push(
      window.setTimeout(() => {
        setCurrent(winner);
        setLanded(true);
      }, t + 160),
    );
    timers.push(window.setTimeout(() => done.current(), t + 900));
    return () => timers.forEach(clearTimeout);
  }, [pool, winner]);

  return (
    <motion.div className="shuffle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="shuffle-card" animate={landed ? { scale: [1, 1.06, 1] } : {}} transition={{ duration: 0.4 }}>
        <DishImage key={current.id} dish={current} eager />
      </motion.div>
      <p className="ar" lang="ar" dir="rtl" aria-hidden>
        {current.nameAr}
      </p>
      <p className="shuffle-name" aria-live="assertive">
        {landed ? `Yalla, ${current.name}!` : "Sho el 8ada…"}
      </p>
    </motion.div>
  );
}
