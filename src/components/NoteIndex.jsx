import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { bySlug, noteIndex } from '../data/products';
import { NOTES, NOTE_GROUPS } from '../data/notes';
import { useLang } from '../lib/useLang';
import { ease } from '../lib/motion';
import NoteArt from './NoteArt';

/** Every raw material in the range as a drawing, sorted by what it is. All of them are visible at once. */
export default function NoteIndex() {
  const { t, pick, lang } = useLang();
  const [hover, setHover] = useState(null);
  const list = new Intl.ListFormat(lang, { type: 'conjunction' });
  const where = hover && t('home.noteIn', { note: pick(NOTES[hover]), products: list.format(noteIndex.get(hover).map((s) => bySlug(s).name)) });

  return (
    <section aria-labelledby="notes-title" data-tone="light" className="gutter relative overflow-hidden bg-surface py-24 md:py-32">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-12 grid gap-4 md:mb-16">
          <h2 id="notes-title" className="narrow text-[56px] leading-[0.95] tracking-[-0.02em] md:text-[96px]">{t('home.byNote')}</h2>
          <p className="min-h-[1.6em] max-w-[52ch] text-lg text-muted">{where || t('home.byNoteLine')}</p>
        </div>

        <div className="grid gap-x-16 gap-y-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-y-16">
          {NOTE_GROUPS.map((g) => (
            <section key={g.id} aria-labelledby={`g-${g.id}`}>
              <h3 id={`g-${g.id}`} className="semi mb-5 border-b border-line pb-3 text-lg">{pick(g.name)}</h3>
              <ul className="grid grid-cols-4 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-5" onPointerLeave={() => setHover(null)}>
                {g.notes.map((key, i) => (
                  <motion.li
                    key={key}
                    initial={{ opacity: 0, scale: 0.3, rotate: i % 2 ? 40 : -40 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }} viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.8, ease, delay: i * 0.06 }}
                  >
                    <Link
                      to={`/shop?note=${key}`} className="group grid justify-items-center gap-2.5 text-center"
                      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(key)} onFocus={() => setHover(key)} onBlur={() => setHover(null)}
                    >
                      <NoteArt note={key} className="h-[68px] w-[68px] transition-transform duration-500 [transition-timing-function:var(--ease-scent)] group-hover:-translate-y-1.5 group-hover:rotate-[10deg] group-hover:scale-[1.16] group-focus-visible:scale-[1.16] group-active:scale-95 md:h-[92px] md:w-[92px]" />
                      <span className="semi font-sans text-[13px] leading-tight md:text-sm">{pick(NOTES[key])}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
