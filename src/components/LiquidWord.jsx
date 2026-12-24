import { useRef } from 'react';
import { motion, useMotionTemplate, useReducedMotion, useScroll, useSpring, useTime, useTransform } from 'framer-motion';
import Wordmark from './Wordmark';

/** The wordmark as an empty vessel that fills with fig-green liquid as the end of the page scrolls in. */
export default function LiquidWord() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const raw = useTransform(scrollYProgress, [0.25, 1], [0, 0.52]);
  const fill = useSpring(raw, { stiffness: 60, damping: 18 });
  const time = useTime();
  const x = useTransform(time, (ms) => (ms / 22) % 400);
  // the wave strip sits at the liquid line, the solid block hangs from its bottom edge
  const top = useTransform(fill, (f) => (1 - f) * 100);
  const maskPosition = useMotionTemplate`${x}px calc(${top}cqh - 20px), 0 calc(${top}cqh + 19px)`;
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none relative select-none text-[calc((100vw-40px)/2.52)] leading-[0.8] text-deep-line/70 md:text-[calc((100vw-80px)/2.52)]" style={{ containerType: 'size', height: '0.92em' }}>
      <Wordmark drop={false} />
      <motion.div className="fill-mask absolute inset-0 text-fig" style={reduce ? { maskImage: 'none', WebkitMaskImage: 'none' } : { maskPosition, WebkitMaskPosition: maskPosition }}>
        <Wordmark drop={false} />
      </motion.div>
    </div>
  );
}
