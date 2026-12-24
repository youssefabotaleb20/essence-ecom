import { useEffect } from 'react';
import Lenis from 'lenis';

let lenis = null;
export const getLenis = () => lenis;

/** Smooth wheel scrolling on desktop. Touch keeps native scrolling, which feels right on phones. */
export function useSmoothScroll(enabled) {
  useEffect(() => {
    if (!enabled) return;
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, syncTouch: false });
    let id = requestAnimationFrame(function raf(time) { lenis?.raf(time); id = requestAnimationFrame(raf); });
    return () => { cancelAnimationFrame(id); lenis?.destroy(); lenis = null; };
  }, [enabled]);
}

/** Hold the page still while a panel is open over it, without the layout jumping when the scrollbar goes. */
let locks = 0;
export function useScrollLock(on) {
  useEffect(() => {
    if (!on) return;
    if (locks++ === 0) {
      const bar = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      if (bar > 0) document.body.style.paddingRight = `${bar}px`;
      lenis?.stop();
    }
    return () => {
      if (--locks > 0) return;
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      lenis?.start();
    };
  }, [on]);
}

export function scrollToY(y) {
  if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); }
  else window.scrollTo({ top: y, behavior: 'instant' });
}
export const scrollToTop = () => scrollToY(0);

export function scrollToEl(el) {
  if (!el) return;
  if (lenis) { lenis.resize(); lenis.scrollTo(el, { offset: -80 }); }
  else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
