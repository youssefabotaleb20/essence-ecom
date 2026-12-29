# Essence architecture

## Components

| Part | What it does |
| --- | --- |
| `src/main.jsx` | `BrowserRouter` with `basename` set to Vite's base path |
| `vite-shell.js` + `src/shell/` | The static first screen. A build-only Vite plugin puts its markup, a small inline script and all the CSS inside `index.html` |
| `src/lib/firstScreen.js` | The hand-over from that screen to React: skips entrances it already played and repeats a tap made too early |
| `src/lib/pour.js` | Geometry and timing of the pour, shared by the static first screen and `HeroPour`, so the wave carries on without a jump |
| `src/lib/chunks.js` | The parts that download separately: Home below the hero, the bag, and every other page. The other pages are fetched in the background after the first one loads |
| `src/App.jsx` | Routes (`/`, `/shop`, `/p/:slug`, `/checkout`, `/about`, 404), page transition veil, smooth scroll, bag drawer, add-to-bag droplet and portfolio notice. Remembers the scroll position of each history entry for Back and Forward. |
| `src/index.css` | Design tokens (`@theme`): colours, type scale, radius, easing. Components use only these. |
| `src/data/products.js` | The 12 products and the discovery set, with English and Spanish copy, notes, key ingredients, sizes and prices. Also builds the note index. |
| `src/data/notes.js` | Every note and fragrance family with its Spanish name, and the groups used by Shop by note |
| `src/data/molecules.js` | Skeletal formulas of the skincare ingredients as SVG paths, generated once with RDKit from each ingredient's structure |
| `src/lib/stages.js` | Turns a product into the steps its notes scroll plays |
| `src/lib/smoothScroll.js` | Lenis, scroll helpers and the scroll lock used by the bag, the menu and the notice |
| `src/locales/` + `src/i18n.js` | Interface strings in English and Spanish, bundled; the chosen language is kept in `localStorage` |
| `src/lib/bag.jsx` | Bag state (lines, totals, open state, droplet flight), saved to `localStorage` |
| `src/lib/tokens.js` | JS copies of the colour tokens, used for scroll-driven colour |
| `src/components/AccordScroller.jsx` | The signature section: a sticky stage that plays notes or ingredients in order. Raw materials drift in and are drawn into the open bottle, the level rises, the ground colour deepens; skincare draws its molecules instead |
| `src/components/ProductArt.jsx` | Drawn SVG bottles, droppers, jars, tubes and vials: glass, moving liquid, a cap that can lift, and a label built from the product's own data |
| `src/components/NoteArt.jsx` | A drawing of each of the 31 notes. The only place besides `products.js` and `ProductArt.jsx` with its own colours, because they belong to the materials |
| `src/components/MoleculeArt.jsx` | Draws a skincare ingredient bond by bond; pH is a scale and zinc oxide a crystal lattice |
| `src/components/ProductNotes.jsx` | The materials that slide out from behind a bottle on hover |
| `src/components/WearCurve.jsx` | Top, heart and base over the hours a fragrance lasts. An illustration built from the product's hours, not measured data |
| `src/components/LiquidWord.jsx` | The footer wordmark that fills with liquid, done with a CSS mask |
| `src/components/PortfolioNotice.jsx` | The portfolio-project notice: a native `<dialog>`, shown once per browser session (`sessionStorage`) |
| `src/components/` (others) | Header, Footer, HeroPour, Wordmark, BagDrawer, Droplet, IndexList, NoteIndex, DiscoverySet, HouseBand, AddToBag, Magnetic, SplitWord, Field and small icons |
| `src/pages/` | Home, Shop, Product, Checkout, About, NotFound |
| `public/404.html` | Sends deep links back to `index.html` so client-side routes work on GitHub Pages |

## Loading order

1. `index.html` arrives (about 20 KB compressed) with the CSS and the first screen inside it. On `/` the inline script fits the word, starts the pour and picks the language; other pages show the header and a loading line. Nothing else is needed for this.
2. The fonts come from Google without holding anything up. The word "Essence" uses a 2.5 KB cut of Mona Sans (letters E, s, e, n, c) that is built into the page.
3. The main script arrives and React replaces the first screen, continuing the pour from the same level. A button or link tapped before that is pressed again on the real page.
4. Home's lower sections and the bag load next, then the other pages in the background.

`npm run dev` has no first screen; use `npm run build` and `npm run preview` to see it. If the hero's or header's layout changes, change `src/shell/shell.html` with it.

## Data flow

The catalogue is a JS module bundled with the app, so there are no requests for data. Product copy is picked per language with `useLang().pick`. Adding to the bag updates the bag context, which saves to `localStorage`, starts the droplet animation from the button to the bag icon and then opens the bag. The stored bag is checked against the range when it loads. Checkout validates in the browser and clears the bag once the order is placed (leaving before that cancels it); nothing leaves the browser. There's no backend.

## Hosting

GitHub Pages through `.github/workflows/deploy.yml`, built with `VITE_BASE_PATH=/<repo name>/` (the repo is `essence-ecom`).

## Key decisions

- **Full rebuild as a fragrance and skincare house (2026-11-12).** The old streetwear catalogue used real brand names and their product photos; every product is now invented. The plan is in `docs/plan/`.
- **Drawn SVG products instead of stock photos.** Twelve stock shots rarely look like one set, they need licences, and a drawing lets the liquid move and rise with scroll.
- **Draw the ingredients (2026-12-24).** The shop's promise is that you can see what's inside, so the notes and molecules became the visuals. They replaced the blurred vapour, the product cards and the note chips, which could have been on any shop.
- **Say it's a portfolio project.** A notice on the first visit, after the hero has poured, plus a line in every footer, so nobody takes it for a real shop.
- **One light-to-dark scroll instead of a dark mode.** The page itself moves from sage to bottle green, so a separate dark theme was dropped (Youssef's call).
- **Tailwind with our own tokens, no daisyUI.** daisyUI's defaults made the old site look templated.
- **Heavy motion, all of it switchable.** Framer Motion drives it; `MotionConfig reducedMotion="user"` and a CSS fallback turn it off for people who ask their system for less motion. Hover-only effects run only with a fine pointer, and Lenis only on desktop, so phones keep native scrolling.
- **Different layouts on phones where it helps:** bottom-sheet bag, sticky buy bar, accordion index rows, all six vials side by side.
- **A first screen that doesn't need the script (2026-12-29).** The page used to stay blank until the script had downloaded, which on a slow connection to GitHub Pages could take 20 seconds. The hero is now in `index.html` itself. We kept GitHub Pages: the address is used in other places, and a move wouldn't fix a page that is blank until its script arrives.
- **The veil keeps its exit to itself.** `PageVeil` hides Framer Motion's presence from the page inside it, because a section that finished downloading mid-exit left the old page stuck on screen.
- **Translations bundled** instead of fetched over HTTP, so the first paint has the right language and there is one less request.
- **BrowserRouter plus a 404 redirect** instead of HashRouter, so URLs stay clean on GitHub Pages.

## Links

- Live demo: https://youssefabotaleb20.github.io/essence-ecom/
- Portfolio (the site this demo is shown on): https://youssefabotaleb20.github.io/Portfolio/
