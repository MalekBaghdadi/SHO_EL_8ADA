import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { useRef } from "react";
import type { Dish } from "../types";
import DishImage from "./DishImage";
import Facts from "./Facts";
import { HeartIcon } from "./Icons";

export type Dir = "left" | "right";

interface Props {
  deck: Dish[];
  favorites: string[];
  onToggleFav: (id: string) => void;
  onSwipe: (dish: Dish, dir: Dir) => void;
  onOpen: (dish: Dish) => void;
  exitDir: Dir;
}

const VISIBLE = 3;

export default function Deck({ deck, favorites, onToggleFav, onSwipe, onOpen, exitDir }: Props) {
  return (
    <AnimatePresence custom={exitDir}>
      {deck
        .slice(0, VISIBLE)
        .map((d, i) => (
          <SwipeCard
            key={d.id}
            dish={d}
            depth={i}
            fav={favorites.includes(d.id)}
            onToggleFav={() => onToggleFav(d.id)}
            onSwipe={(dir) => onSwipe(d, dir)}
            onOpen={() => onOpen(d)}
          />
        ))
        .reverse()}
    </AnimatePresence>
  );
}

const exitVariants = {
  exit: (dir: Dir) => ({
    x: dir === "right" ? 560 : -560,
    rotate: dir === "right" ? 16 : -16,
    opacity: 0,
    transition: { duration: 0.3, ease: "easeIn" as const },
  }),
};

function SwipeCard({
  dish,
  depth,
  fav,
  onToggleFav,
  onSwipe,
  onOpen,
}: {
  dish: Dish;
  depth: number;
  fav: boolean;
  onToggleFav: () => void;
  onSwipe: (dir: Dir) => void;
  onOpen: () => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-240, 240], [-12, 12]);
  const yes = useTransform(x, [20, 110], [0, 1]);
  const no = useTransform(x, [-110, -20], [1, 0]);
  const top = depth === 0;
  const dragged = useRef(false);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const power = info.offset.x + info.velocity.x * 0.2;
    if (power > 120) onSwipe("right");
    else if (power < -120) onSwipe("left");
    // The click that ends a drag arrives after this, so clear the flag a tick later.
    setTimeout(() => (dragged.current = false));
  };

  return (
    <motion.article
      className="card"
      style={{ x, rotate, zIndex: 10 - depth }}
      initial={{ scale: 0.92, opacity: 0 }}
      animate={{ scale: 1 - depth * 0.045, y: depth * 11, opacity: 1 }}
      exit="exit"
      variants={exitVariants}
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      drag={top ? "x" : false}
      dragSnapToOrigin
      dragElastic={0.9}
      onDragStart={() => (dragged.current = true)}
      onDragEnd={onDragEnd}
      inert={!top}
    >
      <div className="card-photo">
        <DishImage dish={dish} eager />
      </div>
      <div className="card-label">
        <div className="card-names">
          <h2>
            <button className="card-open" onClick={() => !dragged.current && onOpen()}>
              {dish.name}
            </button>
          </h2>
          <p className="ar" lang="ar" dir="rtl">
            {dish.nameAr}
          </p>
        </div>
        <p className="card-blurb">{dish.blurb}</p>
        <Facts dish={dish} />
      </div>
      <button className={`fav ${fav ? "on" : ""}`} onClick={onToggleFav} aria-label={fav ? "Remove from favorites" : "Add to favorites"} aria-pressed={fav}>
        <HeartIcon filled={fav} />
      </button>
      {top && (
        <>
          <motion.div className="stamp yes" style={{ opacity: yes }} aria-hidden>
            Yalla
          </motion.div>
          <motion.div className="stamp no" style={{ opacity: no }} aria-hidden>
            Nah
          </motion.div>
        </>
      )}
    </motion.article>
  );
}
