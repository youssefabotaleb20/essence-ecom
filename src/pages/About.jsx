import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useLang } from '../lib/useLang';
import { ease } from '../lib/motion';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import SplitWord from '../components/SplitWord';
import Field from '../components/Field';
import ProductArt from '../components/ProductArt';
import { bySlug, fragrances, skincare } from '../data/products';

export default function About() {
  const { t } = useLang();
  useDocumentTitle(t('about.title'));
  return (
    <>
      <section data-tone="light" className="gutter relative overflow-hidden bg-bg pb-24 pt-28 md:pb-36 md:pt-40">
        <div className="mx-auto grid max-w-[1280px] gap-10">
          <h1 className="narrow font-sans text-[22vw] leading-[0.82] tracking-[-0.035em] md:text-[180px]"><SplitWord text={t('about.title')} delay={0.4} /></h1>
          <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.9 }} className="max-w-[48ch] text-xl md:text-[28px] md:leading-[1.4]">
            {t('about.intro')}
          </motion.p>
        </div>
        <ShelfRow />
      </section>

      <section data-tone="deep" className="grain on-deep gutter bg-deep py-24 text-deep-ink md:py-36">
        <div className="mx-auto grid max-w-[1280px] gap-16 md:gap-28">
          <h2 className="narrow text-[56px] leading-[0.95] tracking-[-0.02em] md:text-[110px]">{t('about.makeTitle')}</h2>
          <Practice n={1} art={<Batch />} />
          <Practice n={2} art={<Amounts />} flip />
          <Practice n={3} art={<Refill />} />
        </div>
      </section>

      <Contact />
    </>
  );
}

function Practice({ n, art, flip = false }) {
  const { t } = useLang();
  return (
    <div className="grid items-center gap-8 md:grid-cols-2 md:gap-20">
      <div className={flip ? 'md:order-2' : ''}>{art}</div>
      <div className="grid gap-4">
        <h3 className="narrow text-[40px] leading-none tracking-[-0.02em] md:text-[64px]">{t(`about.make${n}t`)}</h3>
        <p className="max-w-[38ch] text-lg text-deep-muted md:text-xl">{t(`about.make${n}`)}</p>
      </div>
    </div>
  );
}

/** All 400 bottles of a batch, counted out as you scroll. */
function Batch() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'end 0.75'] });
  const inset = useTransform(scrollYProgress, (v) => `inset(0 0 ${(1 - v) * 100}% 0)`);
  const d = Array.from({ length: 400 }, (_, i) => {
    const x = (i % 25) * 20 + 4, y = Math.floor(i / 25) * 24 + 4;
    return `M${x + 3.5} ${y}h5v3h-5z M${x} ${y + 5}h12v13h-12z`;
  }).join('');
  return (
    <div ref={ref} className="relative" aria-hidden="true">
      <svg viewBox="0 0 500 388" className="h-auto w-full"><path d={d} fill="var(--color-deep-line)" /></svg>
      <motion.svg viewBox="0 0 500 388" className="absolute inset-0 h-auto w-full" style={{ clipPath: inset }}><path d={d} fill="var(--color-fig)" /></motion.svg>
    </div>
  );
}

/** The range's skincare, percentages first. */
function Amounts() {
  const { pick } = useLang();
  const rows = skincare.flatMap((p) => p.key).filter((k) => k.amount.endsWith('%')).sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount)).slice(0, 5);
  const most = parseFloat(rows[0].amount);
  return (
    <ul aria-hidden="true" className="grid gap-3">
      {rows.map((k, i) => (
        <li key={pick(k.name)} className="grid grid-cols-[64px_1fr] items-center gap-3 md:grid-cols-[120px_1fr]">
          <span className="narrow tabular text-right font-sans text-[36px] leading-none tracking-[-0.03em] md:text-[56px]">{k.amount}</span>
          <span className="relative block h-11 md:h-14">
            <motion.span className="absolute inset-y-0 left-0 origin-left rounded-r-sm bg-deep-accent" style={{ width: `${(parseFloat(k.amount) / most) * 58}%` }} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease, delay: 0.1 + i * 0.08 }} />
            <span className="ui absolute inset-y-0 flex items-center whitespace-nowrap text-sm" style={{ left: `calc(${(parseFloat(k.amount) / most) * 58}% + 12px)` }}>{pick(k.name)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** An empty 100 ml bottle whose cap comes off and which fills again as you scroll past. */
function Refill() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'center 0.45'] });
  const level = useTransform(scrollYProgress, [0.25, 0.9], [0.05, 0.86]);
  const lift = useTransform(scrollYProgress, [0.05, 0.25, 0.9, 1], [0, 1, 1, 0]);
  return (
    <div ref={ref} aria-hidden="true" className="flex justify-center">
      <ProductArt product={bySlug('black-tea-smoke')} level={level} lift={lift} wave className="h-[340px] w-auto pt-6 md:h-[480px]" />
    </div>
  );
}

function ShelfRow() {
  return (
    <div aria-hidden="true" className="mx-auto mt-16 flex max-w-[1280px] items-end justify-center overflow-hidden md:justify-between md:mt-24">
      {fragrances.map((f, i) => (
        <motion.div key={f.slug} className="h-[27vw] min-w-0 sm:h-40 md:h-64 lg:h-72"
          initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 1, ease, delay: 1 + i * 0.08 }}
        >
          <ProductArt product={f} label={false} className="h-full w-auto" />
        </motion.div>
      ))}
    </div>
  );
}

function Contact() {
  const { t } = useLang();
  const [f, setF] = useState({ cname: '', cemail: '', cmessage: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!f.cname.trim()) errs.cname = t('about.errors.name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.cemail.trim())) errs.cemail = t('about.errors.email');
    if (!f.cmessage.trim()) errs.cmessage = t('about.errors.message');
    setErrors(errs);
    if (Object.keys(errs).length) { document.getElementById(Object.keys(errs)[0])?.focus(); return; }
    setSent(true);
  };
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <section id="contact" data-tone="light" className="gutter scroll-mt-24 bg-surface py-24 md:py-36">
      <div className="mx-auto grid max-w-[1100px] gap-12 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="grid content-start gap-4">
          <h2 className="narrow text-[48px] leading-none tracking-[-0.02em] md:text-[80px]">{t('about.contactTitle')}</h2>
          <p className="text-lg text-muted">{t('about.contactLine')}</p>
        </div>
        {sent ? (
          <motion.p role="status" initial={{ opacity: 0, filter: 'blur(10px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} className="self-center text-2xl">{t('about.sent')}</motion.p>
        ) : (
          <form noValidate onSubmit={submit} className="grid gap-5">
            <Field id="cname" autoComplete="name" label={t('about.name')} value={f.cname} onChange={on('cname')} error={errors.cname} />
            <Field id="cemail" type="email" autoComplete="email" label={t('about.email')} value={f.cemail} onChange={on('cemail')} error={errors.cemail} />
            <Field id="cmessage" as="textarea" label={t('about.message')} value={f.cmessage} onChange={on('cmessage')} error={errors.cmessage} />
            <button type="submit" className="ui justify-self-start rounded-sm bg-accent px-6 py-4 text-sm text-surface">{t('about.send')}</button>
          </form>
        )}
      </div>
    </section>
  );
}
