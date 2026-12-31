import table from "../data/links.json";
import type { Dish } from "../types";

const links = table as Record<string, { site: string; url: string }>;

export const recipeLink = (d: Dish) =>
  links[d.id] ?? { site: "Google", url: `https://www.google.com/search?q=${encodeURIComponent(d.name + " recipe")}` };

export const videoLink = (d: Dish) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(`${d.id.replace(/-/g, " ")} recipe`)}`;

export const mapsLink = (d: Dish) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.id.replace(/-/g, " "))}`;

/** Opens the app straight on this dish. */
export const dishLink = (d: Dish) => `${location.origin}${location.pathname}#/dish/${d.id}`;

/** Native share sheet where there is one, clipboard otherwise. Resolves to true if it was copied. */
export async function share(text: string, url?: string): Promise<boolean> {
  try {
    if (navigator.share) {
      await navigator.share({ title: "Sho El 8ada", text, url });
      return false;
    }
    await navigator.clipboard.writeText(url ? `${text}\n${url}` : text);
    return true;
  } catch {
    return false; // cancelled, or the browser said no
  }
}
