import { NOTES } from '../data/notes';

/** The steps an AccordScroller plays for a product: top, heart and base notes, or one step per key ingredient. */
export function stagesFor(p, t, pick) {
  if (p.type === 'fragrance') {
    return ['top', 'heart', 'base'].map((s) => ({
      id: s, label: t(`stage.${s}`), short: t(`stage.${s}Short`), when: t(`stage.${s}When`),
      notes: p.notes[s], words: p.notes[s].map((n) => pick(NOTES[n])), line: pick(p.say[s]),
    }));
  }
  return p.key.map((k, i) => ({
    id: `k${i}`, label: `${t('product.keyIngredients')}, ${i + 1}/${p.key.length}`, short: pick(k.name),
    art: k.art, big: k.amount || null, words: [pick(k.name)], line: pick(k.does),
  }));
}
