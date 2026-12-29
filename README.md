# Essence

A storefront for Essence, an invented fragrance and skincare house, built as a front-end demo for [Youssef Abotaleb's portfolio](https://youssefabotaleb20.github.io/Portfolio/). Every fragrance page scrolls through its top, heart and base notes: the raw materials drift in as drawings, are pulled into the open bottle, and the page moves from sage to bottle green as the scent gets deeper.

It's a portfolio project, not a real shop. The brand, the products and the checkout are all made up, and the site says so in a notice on the first visit and in the footer of every page.

**Live demo:** https://youssefabotaleb20.github.io/essence-ecom/

## Stack

React 19, Vite 6, Tailwind CSS 4 (our own design tokens, no component library), Framer Motion, Lenis (smooth wheel scrolling on desktop), React Router 7, i18next.

## Features

- Home with the pour hero, the Salt Fig notes scroll, the collection as an index list, all 31 notes as drawings to shop by, the discovery set and the house story
- Shop with fragrance, skincare and note filters (`/shop?type=skincare`, `/shop?note=vetiver`)
- Product pages: fragrances scroll through their notes and show how long each stage lasts; skincare draws the molecule of each key ingredient next to its amount
- 12 products plus a discovery set, drawn as SVG glass with moving liquid, their own caps, and labels that print the real notes and percentages in the current language
- Bag (side panel on desktop, draggable bottom sheet on phones), kept in `localStorage`
- Mock checkout with field validation and an order confirmation
- Back returns to where you were on the page
- About page with a mock contact form
- English and Spanish
- The first screen shows before the script has downloaded, so a slow connection never means a blank page
- Heavy motion that turns off with the system's reduced-motion setting

## Run locally

```bash
npm ci
npm run dev        # http://localhost:5173
npm run lint
npm run build
```

## Environment variables

| Name | Where | Purpose |
| --- | --- | --- |
| `VITE_BASE_PATH` | build only | Base path for GitHub Pages. The deploy workflow sets it to `/<repo name>/`; locally it defaults to `/`. |

## Deploy

Every push to `main` builds the site and deploys it to GitHub Pages through `.github/workflows/deploy.yml`.

## Docs

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how it fits together and why
- [docs/plan/](docs/plan/): the brief, stack, design, pages and components agreed before the build
