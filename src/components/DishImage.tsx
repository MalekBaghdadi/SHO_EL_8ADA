import { useState } from "react";
import type { Dish } from "../types";
import { photoUrl } from "../lib/photos";

/** Photo when we have one (and it loads), otherwise a tiled card with the Arabic name. */
export default function DishImage({ dish, eager = false }: { dish: Dish; eager?: boolean }) {
  const src = photoUrl(dish.id);
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={dish.name}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <div className="tile-art" role="img" aria-label={dish.name}>
      <span lang="ar" dir="rtl" aria-hidden>
        {dish.nameAr}
      </span>
    </div>
  );
}
