import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import ProductArt from './ProductArt';
import NoteArt from './NoteArt';
import MoleculeArt from './MoleculeArt';
import { C } from '../lib/tokens';
import { ease, useFinePointer } from '../lib/motion';

/**
 * The signature section. A tall scroll track with a sticky stage: as you scroll, the ground moves
 * from sage to bottle green and the notes (or key ingredients) play in order, top to heart to base.
 * Fragrances: the bottle opens, the raw materials of each stage drift in beside it and are drawn into
 * its neck when the next stage starts. Skincare: each ingredient's molecule draws itself.
 *
 * stages: [{ id, label, words: string[], line, notes?: string[], art?: string, big? }]
 */
export default function AccordScroller({ product, stages, id, labelledBy, title, titleLink }) {
  const track = useRef(null);
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });

  const n = stages.length;
  const [active, setActive] = useState(0);

  // one ground colour per stage: first is sage, last is bottle green, any between is the mid tone
  const stageColors = n === 1 ? [C.mid] : stages.map((_, i) => (i === 0 ? C.bg : i === n - 1 ? C.deep : C.mid));
  const input = [0];
  const output = [stageColors[0]];
  for (let i = 1; i < n; i++) {
    input.push(i / n - 0.025, i / n + 0.025);
    output.push(stageColors[i - 1], stageColors[i]);
  }
  input.push(1); output.push(stageColors[n - 1]);
  const bg = useTransform(p, input, output);
  const deep = stageColors[active] === C.deep;

  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.min(n - 1, Math.max(0, Math.floor(v * n)))));

  // every stage poured in raises the level a little
  const level = useTransform(p, [0, 1], [0.5, 0.88]);
  const lift = useTransform(p, [0, 0.1, 0.94, 1], [0, 1, 1, 0]);
  const artRotate = useTransform(p, [0, 1], [-3, 3]);
  const drift = useTransform(p, [0, 1], [0, 120]);
  const fragrance = product.type === 'fragrance';

  // pointer tilt for the bottle on desktop
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const onMove = (e) => {
    if (!fine || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({ x: ((e.clientX - r.left) / r.width - 0.5) * 14, y: ((e.clientY - r.top) / r.height - 0.5) * -10 });
  };

  const stage = stages[active];

  return (
    <section ref={track} id={id} aria-labelledby={labelledBy} className="relative" style={{ height: `${60 + n * 90}svh` }}>
      {/* the whole sequence for screen readers; the moving stage below is decoration */}
      <ol className="sr-only">{stages.map((s) => <li key={s.id}>{s.label}: {s.big} {s.words.join(', ')}. {s.line}</li>)}</ol>

      <motion.div
        data-tone={deep ? 'deep' : 'light'}
        className={`sticky top-0 flex h-[100svh] flex-col overflow-hidden transition-colors duration-500 ${deep ? 'on-deep text-deep-ink' : 'text-ink'}`}
        style={{ backgroundColor: bg }}
        onPointerMove={onMove}
      >
        {title && (
          <div className="gutter absolute inset-x-0 top-0 z-10 mx-auto max-w-[1440px] pt-[76px] md:pt-24">
            <Link to={titleLink} className="semi font-sans text-lg underline decoration-current/30 underline-offset-[6px] transition-colors hover:decoration-current md:text-2xl">{title}</Link>
          </div>
        )}
        <div aria-hidden="true" className={`gutter relative mx-auto grid h-full w-full max-w-[1440px] grid-rows-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:grid-rows-1 ${title ? 'pt-28 md:pt-24' : 'pt-20 md:pt-16'}`}>
          {/* text side */}
          <div className="relative z-10 row-start-2 flex min-w-0 flex-col justify-end pb-[max(84px,env(safe-area-inset-bottom,0px))] md:row-start-1 md:justify-center md:pb-16">
            <div className={`relative md:min-h-[56svh] ${fragrance ? 'min-h-[34svh]' : 'min-h-[46svh]'}`}>
              <AnimatePresence mode="popLayout">
                <motion.div key={stage.id} className="absolute inset-x-0 bottom-0 md:bottom-auto md:top-1/2 md:-translate-y-1/2"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35 } }}
                >
                  {stage.art && <MoleculeArt key={stage.art} art={stage.art} delay={0.35} className="mb-5 h-[88px] w-auto max-w-full md:mb-8 md:h-[17svh]" />}
                  {stage.big && (
                    <motion.p
                      className="narrow tabular font-sans text-[24vw] leading-[0.82] tracking-[-0.04em] md:text-[min(12vw,24svh)]"
                      initial={{ filter: 'blur(18px)', opacity: 0, fontVariationSettings: '"wdth" 125' }}
                      animate={{ filter: 'blur(0px)', opacity: 1, fontVariationSettings: '"wdth" 75' }}
                      transition={{ duration: 0.9, ease }}
                    >
                      {stage.big}
                    </motion.p>
                  )}
                  <p className={`font-sans leading-[0.94] tracking-[-0.025em] ${stage.big ? 'text-[10vw] md:text-[5vw]' : 'text-[15vw] md:text-[min(8.4vw,17svh)]'}`}>
                    {stage.words.map((w, i) => (
                      <span key={w} className="block overflow-hidden pb-[0.12em] -mb-[0.06em]">
                        <motion.span
                          className="narrow block"
                          initial={{ y: '105%', filter: 'blur(10px)', fontVariationSettings: '"wdth" 110' }}
                          animate={{ y: '0%', filter: 'blur(0px)', fontVariationSettings: '"wdth" 75' }}
                          transition={{ duration: 0.85, ease, delay: 0.08 + i * 0.09 }}
                        >
                          {w}
                        </motion.span>
                      </span>
                    ))}
                  </p>
                  <motion.p
                    className="mt-4 max-w-[38ch] text-base md:mt-6 md:text-xl"
                    initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, ease, delay: 0.3 }}
                  >
                    {stage.line}
                  </motion.p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* the scent's own clock: one segment per stage, filling as you scroll */}
            <div className="mt-7 grid gap-2 md:mt-10" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
              {stages.map((s, i) => <Segment key={s.id} i={i} n={n} progress={p} active={i === active} short={s.short} when={s.when} />)}
            </div>
          </div>

          {/* bottle side */}
          <div className="pointer-events-none relative row-start-1 flex min-h-0 items-center justify-center md:col-start-2">
            <div className="relative aspect-square h-[min(100%,38svh)] md:h-[min(74svh,44vw)]">
              <AnimatePresence>
                {stage.notes?.map((k, i) => <Material key={k + stage.id} note={k} i={i} reduce={reduce} drift={drift} />)}
              </AnimatePresence>
              <motion.div style={{ rotate: artRotate }} className="absolute inset-0 flex justify-center">
                <motion.div animate={{ rotateY: tilt.x, rotateX: tilt.y }} transition={{ type: 'spring', stiffness: 80, damping: 15 }} style={{ transformPerspective: 900 }} className="h-full">
                  <ProductArt product={product} level={fragrance ? level : 0.82} lift={fragrance && !reduce ? lift : undefined} wave className="h-full w-auto" />
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function Segment({ i, n, progress, active, short, when }) {
  const scaleX = useTransform(progress, [i / n, (i + 1) / n], [0, 1]);
  return (
    <div className={`grid content-start gap-2 transition-opacity duration-500 ${active ? 'opacity-100' : 'opacity-65'}`}>
      <span className="relative h-[3px] bg-current/20"><motion.span className="absolute inset-0 origin-left bg-current" style={{ scaleX }} /></span>
      <span className="ui text-xs leading-snug md:text-sm">{short}{when && <span className="block opacity-80">{when}</span>}</span>
    </div>
  );
}

// Where each stage's two materials rest, as a share of the square around the bottle, and where they arrive from.
const REST = [
  { left: '7%', top: '27%', from: { left: '-22%', top: '2%' }, turn: -14, spin: -1 },
  { left: '87%', top: '66%', from: { left: '128%', top: '88%' }, turn: 12, spin: 1 },
];

/** One raw material: drifts in, turns slowly with the scroll, and is pulled into the open bottle on the way out. */
function Material({ note, i, reduce, drift }) {
  const r = REST[i % 2];
  const spin = useTransform(drift, (v) => v * 0.22 * r.spin);
  return (
    <motion.div
      className="absolute h-[42%] w-[42%] md:h-[38%] md:w-[38%]"
      style={{ x: '-50%', y: '-50%' }}
      initial={reduce ? { left: r.left, top: r.top, opacity: 0 } : { left: r.from.left, top: r.from.top, opacity: 0, scale: 0.7, rotate: r.turn * 5 }}
      animate={{ left: r.left, top: r.top, opacity: 1, scale: 1, rotate: r.turn, transition: { duration: 1.1, ease, delay: 0.12 + i * 0.12 } }}
      exit={reduce ? { opacity: 0 } : {
        left: [r.left, '50%', '50%'], top: [r.top, '14%', '34%'], scale: [1, 0.3, 0.05], opacity: [1, 1, 0], rotate: r.turn + r.spin * 140,
        transition: { duration: 0.75, ease: [0.5, 0, 0.6, 1], times: [0, 0.68, 1], delay: i * 0.08 },
      }}
    >
      <motion.div style={reduce ? undefined : { rotate: spin }} className="h-full w-full"><NoteArt note={note} className="h-full w-full" /></motion.div>
    </motion.div>
  );
}
