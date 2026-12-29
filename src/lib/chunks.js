import { lazy } from 'react';

// Parts of the site that download separately from the main script.
const load = {
  HomeSections: () => import('../components/HomeSections'),
  BagDrawer: () => import('../components/BagDrawer'),
  Shop: () => import('../pages/Shop'),
  Product: () => import('../pages/Product'),
  Checkout: () => import('../pages/Checkout'),
  About: () => import('../pages/About'),
  NotFound: () => import('../pages/NotFound'),
};

export const HomeSections = lazy(load.HomeSections);
export const BagDrawer = lazy(load.BagDrawer);
export const Shop = lazy(load.Shop);
export const Product = lazy(load.Product);
export const Checkout = lazy(load.Checkout);
export const About = lazy(load.About);
export const NotFound = lazy(load.NotFound);

/** Fetch the other pages once this one has loaded, so moving between pages doesn't wait on a slow connection. */
export function preloadPages() {
  const go = () => setTimeout(() => [load.Shop, load.Product, load.About, load.Checkout].forEach((get) => get().catch(() => {})), 1500);
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
}
