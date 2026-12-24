import { motion } from 'framer-motion';
import { useLang } from '../lib/useLang';
import { ease, useIsMobile } from '../lib/motion';

/** Three curves over the hours a fragrance lasts: the top notes go first, the heart takes over, the base stays. */
export default function WearCurve({ hours }) {
  const { t } = useLang();
  const mobile = useIsMobile();
  const total = Number(hours.split('–')[1]);
  const W = mobile ? 350 : 1280, H = mobile ? 200 : 300, base = H - 34;
  const x = (h) => (h / total) * W;
  // a hump that rises to `peak` height at hour `at` and is gone by hour `end`
  const hump = (at, peak, end) => {
    const px = x(at), py = base - peak * (base - 30), ex = x(end);
    return `M0 ${base} C${px * 0.45} ${base} ${px * 0.45} ${py} ${px} ${py} C${px + (ex - px) * 0.34} ${py} ${px + (ex - px) * 0.4} ${base} ${ex} ${base}`;
  };
  const curves = [
    { id: 'top', d: hump(0.22, 1, total * 0.3), at: 0.22, peak: 1, c: 'var(--color-deep-accent)' },
    { id: 'heart', d: hump(total * 0.27, 0.78, total * 0.8), at: total * 0.27, peak: 0.78, c: 'var(--color-fig)' },
    { id: 'base', d: hump(total * 0.58, 0.55, total), at: total * 0.58, peak: 0.55, c: 'var(--color-deep-muted)' },
  ];
  const ticks = Array.from({ length: total + 1 }, (_, i) => i).filter((h) => !mobile || h % 2 === 0);
  return (
    <figure className="grid gap-4">
      <svg viewBox={`0 0 ${W} ${H}`} overflow="visible" className="h-auto w-full" role="img" aria-label={t('stage.curve')}>
        {curves.map((c, i) => (
          <g key={c.id}>
            <motion.path d={`${c.d} Z`} fill={c.c} initial={{ opacity: 0 }} whileInView={{ opacity: 0.16 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 0.9, delay: 0.7 + i * 0.35 }} />
            <motion.path d={c.d} fill="none" stroke={c.c} strokeWidth="2.5" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 1.3, ease, delay: i * 0.35 }} />
            <motion.text x={x(c.at) + (i === 0 ? 10 : 0)} y={base - c.peak * (base - 30) - 12} textAnchor={i === 0 ? 'start' : 'middle'} className="ui" fontSize={mobile ? 13 : 16} fill={c.c} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.6 + i * 0.35 }}>
              {t(`stage.${c.id}Short`)}
            </motion.text>
          </g>
        ))}
        <path d={`M0 ${base} H${W}`} stroke="var(--color-deep-line)" strokeWidth="1.5" />
        {ticks.map((h) => (
          <text key={h} x={x(h)} y={H - 6} textAnchor={h === 0 ? 'start' : h === total ? 'end' : 'middle'} fontSize={mobile ? 12 : 14} className="ui tabular" fill="var(--color-deep-muted)">{h} h</text>
        ))}
      </svg>
    </figure>
  );
}
