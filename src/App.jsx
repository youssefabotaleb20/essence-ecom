import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { AnimatePresence, MotionConfig, useReducedMotion } from 'framer-motion';
import { BagProvider } from './lib/bag';
import { useSmoothScroll, scrollToEl, scrollToY } from './lib/smoothScroll';
import { useFinePointer } from './lib/motion';
import Header from './components/Header';
import Footer from './components/Footer';
import BagDrawer from './components/BagDrawer';
import Droplet from './components/Droplet';
import PortfolioNotice from './components/PortfolioNotice';
import PageVeil from './components/PageVeil';
import Home from './pages/Home';
const Shop = lazy(() => import('./pages/Shop'));
const Product = lazy(() => import('./pages/Product'));
const Checkout = lazy(() => import('./pages/Checkout'));
const About = lazy(() => import('./pages/About'));
const NotFound = lazy(() => import('./pages/NotFound'));

function Shell() {
  const location = useLocation();
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const [intro] = useState(() => {
    try { const seen = sessionStorage.getItem('essence-intro'); sessionStorage.setItem('essence-intro', '1'); return !seen; } catch { return true; }
  });
  useSmoothScroll(fine && !reduce);

  // Remember how far down each history entry was, so Back returns to the same place.
  const navType = useNavigationType();
  const positions = useRef({});
  const shown = useRef(location.key); // the entry whose page is on screen; it lags behind while the veil closes
  useEffect(() => {
    const on = () => { positions.current[shown.current] = window.scrollY; };
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const onExitComplete = () => {
    const y = navType === 'POP' ? positions.current[location.key] ?? 0 : 0;
    shown.current = location.key;
    scrollToY(y);
    // a page that loads late is too short at first: try again until it can hold the position
    let tries = 0;
    const settle = () => {
      if (y > 0 && Math.abs(window.scrollY - y) > 2 && tries++ < 40) { scrollToY(y); requestAnimationFrame(settle); }
    };
    requestAnimationFrame(settle);
  };
  // same page, new entry (a filter or a hash): nothing exits, so move the marker here
  const path = useRef(location.pathname);
  useEffect(() => {
    if (path.current === location.pathname) shown.current = location.key;
    path.current = location.pathname;
  }, [location]);

  // hash links, on the same page or a new one: wait for the target to exist (pages load lazily), then go to it
  useEffect(() => {
    if (!location.hash) return;
    let tries = 0, id = 0;
    const go = () => {
      const el = document.getElementById(location.hash.slice(1));
      if (el) scrollToEl(el); else if (tries++ < 20) id = setTimeout(go, 150);
    };
    id = setTimeout(go, 650);
    return () => clearTimeout(id);
  }, [location.hash, location.key]);

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <Header intro={intro} />
      <AnimatePresence mode="wait" onExitComplete={onExitComplete}>
        <PageVeil key={location.pathname}>
          <main id="main" className="flex-1">
            <Suspense fallback={<div className="min-h-[100svh] bg-bg" />}>
            <Routes location={location}>
              <Route path="/" element={<Home intro={intro} />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/p/:slug" element={<Product />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
          </main>
          <Footer />
        </PageVeil>
      </AnimatePresence>
      <BagDrawer />
      <Droplet />
      <PortfolioNotice intro={intro} />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BagProvider>
        <Shell />
      </BagProvider>
    </MotionConfig>
  );
}
