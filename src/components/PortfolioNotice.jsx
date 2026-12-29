import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { PORTFOLIO_URL } from '../lib/links';
import { ease } from '../lib/motion';
import { firstScreen } from '../lib/firstScreen';
import { useScrollLock } from '../lib/smoothScroll';
import { useLang } from '../lib/useLang';

const KEY = 'essence-notice';
const seen = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };

/**
 * Tells visitors this is a portfolio project, once per browser session, after the hero has poured.
 * The footer repeats it on every page. A native <dialog>, so focus, Escape and the backdrop come for free.
 */
export default function PortfolioNotice({ intro }) {
  const { t } = useLang();
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  useScrollLock(open);

  useEffect(() => {
    if (seen()) return;
    const onHome = window.location.pathname === import.meta.env.BASE_URL;
    const pour = 3200 - firstScreen.since() * 1000; // the hero may already be part-way through
    const soonest = firstScreen.tapped() || window.location.hash ? 2800 : 900; // let a tap or a jump down the page finish first
    const id = setTimeout(() => setOpen(true), intro && onHome && !reduce ? Math.max(soonest, pour) : soonest);
    return () => clearTimeout(id);
  }, [intro, reduce]);

  useEffect(() => { if (open) ref.current?.showModal(); }, [open]);

  const close = () => {
    try { sessionStorage.setItem(KEY, '1'); } catch { /* storage blocked: it shows again next load */ }
    ref.current?.close();
    setOpen(false);
  };
  if (!open) return null;

  const rise = (i) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, ease, delay: reduce ? 0 : 0.55 + i * 0.08 } });
  return (
    <dialog
      ref={ref} aria-labelledby="notice-title" onClose={close} onClick={(e) => e.target === ref.current && close()}
      className="notice on-deep m-auto w-[min(520px,calc(100vw-32px))] overflow-hidden rounded-md bg-fig p-0 text-deep-ink"
    >
      {/* the panel fills with the same liquid as the hero */}
      <motion.svg
        aria-hidden="true" viewBox="0 0 520 600" preserveAspectRatio="none" className="absolute left-[-4px] top-[-40px] h-[calc(100%+60px)] w-[calc(100%+8px)] max-w-none text-deep"
        initial={reduce ? false : { y: '100%' }} animate={{ y: 0 }} transition={{ duration: 1, ease: [0.4, 0, 0.2, 1], delay: 0.1 }}
      >
        <path className="liquid-wave" d="M-200 20 Q-175 6 -150 20 T-100 20 T-50 20 T0 20 T50 20 T100 20 T150 20 T200 20 T250 20 T300 20 T350 20 T400 20 T450 20 T500 20 T550 20 T600 20 V600 H-200 Z" fill="currentColor" />
      </motion.svg>
      <div className="relative grid gap-5 p-7 md:p-10">
        <motion.h2 {...rise(0)} id="notice-title" className="narrow text-[42px] leading-[0.98] tracking-[-0.02em] md:text-[56px]">{t('notice.title')}</motion.h2>
        <motion.p {...rise(1)} className="text-lg leading-[1.5]">{t('notice.what')}</motion.p>
        <motion.p {...rise(2)} className="text-deep-muted">{t('notice.safe')}</motion.p>
        <motion.div {...rise(3)} className="mt-2 flex flex-col gap-3 sm:flex-row">
          <button type="button" autoFocus onClick={close} className="ui flex-1 rounded-sm bg-deep-accent px-5 py-4 text-sm text-deep">{t('notice.enter')}</button>
          <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer" className="ui flex-1 rounded-sm border border-deep-ink/40 px-5 py-4 text-center text-sm">{t('notice.portfolio')}</a>
        </motion.div>
        <motion.p {...rise(4)} className="text-sm text-deep-muted">{t('notice.by')}</motion.p>
      </div>
    </dialog>
  );
}
