import { motion } from 'framer-motion';
import { MOLECULES } from '../data/molecules';
import { ease } from '../lib/motion';

// A skincare ingredient drawn as what it is: its skeletal formula, bond by bond.
// pH is a scale and zinc oxide is a crystal, so those two get their own drawing.

const MAX_W = 460; // long chains (squalane, ceramide) run out of the frame instead of shrinking to nothing

export default function MoleculeArt({ art, className = '', delay = 0, draw = true }) {
  const line = (i, total) => (draw
    ? { initial: { pathLength: 0, opacity: 0 }, whileInView: { pathLength: 1, opacity: 1 }, viewport: { once: true }, transition: { duration: 0.5, ease, delay: delay + (i / total) * 0.9 } }
    : {});
  const pop = (i, total) => (draw
    ? { initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: { once: true }, transition: { duration: 0.4, delay: delay + 0.35 + (i / total) * 0.9 } }
    : {});

  if (art === 'ph') return <PhScale className={className} line={line} pop={pop} />;
  if (art === 'zincOxide') return <Crystal className={className} line={line} pop={pop} />;

  const m = MOLECULES[art];
  if (!m) return null;
  const cut = m.w > MAX_W;
  const xs = m.atoms.map((a) => a[0]);
  const mid = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : m.w / 2;
  const x0 = cut ? Math.max(0, Math.min(m.w - MAX_W, mid - MAX_W / 2)) : 0;
  const w = Math.min(MAX_W, m.w);
  const fade = cut
    ? { maskImage: `linear-gradient(to right, ${x0 > 0 ? 'transparent' : '#000'}, #000 18%, #000 82%, ${x0 + w < m.w ? 'transparent' : '#000'})` }
    : undefined;
  return (
    <svg viewBox={`${x0} 0 ${w} ${m.h}`} className={className} style={fade} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      {m.bonds.map((d, i) => <motion.path key={i} d={d} {...line(i, m.bonds.length)} />)}
      {m.atoms.map(([x, y, label, anchor], i) => (
        <motion.text key={i} x={x} y={y + 5.2} textAnchor={anchor} fontSize="15" className="ui" fill="currentColor" stroke="none" {...pop(i, m.atoms.length)}>{label}</motion.text>
      ))}
    </svg>
  );
}

/** 0 to 14 with the toner's 3.8 marked. */
function PhScale({ className, line, pop }) {
  const x = (v) => 16 + v * 26;
  return (
    <svg viewBox="0 0 396 96" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <motion.path d={`M${x(0)} 62 H${x(14)}`} {...line(0, 16)} />
      {Array.from({ length: 15 }, (_, i) => <motion.path key={i} d={`M${x(i)} 62 V${i % 7 ? 54 : 46}`} {...line(i, 16)} />)}
      {[0, 7, 14].map((v) => <motion.text key={v} x={x(v)} y="86" textAnchor="middle" fontSize="15" className="ui" fill="currentColor" stroke="none" {...pop(v, 15)}>{v}</motion.text>)}
      <motion.g {...pop(10, 12)}>
        <path d={`M${x(3.8)} 62 C${x(3.8)} 62 ${x(3.8) - 13} 42 ${x(3.8) - 13} 30 a13 13 0 0 1 26 0 C${x(3.8) + 13} 42 ${x(3.8)} 62 ${x(3.8)} 62 Z`} fill="currentColor" stroke="none" />
      </motion.g>
    </svg>
  );
}

/** Zinc oxide: a hexagonal lattice of zinc and oxygen, each bonded to the other. */
function Crystal({ className, line, pop }) {
  const s = 34, atoms = [], bonds = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 9; col++) {
      const x = 20 + col * s * 0.87, up = (row + col) % 2;
      const y = 20 + row * s * 1.5 + (up ? 0 : s * 0.5);
      atoms.push([x, y, up]);
      if (col < 8) bonds.push(`M${x} ${y}L${x + s * 0.87} ${20 + row * s * 1.5 + (up ? s * 0.5 : 0)}`);
      if (!up && row < 2) bonds.push(`M${x} ${y}V${y + s}`);
    }
  }
  return (
    <svg viewBox="0 0 278 160" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      {bonds.map((d, i) => <motion.path key={i} d={d} {...line(i, bonds.length)} />)}
      {atoms.map(([x, y, zn], i) => <motion.circle key={i} cx={x} cy={y} r={zn ? 8 : 5} fill={zn ? 'currentColor' : 'var(--color-deep-accent)'} stroke="none" {...pop(i, atoms.length)} />)}
    </svg>
  );
}
