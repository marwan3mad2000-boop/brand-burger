# AGENTS.md

## What this is

GAMR is a one-brand restaurant site: a scroll-driven React front end, an Express API, and a SQLite database, served by the same Express process in production.

## Run / verify

```bash
npm install
npm run build && npm start          # production on :4173
npm run dev                         # vite :5173 + api :4173
node scripts/verify.mjs             # needs the server running; drives Chrome, screenshots, asserts
```

`scripts/verify.mjs` is the regression net: it loads both viewports, scrolls the hero, swaps a selector item, filters the menu, adds to cart, places an order, flips the order status through the kitchen endpoint, and checks for console errors and horizontal overflow. Run it after any visual change; it writes `screenshots/`.

## Conventions

- All copy is Egyptian colloquial Arabic. Prices are integers in EGP. No em dashes.
- The design lives in one hand-written `src/styles.css`. No UI library, no Tailwind, no CSS-in-JS.
- Money and totals are computed on the server from database prices. Never trust a price sent by the client.
- `data/gamr.db` is generated, not source. Delete it to reseed from `data/menu.json`.
- Product images are transparent WebP cutouts in `public/assets/art/`, always referenced with width/height so the grid doesn't shift.

## Adding a menu item

1. Add the entry to `data/menu.json` (slug, Arabic name, description, price, category, image).
2. Drop the cutout into `public/assets/art/` as `<name>.webp`.
3. `rm data/gamr.db && npm run seed` (or delete the db and restart).

## Gotchas

- `node:sqlite` prints an experimental warning; the npm scripts silence it with `--disable-warning=ExperimentalWarning`. Don't remove that flag or the logs get noisy.
- The drawer sits on the inline-end side (left in RTL) and is hidden with `translateX(-100%)`. Flipping that sign puts it in the middle of the screen.
- The hero uses one sticky stage inside a 280vh section and writes `--p` (0..1) on scroll. Every hero animation reads `--p`; there is no animation library.
- `prefers-reduced-motion` kills the marquee and the floating pieces. Keep that when adding motion.
