import type { Dish } from "../types";
import { recipeOf } from "./recipes";

/**
 * People spell Arabic food a dozen ways: 7ommos, hommos, hummus. Reduce every spelling
 * to a rough skeleton so they meet: digits become letters, vowels and doubles collapse.
 */
export function skeleton(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f\u064b-\u065f\u0640]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      // Arabizi digits
      .replace(/7/g, "h")
      .replace(/3/g, "a")
      .replace(/5/g, "kh")
      .replace(/8/g, "gh")
      .replace(/[2'’]/g, "")
      .replace(/ou|oo|u/g, "o")
      .replace(/ee|ie|ei|i|y/g, "e")
      .replace(/ph/g, "f")
      .replace(/(.)\1+/g, "$1")
      .replace(/[^a-z0-9\u0600-\u06ff]+/g, " ")
      .trim()
  );
}

/**
 * Vowels are where spellings differ most (mloukhieh, molokhia), so keep only the consonants.
 * Here 2 is read as k: sha2shou2a is shakshouka.
 */
const consonants = (text: string) =>
  skeleton(text.toLowerCase().replace(/[2q]/g, "k").replace(/c(?!h)/g, "k"))
    .split(" ")
    .map((w) => w.replace(/[aeo]/g, "").replace(/(.)\1+/g, "$1").replace(/h$/, ""));

interface Entry {
  name: string;
  sounds: string[];
  rest: string;
}

const cache = new Map<string, Entry>();

function entry(d: Dish): Entry {
  let e = cache.get(d.id);
  if (!e) {
    const foods = recipeOf(d.id)?.ingredients.map((i) => i.name) ?? [];
    e = {
      name: ` ${skeleton([d.name, d.nameAr, d.id].join(" "))}`,
      sounds: consonants(`${d.name} ${d.id}`),
      rest: ` ${skeleton([d.blurb, d.origin, ...d.protein, ...d.moods, ...foods].join(" "))}`,
    };
    cache.set(d.id, e);
  }
  return e;
}

/** 0 = no match. Name matches rank above ingredient and description matches. */
export function searchScore(d: Dish, query: string): number {
  const words = query.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  const e = entry(d);
  let score = 0;
  for (const word of words) {
    const w = skeleton(word);
    const [sound] = consonants(word);
    if (!w || (w.length === 1 && word.length > 2)) return 0;
    if (e.name.includes(` ${w}`)) score += 4;
    else if (w.length > 2 && e.name.includes(w)) score += 3;
    else if (e.rest.includes(` ${w}`)) score += 1;
    else if (sound.length > 2 && e.sounds.some((s) => (sound.length > 3 ? s.startsWith(sound) : s === sound))) score += 1;
    else return 0;
  }
  return score;
}
