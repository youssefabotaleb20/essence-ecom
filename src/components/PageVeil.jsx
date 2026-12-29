import { PresenceContext, motion, useReducedMotion } from 'framer-motion';
import { ease } from '../lib/motion';
import { firstScreen } from '../lib/firstScreen';

// Route change: a deep-green veil rises over the old page, then lifts off the new one.
export default function PageVeil({ children }) {
  const reduce = useReducedMotion();
  if (reduce) return children;
  return (
    <>
      {/* Only the veil takes part in the exit. Without this, a part of the page that finishes downloading
          during the exit would join it late, and the old page would never leave. */}
      <PresenceContext.Provider value={null}>{children}</PresenceContext.Provider>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[55] origin-top bg-deep"
        initial={firstScreen.showing() ? false : { scaleY: 1 }} animate={{ scaleY: 0, transition: { duration: 0.6, ease, delay: 0.05 } }}
        exit={{ scaleY: 0 }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[55] origin-bottom bg-deep"
        initial={{ scaleY: 0 }} animate={{ scaleY: 0 }}
        exit={{ scaleY: 1, transition: { duration: 0.45, ease } }}
      />
    </>
  );
}
