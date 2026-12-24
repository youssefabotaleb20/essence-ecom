import { memo } from 'react';

// A drawing of every raw material in the range, so a note is something you can see, not only read.
// All of them share a 100 x 100 viewBox, flat fills and one darker line colour per material.
// The colours belong to the materials (peel, bark, resin), so they live here and not in the design tokens.

/** Small deterministic random generator: the same note always draws the same way. */
function rng(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}
const rad = (d) => (d * Math.PI) / 180;
const n = (v) => Number(v.toFixed(1));
const polar = (cx, cy, r, deg) => [n(cx + r * Math.cos(rad(deg))), n(cy + r * Math.sin(rad(deg)))];
const range = (count) => Array.from({ length: count }, (_, i) => i);

// ---- shared pieces ----

function Citrus({ rind, pith, flesh, vein, segments = 10, leaf }) {
  const step = 360 / segments;
  return (
    <>
      {leaf && <path d="M70 22 Q84 2 98 8 Q92 28 72 28 Z" fill={leaf} />}
      {leaf && <path d="M72 26 Q82 14 94 10" fill="none" stroke={rind} strokeWidth="1" />}
      <circle cx="48" cy="54" r="42" fill={rind} />
      <circle cx="48" cy="54" r="38" fill={pith} />
      {range(segments).map((i) => {
        const a = i * step + 3, b = (i + 1) * step - 3, m = (a + b) / 2;
        const [x1, y1] = polar(48, 54, 34, a), [x2, y2] = polar(48, 54, 34, b), [cx, cy] = polar(48, 54, 5, m);
        const [v1x, v1y] = polar(48, 54, 14, m - 4), [v2x, v2y] = polar(48, 54, 28, m - 5);
        const [w1x, w1y] = polar(48, 54, 20, m + 6), [w2x, w2y] = polar(48, 54, 30, m + 6);
        return (
          <g key={i}>
            <path d={`M${cx} ${cy} L${x1} ${y1} A34 34 0 0 1 ${x2} ${y2} Z`} fill={flesh} stroke={flesh} strokeWidth="2.5" strokeLinejoin="round" />
            <path d={`M${v1x} ${v1y} L${v2x} ${v2y} M${w1x} ${w1y} L${w2x} ${w2y}`} stroke={vein} strokeWidth="1.3" strokeLinecap="round" />
          </g>
        );
      })}
    </>
  );
}

function Leaf({ x = 50, y = 90, len = 60, w = 16, rot = 0, fill, vein, veins = 5 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={`M0 0 C${-w} ${-len * 0.25} ${-w} ${-len * 0.7} 0 ${-len} C${w} ${-len * 0.7} ${w} ${-len * 0.25} 0 0 Z`} fill={fill} />
      <path d={`M0 0 C${w} ${-len * 0.25} ${w} ${-len * 0.7} 0 ${-len} Z`} fill={vein} opacity=".22" />
      <path d={`M0 4 V${-len * 0.94}`} stroke={vein} strokeWidth="1.2" strokeLinecap="round" />
      {range(veins).map((i) => {
        const at = -len * (0.16 + (i / veins) * 0.62), s = w * 0.62 * Math.sin(Math.PI * (0.24 + (i / veins) * 0.6));
        return <path key={i} d={`M0 ${n(at)} L${n(-s)} ${n(at - len * 0.1)} M0 ${n(at)} L${n(s)} ${n(at - len * 0.1)}`} stroke={vein} strokeWidth=".8" strokeLinecap="round" />;
      })}
    </g>
  );
}

function Flower({ cx, cy, r, petals = 5, fill, shade, heart, rot = 0, width = 0.62, stamens = 9 }) {
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      {range(petals).map((i) => {
        const w = r * width;
        return (
          <g key={i} transform={`rotate(${(360 / petals) * i})`}>
            <path d={`M0 0 C${n(-w)} ${n(-r * 0.35)} ${n(-w * 0.8)} ${n(-r)} 0 ${-r} C${n(w * 0.8)} ${n(-r)} ${n(w)} ${n(-r * 0.35)} 0 0 Z`} fill={fill} stroke={shade} strokeWidth=".9" />
            <path d={`M0 ${n(-r * 0.25)} V${n(-r * 0.72)}`} stroke={shade} strokeWidth=".9" strokeLinecap="round" />
          </g>
        );
      })}
      {range(stamens).map((i) => {
        const [x, y] = polar(0, 0, r * 0.3, (360 / stamens) * i + 12);
        return <g key={i}><path d={`M0 0 L${x} ${y}`} stroke={heart} strokeWidth=".8" /><circle cx={x} cy={y} r={n(r * 0.06)} fill={heart} /></g>;
      })}
      <circle r={n(r * 0.1)} fill={heart} />
    </g>
  );
}

function Berries({ at, r, fill, light, dark, crown }) {
  return at.map(([x, y, k = 1], i) => (
    <g key={i}>
      <circle cx={x} cy={y} r={r * k} fill={fill} />
      <path d={`M${n(x - r * k * 0.55)} ${n(y - r * k * 0.2)} A${n(r * k * 0.6)} ${n(r * k * 0.6)} 0 0 1 ${n(x)} ${n(y - r * k * 0.6)}`} fill="none" stroke={light} strokeWidth="1.6" strokeLinecap="round" />
      {crown && <path d={`M${x - 2.4} ${y + 1} L${x} ${y + 4} L${x + 2.4} ${y + 1} M${x} ${y + 4} V${y + 7}`} fill="none" stroke={dark} strokeWidth="1" strokeLinecap="round" />}
    </g>
  ));
}

/** A cut log: bark, wobbling rings and one crack. */
function Rings({ bark, wood, ring, seed, count = 7, crack = 40 }) {
  const rand = rng(seed);
  const wob = range(12).map(() => rand() * 0.09 - 0.045);
  const loop = (r) => {
    const pts = range(12).map((i) => polar(50, 50, r * (1 + wob[i]), i * 30));
    const mid = (a, b) => [n((a[0] + b[0]) / 2), n((a[1] + b[1]) / 2)];
    let d = `M${mid(pts[11], pts[0]).join(' ')}`;
    pts.forEach((p, i) => { d += `Q${p.join(' ')} ${mid(p, pts[(i + 1) % 12]).join(' ')}`; });
    return `${d}Z`;
  };
  const [x1, y1] = polar(50, 50, 40, crack), [x2, y2] = polar(50, 50, 12, crack + 6);
  return (
    <>
      <path d={loop(46)} fill={bark} />
      <path d={loop(41)} fill={wood} />
      {range(count).map((i) => <path key={i} d={loop(5 + ((i + rand() * 0.4) * 34) / count)} fill="none" stroke={ring} strokeWidth={i % 3 ? 0.9 : 1.7} />)}
      <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={bark} strokeWidth="1.8" strokeLinecap="round" />
    </>
  );
}

/** Split sticks of wood, tied by nothing, seen at an angle. */
function Sticks({ face, side, grain, end }) {
  return [[14, 62, -14, 74], [22, 42, 6, 66], [20, 22, -8, 64]].map(([x, y, r, w], i) => (
    <g key={i} transform={`rotate(${r} 50 ${y})`}>
      <path d={`M${x} ${y} h${w} l6 5 v9 h${-w} l-6 -5 z`} fill={side} />
      <path d={`M${x} ${y} h${w} l6 5 h${-w} z`} fill={face} />
      <path d={`M${x} ${y} l6 5 v9 l-6 -5 z`} fill={end} />
      <path d={`M${x + 14} ${y + 8} h${w - 22} M${x + 10} ${y + 11.5} h${w - 34} M${x + 18} ${y + 2.4} h${w - 26}`} stroke={grain} strokeWidth=".9" strokeLinecap="round" />
    </g>
  ));
}

/** Broken lumps of resin with a lit face. */
function Resin({ body, lit, dark }) {
  return (
    <>
      <path d="M10 66 L22 44 L42 40 L52 58 L44 80 L20 82 Z" fill={body} />
      <path d="M22 44 L42 40 L36 56 L20 62 Z" fill={lit} />
      <path d="M36 56 L52 58 L44 80 Z" fill={dark} />
      <path d="M46 34 L62 14 L82 22 L88 44 L70 56 L52 50 Z" fill={body} />
      <path d="M62 14 L82 22 L70 34 L54 34 Z" fill={lit} />
      <path d="M70 34 L88 44 L70 56 Z" fill={dark} />
      <path d="M58 72 L70 64 L84 70 L82 84 L66 88 Z" fill={body} />
      <path d="M70 64 L84 70 L72 76 L62 74 Z" fill={lit} />
    </>
  );
}

function Twig({ d, stroke, w = 2 }) { return <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />; }

// ---- one entry per note ----

function Vetiver() {
  const rand = rng(11);
  return (
    <>
      {range(17).map((i) => {
        const x = 26 + i * 3, s = (i - 8) * 3.4, a = rand() * 10 - 5, b = rand() * 14 - 7;
        return <Twig key={i} stroke={i % 3 ? '#A98B5D' : '#7C6138'} w={i % 4 ? 1.4 : 2.2} d={`M${n(46 + (i - 8) * 0.7)} 26 C${n(x + a)} 44 ${n(x + s * 0.3 - a)} 58 ${n(x + s * 0.5 + b)} ${n(80 + rand() * 16)}`} />;
      })}
      <path d="M36 28 Q46 34 58 28 L56 18 Q46 22 38 18 Z" fill="#7C6138" />
      {[-16, -7, 2, 11, 20].map((r) => <Twig key={r} stroke="#7F9A5E" w={2.4} d={`M47 20 Q${47 + r * 0.4} 10 ${47 + r} 2`} />)}
    </>
  );
}

function Oakmoss() {
  const lines = [];
  const grow = (x, y, a, len, d) => {
    const [x2, y2] = polar(x, y, len, a);
    lines.push([x, y, x2, y2, d]);
    if (d === 0) return;
    grow(x2, y2, a - 24 - d * 3, len * 0.76, d - 1);
    grow(x2, y2, a + 26 + (d % 2) * 7, len * 0.72, d - 1);
  };
  grow(50, 94, -112, 23, 4); grow(50, 94, -66, 21, 4);
  return lines.map(([x1, y1, x2, y2, d], i) => <Twig key={i} stroke={d % 2 ? '#8FA085' : '#A9B79C'} w={1.6 + d * 1.1} d={`M${x1} ${y1} L${x2} ${y2}`} />);
}

function Cypress() {
  return (
    <>
      <Twig stroke="#5B4A33" w={2.4} d="M20 94 Q42 62 74 10" />
      {range(9).map((i) => {
        const t = i / 8, x = 26 + t * 46, y = 84 - t * 72, l = 25 * (1 - t * 0.62);
        return <g key={i}><Twig stroke="#4F7259" w={4.4} d={`M${n(x)} ${n(y)} q${n(-l * 0.4)} ${n(-l * 0.7)} ${n(-l)} ${n(-l * 0.62)}`} /><Twig stroke="#6B8E70" w={4.4} d={`M${n(x)} ${n(y)} q${n(l * 0.6)} ${n(l * 0.12)} ${n(l)} ${n(-l * 0.3)}`} /></g>;
      })}
      {[[66, 70, 11], [84, 56, 8]].map(([x, y, r]) => (
        <g key={x}><circle cx={x} cy={y} r={r} fill="#8A6F4C" /><path d={`M${x - r} ${y} H${x + r} M${x} ${y - r} V${y + r} M${x - r * 0.7} ${y - r * 0.7} L${x + r * 0.7} ${y + r * 0.7}`} stroke="#5B4A33" strokeWidth="1.2" /></g>
      ))}
    </>
  );
}

const FIG = 'M50 94 L50 80 C40 86 28 84 22 74 C27 70 32 68 37 67 C25 68 11 60 7 46 C17 42 27 45 35 51 C27 40 26 24 34 13 C41 18 45 27 46 37 C46 25 49 13 56 5 C63 14 64 27 61 40 C66 31 74 24 84 22 C87 34 80 47 69 55 C78 51 88 53 95 59 C89 70 76 74 64 70 C70 73 75 77 77 83 C68 87 57 86 50 80 Z';

const ART = {
  bergamot: <Citrus rind="#A9B84B" pith="#EEF0D2" flesh="#D3DB86" vein="#EEF0C4" segments={11} leaf="#5F7F52" />,
  lemon: (
    <>
      <path d="M8 56 Q14 26 46 22 Q74 20 86 44 Q94 48 95 56 Q90 62 84 64 Q70 88 42 84 Q16 80 8 56 Z" fill="#E9C93F" />
      <path d="M18 48 Q28 30 48 29" fill="none" stroke="#F8EBA6" strokeWidth="4" strokeLinecap="round" />
      {[[34, 60], [46, 70], [60, 62], [54, 48], [70, 50], [66, 74], [30, 72], [42, 50]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.1" fill="#C5A324" />)}
      <Leaf x={10} y={54} len={36} w={10} rot={18} fill="#5F7F52" vein="#3B573A" veins={4} />
    </>
  ),
  mandarin: <Citrus rind="#E08A2E" pith="#FBEBCF" flesh="#F0A648" vein="#FAD9A0" segments={9} leaf="#5F7F52" />,
  grapefruit: <Citrus rind="#E9BE5E" pith="#FAEFDB" flesh="#DE7F6B" vein="#F2B5A2" segments={11} />,
  pinkPepper: (
    <>
      <Twig stroke="#6E6A45" w={2} d="M50 4 Q46 36 52 62 M49 24 Q34 28 26 42 M49 34 Q64 36 74 48 M50 48 Q38 54 34 68 M52 60 Q62 66 66 78 M52 62 L48 84" />
      <Berries at={[[26, 46], [74, 52, 1.1], [34, 72, 1.05], [66, 82, 0.95], [48, 88], [18, 60, 0.8], [84, 66, 0.8], [40, 30, 0.8], [61, 28, 0.85], [52, 66, 0.9]]} r={8.5} fill="#CC6570" light="#EFB4B4" dark="#8C3A45" />
    </>
  ),
  juniper: (
    <>
      <Twig stroke="#6B5A3E" w={2.4} d="M16 92 Q48 64 82 12" />
      {range(16).map((i) => { const t = i / 15, x = 20 + t * 60, y = 89 - t * 74; return <Twig key={i} stroke={i % 2 ? '#5C7F6A' : '#7B9C85'} w={2.4} d={`M${n(x)} ${n(y)} l${i % 2 ? 17 : -15} ${i % 2 ? -3 : -13}`} />; })}
      <Berries at={[[44, 40, 1.1], [66, 56], [34, 70, 0.95], [58, 74, 0.8]]} r={9.5} fill="#46557C" light="#A6B2CF" dark="#28314D" crown />
    </>
  ),
  figLeaf: (
    <>
      <path d={FIG} fill="#6F9159" />
      <path d="M50 80 C57 86 68 87 77 83 C75 77 70 73 64 70 C76 74 89 70 95 59 C88 53 78 51 69 55 C80 47 87 34 84 22 C74 24 66 31 61 40 C64 27 63 14 56 5 Z" fill="#4F713F" opacity=".35" />
      <g fill="none" stroke="#DCE6C4" strokeWidth="1.5" strokeLinecap="round"><path d="M50 92 L53 56 L56 12 M53 60 L34 20 M52 66 L13 47 M53 60 L80 27 M52 68 L89 60 M51 76 L27 74 M51 76 L71 82" /><path d="M54 40 L49 30 M55 34 L60 24 M45 43 L38 41 M64 47 L64 38 M34 57 L31 49 M70 64 L77 66" strokeWidth=".9" /></g>
    </>
  ),
  violetLeaf: (
    <>
      <Twig stroke="#5E7F55" w={3} d="M50 66 Q52 84 44 98" />
      <path d="M50 70 C36 84 8 74 10 46 C12 26 34 16 50 6 C66 16 88 26 90 46 C92 74 64 84 50 70 Z" fill="#5E7F55" />
      <path d="M50 70 C64 84 92 74 90 46 C88 26 66 16 50 6 Z" fill="#3E5E3D" opacity=".32" />
      <path d="M50 70 V14 M50 66 Q30 62 18 48 M50 66 Q70 62 82 48 M50 52 Q36 46 28 32 M50 52 Q64 46 72 32 M50 36 L42 26 M50 36 L58 26" fill="none" stroke="#C9D9B8" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  blackTea: (
    <>
      <Leaf x={18} y={92} len={78} w={12} rot={34} fill="#5A4030" vein="#2E1F17" veins={7} />
      <Leaf x={50} y={96} len={86} w={11} rot={-6} fill="#75533B" vein="#38261B" veins={8} />
      <Leaf x={82} y={86} len={66} w={10} rot={-34} fill="#4A3427" vein="#251812" veins={6} />
    </>
  ),
  seaSalt: (
    <>
      {[[30, 56, 21], [64, 40, 17], [66, 76, 12], [36, 24, 10], [86, 62, 7], [14, 82, 6]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${[8, -12, 20, -6, 30, 12][i]})`} strokeLinejoin="round" stroke="#93AAB2" strokeWidth="1">
          <path d={`M0 ${-s} L${s} ${-s * 0.5} L0 0 L${-s} ${-s * 0.5} Z`} fill="#FFFFFF" />
          <path d={`M${-s} ${-s * 0.5} L0 0 V${s} L${-s} ${s * 0.5} Z`} fill="#DCE7EA" />
          <path d={`M${s} ${-s * 0.5} L0 0 V${s} L${s} ${s * 0.5} Z`} fill="#B9CCD3" />
          <path d={`M0 ${-s * 0.62} L${s * 0.42} ${-s * 0.45} L0 ${-s * 0.24} L${-s * 0.42} ${-s * 0.45} Z`} fill="none" />
        </g>
      ))}
    </>
  ),
  vetiver: <Vetiver />,
  cedar: <Rings bark="#7A4A33" wood="#D59E76" ring="#A9683F" seed={7} count={8} />,
  guaiac: <Rings bark="#3E3A2C" wood="#8B7B4E" ring="#4E4A31" seed={31} count={9} crack={205} />,
  sandalwood: <Sticks face="#EBCBA0" side="#CDA271" grain="#A97C4B" end="#B98A58" />,
  birchTar: (
    <>
      <path d="M22 8 Q50 2 76 10 L80 66 Q52 74 24 64 Z" fill="#EDE8DD" />
      <path d="M76 10 Q88 14 86 30 L88 56 Q88 64 80 66 Z" fill="#B99B78" />
      <path d="M30 20 h14 M54 16 h16 M40 32 h22 M26 42 h12 M58 44 h14 M36 54 h10" stroke="#5D544A" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M22 58 Q50 70 80 60 L80 66 Q76 68 75 78 Q74 86 70 86 Q66 86 65 78 Q64 70 56 72 Q50 73 50 84 Q50 98 44 98 Q38 98 38 84 Q38 72 32 71 Q24 70 24 64 Z" fill="#241A15" />
      <path d="M42 82 v7" stroke="#8A7566" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  cardamom: (
    <>
      {[[34, 54, -24, 1], [66, 48, 18, 0.92]].map(([x, y, r, k]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
          <path d="M0 -44 C6 -38 20 -26 19 2 C18 26 8 36 0 42 C-8 36 -18 26 -19 2 C-20 -26 -6 -38 0 -44 Z" fill="#A9B77C" />
          <path d="M0 -40 V40 M-10 -26 Q-15 4 -7 32 M10 -26 Q15 4 7 32" fill="none" stroke="#6F8048" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M-14 -10 Q-15 -20 -9 -27" fill="none" stroke="#DDE5BC" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      ))}
      {[[48, 92], [58, 90], [54, 82]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="#4B3626" />)}
    </>
  ),
  ginger: (
    <>
      <path d="M10 60 C6 46 18 38 28 42 C28 28 34 14 46 16 C56 18 54 32 52 40 C62 36 66 26 76 28 C90 32 86 48 76 52 C88 54 94 66 88 76 C80 86 66 78 60 70 C54 82 44 90 34 84 C26 80 28 72 28 68 C20 70 12 68 10 60 Z" fill="#D7B06A" />
      <path d="M30 42 Q40 46 50 40 M56 44 Q64 54 76 52 M30 68 Q40 60 56 68 M36 24 Q42 28 50 26 M70 36 Q76 40 82 40 M78 66 Q82 62 88 66 M16 52 Q22 56 28 54" fill="none" stroke="#9B7434" strokeWidth="1.4" strokeLinecap="round" />
      <ellipse cx="35" cy="81" rx="8" ry="5" transform="rotate(24 35 81)" fill="#F3DD9A" stroke="#9B7434" />
    </>
  ),
  labdanum: <Resin body="#6B3D22" lit="#A9683A" dark="#42230F" />,
  benzoin: <Resin body="#CF9A5C" lit="#F0D2A0" dark="#A06C34" />,
  neroli: (
    <>
      <Leaf x={46} y={70} len={48} w={12} rot={-108} fill="#6F9159" vein="#44633A" />
      <Leaf x={54} y={70} len={44} w={11} rot={112} fill="#5F7F52" vein="#3B573A" />
      <Flower cx={50} cy={46} r={36} fill="#FFFDF4" shade="#C9CDB4" heart="#D9A43A" width={0.5} stamens={12} />
      {[[20, 88], [78, 90]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="5" ry="8" transform={`rotate(${x < 50 ? 30 : -30} ${x} ${y})`} fill="#FFFDF4" stroke="#C9CDB4" />)}
    </>
  ),
  orangeBlossom: (
    <>
      <Leaf x={40} y={92} len={60} w={15} rot={-52} fill="#5F7F52" vein="#3B573A" />
      <Leaf x={52} y={92} len={62} w={15} rot={64} fill="#6F9159" vein="#44633A" />
      <Flower cx={34} cy={34} r={27} fill="#FFFAEB" shade="#D8CBA4" heart="#D9962F" width={0.66} rot={10} />
      <Flower cx={68} cy={58} r={26} fill="#FFFAEB" shade="#D8CBA4" heart="#D9962F" width={0.66} rot={40} />
    </>
  ),
  jasmine: (
    <>
      <Twig stroke="#5F7F52" w={2} d="M8 92 Q36 70 50 50 Q64 34 90 26" />
      <Leaf x={28} y={78} len={28} w={8} rot={-60} fill="#5F7F52" vein="#3B573A" veins={3} />
      <Leaf x={64} y={38} len={30} w={8} rot={150} fill="#6F9159" vein="#44633A" veins={3} />
      <Flower cx={40} cy={42} r={28} petals={6} fill="#FFFFFF" shade="#C6CBD0" heart="#E2D28C" width={0.36} stamens={0} />
      <Flower cx={74} cy={70} r={22} petals={6} fill="#FFFFFF" shade="#C6CBD0" heart="#E2D28C" width={0.36} stamens={0} rot={24} />
      <path d="M90 26 q8 -4 6 -14 q-10 2 -10 10 z" fill="#F2DDE2" stroke="#C6A9B2" />
    </>
  ),
  iris: (
    <>
      <Twig stroke="#5F7F52" w={4} d="M50 60 Q50 80 48 98" />
      <Leaf x={46} y={98} len={52} w={6} rot={-28} fill="#6F9159" vein="#44633A" veins={0} />
      <path d="M50 46 C36 40 30 18 50 4 C70 18 64 40 50 46 Z" fill="#A79CCB" />
      <path d="M50 46 C44 34 44 18 50 4 M50 46 C56 34 56 18 50 4" fill="none" stroke="#6E629C" strokeWidth="1" />
      <path d="M48 46 C36 32 12 36 8 58 C10 74 26 76 34 66 C40 60 46 54 50 50 Z" fill="#8779B5" />
      <path d="M52 46 C64 32 88 36 92 58 C90 74 74 76 66 66 C60 60 54 54 50 50 Z" fill="#7869A8" />
      <path d="M46 48 Q30 46 20 60 M54 48 Q70 46 80 60" fill="none" stroke="#EBC65C" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 5" />
      <path d="M44 50 C40 60 42 72 50 78 C58 72 60 60 56 50 Z" fill="#998CC3" />
      <path d="M50 52 V66" stroke="#EBC65C" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 5" />
    </>
  ),
  whiteMusk: (
    <>
      <Twig stroke="#8FA085" w={2.4} d="M50 60 Q48 80 54 98" />
      {range(30).map((i) => { const [x, y] = polar(50, 44, 36 + (i % 3) * 4, i * 12); return <g key={i}><path d={`M50 44 L${x} ${y}`} stroke="#C2C7C2" strokeWidth=".8" /><circle cx={x} cy={y} r="3" fill="#FFFFFF" stroke="#C2C7C2" strokeWidth=".7" /></g>; })}
      {range(16).map((i) => { const [x, y] = polar(50, 44, 21, i * 22.5); return <circle key={i} cx={x} cy={y} r="3.4" fill="#FFFFFF" stroke="#C2C7C2" strokeWidth=".7" />; })}
      <circle cx="50" cy="44" r="6" fill="#B7A98E" />
    </>
  ),
  suedeMusk: (
    <>
      <path d="M12 30 Q34 16 56 24 Q74 30 90 20 L86 72 Q66 86 46 76 Q28 70 14 80 Z" fill="#B59A84" />
      <path d="M56 24 Q74 30 90 20 L86 72 Q72 82 58 80 Q66 54 56 24 Z" fill="#8F7460" />
      <path d="M12 30 Q34 16 56 24 Q62 44 60 60 Q40 44 12 30 Z" fill="#D0B9A5" />
      <path d="M17 36 L18 74 Q30 68 46 72 M84 28 L81 68" fill="none" stroke="#F0E4D8" strokeWidth="1.5" strokeDasharray="4 3.4" strokeLinecap="round" />
    </>
  ),
  ambrette: (
    <>
      <Flower cx={42} cy={42} r={38} fill="#EFC9BE" shade="#C98E82" heart="#7E2F3C" width={0.74} rot={12} stamens={7} />
      <circle cx="42" cy="42" r="7" fill="#7E2F3C" />
      {[[76, 80, 20], [88, 66, -30], [64, 92, 50], [90, 90, 0]].map(([x, y, r]) => <g key={x} transform={`rotate(${r} ${x} ${y})`}><ellipse cx={x} cy={y} rx="6.5" ry="5" fill="#8B6A4A" /><path d={`M${x - 4} ${y - 1.4} h8 M${x - 4.4} ${y + 1.4} h8`} stroke="#5C4229" strokeWidth=".9" /></g>)}
    </>
  ),
  carrotSeed: (
    <>
      {range(9).map((i) => {
        const a = -90 + (i - 4) * 15, [x, y] = polar(50, 74, 56 - Math.abs(i - 4) * 2.4, a);
        return (
          <g key={i}>
            <Twig stroke="#7F8F57" w={1.6} d={`M50 74 L${x} ${y}`} />
            {range(7).map((j) => { const [sx, sy] = polar(x, y, 7, j * 51); return <g key={j}><path d={`M${x} ${y} L${sx} ${sy}`} stroke="#7F8F57" strokeWidth=".8" /><ellipse cx={sx} cy={sy} rx="2.8" ry="1.7" transform={`rotate(${j * 51} ${sx} ${sy})`} fill={(i + j) % 2 ? '#B98B4C' : '#D7B06A'} /></g>; })}
          </g>
        );
      })}
      <Twig stroke="#7F8F57" w={3} d="M50 74 Q52 88 48 98" />
    </>
  ),
  rice: (
    <>
      <Twig stroke="#A89A56" w={2} d="M20 96 Q34 40 82 18" />
      {range(14).map((i) => {
        const t = i / 13, x = 25 + t * 55, y = 78 - Math.sqrt(t) * 58, up = i % 2;
        return <g key={i} transform={`translate(${n(x)} ${n(y)}) rotate(${up ? 14 : 112})`}><path d="M0 0 C4 -5 12 -6 18 0 C12 6 4 5 0 0 Z" fill={i % 3 ? '#E9D9A6' : '#F6EDD0'} stroke="#B59E5B" strokeWidth=".9" /><path d="M3 0 H14" stroke="#B59E5B" strokeWidth=".7" /></g>;
      })}
      <Leaf x={22} y={92} len={62} w={5} rot={-10} fill="#9AA665" vein="#6D7A42" veins={0} />
    </>
  ),
  tonka: (
    <>
      {[[36, 40, -30, '#3A2A26'], [64, 64, 22, '#4B352D']].map(([x, y, r, c]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M-36 2 C-34 -14 -14 -18 4 -15 C24 -13 38 -8 36 4 C32 16 8 18 -10 16 C-26 15 -36 12 -36 2 Z" fill={c} />
          <path d="M-28 -2 Q-8 -10 26 -4 M-30 5 Q-4 -1 30 4 M-22 11 Q0 7 22 11" fill="none" stroke="#8A6A5B" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M-20 -10 Q-8 -14 4 -11" fill="none" stroke="#D9C3B4" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  cypress: <Cypress />,
  oakmoss: <Oakmoss />,
};

function NoteArt({ note, className = '' }) {
  return <svg viewBox="0 0 100 100" overflow="visible" className={className} aria-hidden="true">{ART[note]}</svg>;
}
export default memo(NoteArt);
