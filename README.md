# Sho El 8ada?

**Live: https://malekbaghdadi.github.io/SHO_EL_8ADA/**

The daily question ("what are we eating?") answered. Swipe through 240 Lebanese and international dishes, or let the app pick.

- **Decide:** swipe right for "yalla, this one", left to skip, or tap **Decide for me**. Undo if you change your mind.
- **Three modes:**
  - *Everything*, filtered by meal, protein, home or out, and mood.
  - *Work lunch*: dishes that travel well, with how long they keep and whether they need a microwave.
  - *Gym*: at least 25 g of protein, no more than 600 kcal.
- **Recipes:** 133 dishes have a full recipe in the app, with calories and macros. Every dish links to a recipe online and a video search.
- **Browse:** search in English, Arabizi or Arabic (`7ommos`, `hummus` and `حمص` all work), also by ingredient.
- **My week:** a three-question wizard plans Monday to Friday. Choose how many different meals you want (1 to 5), the kind of lunch, whether work has a microwave, how long you want to cook and what you eat. Swap any meal, then get one shopping list sorted by aisle and the evenings you need to cook. A dish never sits in the fridge longer than it keeps.
- **Learns quietly:** picks and skips nudge future suggestions; favorites come up more; recent picks take a few days off.
- **Private:** favorites, history and plans stay on the device. No account, no server, no tracking.
- **Installable** on a phone (Add to Home Screen) and works offline. Photos are kept once you have seen them.

The original Next.js + Gemini version is preserved at the [`v1-legacy`](https://github.com/MalekBaghdadi/SHO_EL_8ADA/tree/v1-legacy) tag.

## Run locally

```bash
npm install
npm run dev
```

## Deploy

```bash
npm run deploy
```

Builds the site and publishes `dist/` to the `gh-pages` branch, which GitHub Pages serves. Takes about a minute to go live.

Installed apps update themselves: they check when opened or brought back to the screen, and switch without a reinstall
(see [`src/lib/update.ts`](src/lib/update.ts)). Raise `version` in `package.json` with each release; the ⓘ screen shows it.

## Editing dishes

All dishes live in [`src/data/dishes.ts`](src/data/dishes.ts), one row each:

```ts
["mloukhieh", "Mloukhieh", "ملوخية", "Jute-leaf stew over rice…", "Lebanese", "lunch", "chicken meat", "home", "comfort heavy"],
//  id          name         Arabic    one-liner                   origin      meals    protein(s)     where   moods
```

- meals: `breakfast lunch dinner dessert`
- protein: `chicken meat fish veggie`
- where: `home out`
- moods: `light heavy comfort healthy quick sweet spicy fresh`

The recipe link of each dish is in [`src/data/links.json`](src/data/links.json). Without one, the app links to a Google search.

### Recipes and nutrition

Recipes are written by hand in [`scripts/recipes.txt`](scripts/recipes.txt):

```
== tawouk-wrap | 2 | 25                 id, servings, minutes
pack: either | 2 | Wrap tightly in foil.    cold / heat / either, days it keeps, tip
- 1 tbsp | olive oil | olive-oil 13.5       amount, text, food key and its weight in grams
> Cook in a hot pan for 8 minutes.
```

Food keys and their values per 100 g are in [`scripts/nutrition.json`](scripts/nutrition.json) (source: USDA FoodData Central).
After a change, run:

```bash
npm run recipes
```

It works out calories and macros per serving and writes `src/data/recipes.json` and `src/data/foods.json`. A dish with a
`pack:` line shows up in the Work lunch mode, and one that meets the protein rule shows up in Gym, without further tagging.

### Photos

A dish shows `public/photos/<id>.webp` if it's listed in `src/data/photos.json`, otherwise a tiled card with its Arabic name.
When you replace an existing photo, also change `cacheName` in `vite.config.ts`, or returning visitors keep the old one.
To use your own photo: drop an ~800px-wide `.webp` at `public/photos/<id>.webp` and add an entry to `photos.json`
(`{"author": "Me", "license": "All rights reserved", "licenseUrl": "", "source": ""}`).

The bundled photos are freely licensed or public domain (Wikimedia Commons, Openverse, USDA MyPlate, StockSnap) and credited on
each dish and in the app's ⓘ screen. These dev-only scripts were used to find and download the first batch:

```bash
node scripts/find-image-candidates.mjs <id>   # search Wikimedia Commons → scripts/candidates.json
python scripts/fetch-photos.py                # download picks from scripts/picks.json → public/photos
```

## Stack

Vite · React · TypeScript · Framer Motion · vite-plugin-pwa. Plain CSS with light/dark themes. Fonts: Bricolage Grotesque and Lalezar.
