import { useId } from 'react';
import { motion, useTransform, isMotionValue, motionValue } from 'framer-motion';
import { NOTES } from '../data/notes';
import { useLang } from '../lib/useLang';

// Drawn bottles, jars and tubes for every product: thick glass, a liquid you can move, a cap in its own
// material and a label that really prints the notes or the percentages.
// viewBox is 200 x 300. `level` (0-1, number or MotionValue) sets how full the glass is.
// `lift` (MotionValue, 0-1) takes the cap off. `wave`: true moves the liquid, 'hover' only inside a hovered .group.

// a constant motion value so useTransform can be called unconditionally
const fallbackMV = motionValue(0.8);
const zero = motionValue(0);

/** Rounded box as a path, so the glass and its cavity can both be clipped to. */
const box = (x, y, w, h, r, rb = r) =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - rb} Q${x + w} ${y + h} ${x + w - rb} ${y + h} H${x + rb} Q${x} ${y + h} ${x} ${y + h - rb} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;

// body: outer glass. inner: the cavity that holds the liquid. top/bottom: the liquid's range.
const SHAPES = {
  // fragrances: one silhouette each
  round: { body: box(34, 108, 132, 168, 44), inner: box(43, 117, 114, 142, 36), top: 117, bottom: 259, neck: [84, 90, 32, 20], label: [58, 158, 84, 82], glint: [48, 142, 92] },
  square: { body: box(40, 112, 120, 164, 5), inner: box(49, 121, 102, 134, 3), top: 121, bottom: 255, neck: [86, 94, 28, 20], label: [58, 150, 84, 88], glint: [53, 128, 118] },
  tall: { body: box(60, 84, 80, 192, 12), inner: box(68, 92, 64, 164, 8), top: 92, bottom: 256, neck: [87, 68, 26, 18], label: [70, 138, 60, 92], glint: [72, 100, 146] },
  drop: { body: 'M88 104 H112 C116 128 164 150 164 208 C164 252 138 276 100 276 C62 276 36 252 36 208 C36 150 84 128 88 104 Z', inner: 'M94 112 H106 C112 138 154 158 154 208 C154 242 132 259 100 259 C68 259 46 242 46 208 C46 158 88 138 94 112 Z', top: 126, bottom: 259, neck: [86, 88, 28, 20], label: [62, 176, 76, 68], glint: [54, 188, 34] },
  disc: { body: 'M100 100 C152 100 176 140 176 188 C176 240 146 276 100 276 C54 276 24 240 24 188 C24 140 48 100 100 100 Z', inner: 'M100 110 C146 110 166 146 166 186 C166 232 140 260 100 260 C60 260 34 232 34 186 C34 146 54 110 100 110 Z', top: 112, bottom: 260, neck: [84, 84, 32, 20], label: [58, 146, 84, 80], glint: [42, 164, 52] },
  shoulder: { body: 'M82 100 H118 C120 116 152 116 152 146 V264 Q152 276 140 276 H60 Q48 276 48 264 V146 C48 116 80 116 82 100 Z', inner: 'M89 108 H111 C113 124 143 124 143 150 V250 Q143 257 136 257 H64 Q57 257 57 250 V150 C57 124 87 124 89 108 Z', top: 118, bottom: 257, neck: [85, 84, 30, 18], label: [62, 156, 76, 84], glint: [61, 156, 88] },
  // skincare
  dropper: { body: box(54, 138, 92, 138, 20), inner: box(61, 145, 78, 118, 15), top: 145, bottom: 263, neck: [84, 122, 32, 18], label: [62, 168, 76, 80], glint: [65, 164, 84] },
  bottle: { body: box(56, 96, 88, 180, 16), inner: box(63, 103, 74, 158, 11), top: 103, bottom: 261, neck: [82, 82, 36, 16], label: [64, 142, 72, 92], glint: [67, 116, 130] },
  jar: { body: box(30, 166, 140, 110, 20), inner: box(42, 174, 116, 82, 14), top: 168, bottom: 256, label: [56, 186, 88, 62], glint: [36, 188, 62] },
  tube: { top: 34, bottom: 232, label: [68, 84, 64, 100], opaque: true },
  vial: { body: box(82, 74, 36, 202, 8, 16), inner: box(87, 79, 26, 190, 5, 12), top: 84, bottom: 269, neck: [88, 62, 24, 14], label: [83, 176, 34, 62], glint: [89, 92, 76] },
};

const CAPS = {
  stone: { fill: '#55645A', d: 'M66 62 C64 38 84 28 102 30 C124 30 138 42 134 64 C132 84 120 92 100 92 C80 92 68 84 66 62 Z', marks: 'M78 50 q14 -8 30 -4 M84 70 q18 6 36 -2' },
  charred: { fill: '#2B2623', d: box(72, 34, 56, 62, 3), marks: 'M80 36 V94 M88 36 V94 M96 36 V94 M104 36 V94 M112 36 V94 M120 36 V94' },
  resin: { fill: '#C97F2B', d: 'M100 26 A33 33 0 0 1 133 59 C133 78 118 90 100 90 C82 90 67 78 67 59 A33 33 0 0 1 100 26 Z', marks: '' },
  pearl: { fill: '#D9D3E2', d: 'M100 22 A32 32 0 0 1 100 86 A32 32 0 0 1 100 22 Z', marks: '' },
  ceramic: { fill: '#EFE6D6', d: box(66, 56, 68, 32, 14), marks: 'M74 72 H126' },
  cedar: { fill: '#B87A50', d: box(76, 24, 48, 62, 5), marks: 'M84 26 q-4 28 1 58 M93 26 q5 24 0 58 M103 26 q-3 30 1 58 M113 26 q4 26 0 58' },
  steel: { fill: '#8FA098', d: box(76, 34, 48, 50, 4), marks: '' },
  vial: { fill: '#2E4139', d: box(84, 34, 32, 32, 4), marks: '' },
};

// which cap closes which product
const CAP_FOR = {
  'salt-fig': 'stone', 'black-tea-smoke': 'charred', 'orange-blossom-noon': 'resin',
  'cold-iris': 'pearl', 'cardamom-milk': 'ceramic', 'wet-cedar': 'cedar',
};

const shortName = (name) => name.replace('Mineral Sunscreen SPF 30', 'Sunscreen SPF 30');

/** Break a product name into lines of at most `max` characters. */
function wrap(text, max) {
  const lines = [''];
  for (const w of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && `${last} ${w}`.length > max) lines.push(w); else lines[lines.length - 1] = last ? `${last} ${w}` : w;
  }
  return lines;
}

const SANS = { fontFamily: 'var(--font-sans)', fontStretch: '75%', fontVariationSettings: '"wdth" 75', fontWeight: 550 };
const SERIF = { fontFamily: 'var(--font-serif)' };
const INK = 'var(--color-ink)';

function Label({ p, x, y, w, h, uid }) {
  const { pick } = useLang();
  if (p.type === 'fragrance') {
    const lines = wrap(p.name, w < 64 ? 7 : 9);
    const fs = Math.min(15, (w - 8) / (Math.max(...lines.map((l) => l.length)) * 0.44));
    return (
      <g>
        <rect x={x} y={y} width={w} height={h} rx="1.5" fill="var(--color-surface)" />
        {lines.map((l, i) => <text key={l} x={x + 6} y={y + 6 + fs * (i + 0.8)} fontSize={fs} style={SANS} fill={INK}>{l}</text>)}
        {['top', 'heart', 'base'].map((s, i) => (
          <text key={s} x={x + 6} y={y + h - 19 + i * 6.4} fontSize="4.6" style={SERIF} fill={INK}>{p.notes[s].map((k) => pick(NOTES[k])).join(', ')}</text>
        ))}
        <rect x={x} y={y} width={w} height={h} rx="1.5" fill={`url(#s${uid})`} opacity=".28" />
      </g>
    );
  }
  // skincare: the amount is the loudest thing on the label, the way the house says it is
  const [lead, second] = p.key[0].amount ? p.key : [p.key[1], p.key[0]];
  const big = Math.min(38, w / 2.1);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="1.5" fill="var(--color-surface)" />
      <text x={x + 6} y={y + 4 + big * 0.78} fontSize={big} style={SANS} letterSpacing="-.03em" fill={INK}>{lead.amount}</text>
      <text x={x + 6.5} y={y + 13 + big * 0.78} fontSize="6.6" style={SERIF} fill={INK}>{pick(lead.name)}</text>
      {second && h > 66 && <text x={x + 6.5} y={y + 21 + big * 0.78} fontSize="5.4" style={SERIF} fill={INK} opacity=".75">{pick(second.name)} {second.amount}</text>}
      <text x={x + 6.5} y={y + h - 6} fontSize={Math.min(7, (w - 13) / (shortName(p.name).length * 0.42))} style={SANS} fill={INK}>{shortName(p.name)}</text>
      <rect x={x} y={y} width={w} height={h} rx="1.5" fill={`url(#s${uid})`} opacity=".28" />
    </g>
  );
}

function Cap({ kind, uid }) {
  const c = CAPS[kind];
  return (
    <g>
      <path d={c.d} fill={c.fill} />
      {c.marks && <path d={c.marks} fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="1.4" strokeLinecap="round" />}
      <path d={c.d} fill={`url(#s${uid})`} />
      <path d={c.d} fill="none" stroke="#fff" strokeOpacity=".16" />
    </g>
  );
}

export default function ProductArt({ product, level = 0.82, lift, wave = false, label = true, ground = true, className = '', title }) {
  const uid = useId().replace(/:/g, '');
  const shape = product.shape;
  const s = SHAPES[shape] ?? SHAPES.round;
  const h = s.bottom - s.top;
  const lv = isMotionValue(level) ? level : null;
  const staticY = s.top + (1 - (lv ? 0.8 : level)) * h - 6;
  const motionY = useTransform(lv ?? fallbackMV, (v) => s.top + (1 - v) * h - 6);
  const y = lv ? motionY : staticY;
  const capY = useTransform(lift ?? zero, [0, 1], [0, -46]);
  const capRotate = useTransform(lift ?? zero, [0, 1], [0, 16]);
  const capOpacity = useTransform(lift ?? zero, [0, 0.55, 1], [1, 1, 0]);
  const amber = product.slug === 'vitamin-c-serum';
  const glass = amber ? '#8F5416' : '#ffffff';
  const waveCls = wave === 'hover' ? 'liquid-wave liquid-wave-hover' : wave ? 'liquid-wave' : '';
  const wide = shape === 'vial' ? 22 : shape === 'tube' ? 40 : shape === 'tall' || shape === 'dropper' || shape === 'bottle' ? 50 : shape === 'drop' ? 54 : 68;
  const isVial = shape === 'vial';

  return (
    <svg viewBox={isVial ? '70 28 60 256' : '0 0 200 300'} overflow="visible" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <defs>
        {s.inner && <clipPath id={`b${uid}`}><path d={s.inner} /></clipPath>}
        {/* light from the left: used on caps, labels and tubes */}
        <linearGradient id={`s${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".3" /><stop offset=".12" stopColor="#fff" stopOpacity=".06" />
          <stop offset=".26" stopColor="#fff" stopOpacity=".42" /><stop offset=".42" stopColor="#fff" stopOpacity=".04" />
          <stop offset=".75" stopColor="#000" stopOpacity=".12" /><stop offset="1" stopColor="#000" stopOpacity=".42" />
        </linearGradient>
        {/* glass wall: dark at the very edge, bright just inside it */}
        <linearGradient id={`g${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#1E2B25" stopOpacity=".34" /><stop offset=".035" stopColor="#fff" stopOpacity=".75" />
          <stop offset=".1" stopColor="#fff" stopOpacity=".16" /><stop offset=".88" stopColor="#fff" stopOpacity=".08" />
          <stop offset=".965" stopColor="#fff" stopOpacity=".6" /><stop offset="1" stopColor="#1E2B25" stopOpacity=".42" />
        </linearGradient>
        {/* depth inside the liquid */}
        <linearGradient id={`d${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#1E2B25" stopOpacity=".34" /><stop offset=".16" stopColor="#1E2B25" stopOpacity=".04" />
          <stop offset=".4" stopColor="#fff" stopOpacity=".2" /><stop offset=".7" stopColor="#1E2B25" stopOpacity=".05" />
          <stop offset="1" stopColor="#1E2B25" stopOpacity=".4" />
        </linearGradient>
        <radialGradient id={`c${uid}`}>
          <stop offset="0" stopColor={product.liquid} stopOpacity=".95" /><stop offset=".55" stopColor={product.liquid} stopOpacity=".4" /><stop offset="1" stopColor={product.liquid} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* the light the liquid throws on the ground, then the contact shadow */}
      {ground && !s.opaque && <ellipse cx="112" cy="279" rx={wide * 1.35} ry="11" fill={`url(#c${uid})`} />}
      {ground && <ellipse cx="100" cy="277" rx={wide} ry="4" fill={INK} opacity=".3" />}

      {shape === 'tube' ? (
        <g>
          <path d="M50 26 H150 L149 36 C147 110 132 190 127 236 H73 C68 190 53 110 51 36 Z" fill={product.liquid} />
          <path d="M50 26 H150 L149 36 C147 110 132 190 127 236 H73 C68 190 53 110 51 36 Z" fill={`url(#s${uid})`} opacity=".75" />
          <path d="M50 26 H150 L149 38 H51 Z" fill={INK} opacity=".12" />
          <path d="M58 27 V37 M66 27 V37 M74 27 V37 M82 27 V37 M90 27 V37 M98 27 V37 M106 27 V37 M114 27 V37 M122 27 V37 M130 27 V37 M138 27 V37 M146 27 V37" stroke={INK} strokeOpacity=".25" />
          <path d="M60 46 C66 110 78 180 82 230" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
          <path d={box(68, 234, 64, 42, 5)} fill="#2E4139" /><path d={box(68, 234, 64, 42, 5)} fill={`url(#s${uid})`} />
        </g>
      ) : (
        <g>
          {/* neck and collar */}
          {s.neck && <><rect x={s.neck[0]} y={s.neck[1]} width={s.neck[2]} height={s.neck[3]} rx="2" fill="#A9B7AE" /><rect x={s.neck[0]} y={s.neck[1]} width={s.neck[2]} height={s.neck[3]} rx="2" fill={`url(#s${uid})`} /></>}

          <path d={s.body} fill={glass} fillOpacity={amber ? 0.62 : 0.34} />
          <g clipPath={`url(#b${uid})`}>
            {product.type === 'fragrance' && !isVial && <path d={`M100 ${s.top - 10} Q102 ${s.top + h * 0.6} 92 ${s.bottom - 6}`} fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3.4" />}
            <motion.g style={{ y }}>
              <g className={waveCls}>
                <path d="M-200 7 Q-175 1 -150 7 T-100 7 T-50 7 T0 7 T50 7 T100 7 T150 7 T200 7 T250 7 T300 7 T350 7 T400 7 V320 H-200 Z" fill={product.liquid} fillOpacity={amber ? 0.7 : 0.93} />
                <path d="M-200 7 Q-175 1 -150 7 T-100 7 T-50 7 T0 7 T50 7 T100 7 T150 7 T200 7 T250 7 T300 7 T350 7 T400 7" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2" />
              </g>
              <rect x="20" y="8" width="160" height="320" fill={`url(#d${uid})`} />
            </motion.g>
          </g>
          {/* thick base picks up the liquid's colour */}
          {!isVial && <ellipse cx="100" cy={(s.bottom + 276) / 2 + 1} rx={wide * 0.62} ry="4.4" fill={product.liquid} opacity=".75" />}
          {!isVial && <ellipse cx="88" cy={(s.bottom + 276) / 2 - 1} rx={wide * 0.34} ry="1.5" fill="#fff" opacity=".8" />}
          <path d={s.body} fill={`url(#g${uid})`} />
          <path d={s.inner} fill="none" stroke="#fff" strokeOpacity=".4" />
          <path d={s.body} fill="none" stroke={INK} strokeOpacity=".28" />
        </g>
      )}

      {label && s.label && (isVial
        ? <rect x={s.label[0]} y={s.label[1]} width={s.label[2]} height={s.label[3]} fill="var(--color-surface)" opacity=".92" />
        : <Label p={product} x={s.label[0]} y={s.label[1]} w={s.label[2]} h={s.label[3]} uid={uid} />)}
      {label && isVial && <text x={s.label[0] + 22} y={s.label[1] + 57} fontSize={Math.min(11, 54 / (product.name.length * 0.42))} transform={`rotate(-90 ${s.label[0] + 22} ${s.label[1] + 57})`} style={SANS} fill={INK}>{product.name}</text>}

      {/* one long soft highlight on the glass */}
      {s.glint && <rect x={s.glint[0]} y={s.glint[1]} width={isVial ? 2.4 : 4.5} height={s.glint[2]} rx="2.2" fill="#fff" opacity=".75" />}

      {shape === 'jar' && <><path d={box(26, 124, 148, 44, 7)} fill="#2E4139" /><path d={box(26, 124, 148, 44, 7)} fill={`url(#s${uid})`} /><path d="M30 158 H170" stroke="#000" strokeOpacity=".3" /></>}
      {shape === 'dropper' && (
        <>
          <path d="M86 98 C84 82 83 66 86 54 C88 42 112 42 114 54 C117 66 116 82 114 98 Z" fill="#33443C" /><path d="M86 98 C84 82 83 66 86 54 C88 42 112 42 114 54 C117 66 116 82 114 98 Z" fill={`url(#s${uid})`} />
          <path d={box(78, 96, 44, 32, 3)} fill="#8FA098" /><path d="M84 97 V127 M90 97 V127 M96 97 V127 M102 97 V127 M108 97 V127 M114 97 V127" stroke="#000" strokeOpacity=".16" strokeWidth="1.6" /><path d={box(78, 96, 44, 32, 3)} fill={`url(#s${uid})`} />
        </>
      )}
      {shape !== 'jar' && shape !== 'dropper' && shape !== 'tube' && (
        <motion.g style={lift ? { y: capY, rotate: capRotate, opacity: capOpacity } : undefined}>
          <Cap kind={isVial ? 'vial' : CAP_FOR[product.slug] ?? 'steel'} uid={uid} />
        </motion.g>
      )}
    </svg>
  );
}
