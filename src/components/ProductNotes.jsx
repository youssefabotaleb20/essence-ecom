import NoteArt from './NoteArt';
import MoleculeArt from './MoleculeArt';

const SPOTS = [
  { left: '-10%', top: '4%', r: -18, dx: 60, dy: 50 },
  { left: '62%', top: '-2%', r: 14, dx: -50, dy: 60 },
  { left: '70%', top: '46%', r: 24, dx: -60, dy: 0 },
];

/**
 * What a product is made of, tucked behind its bottle: one material from each stage of a fragrance, or a
 * skincare product's main molecule. Slides out when `shown`, or when the surrounding .group is hovered or focused.
 */
export default function ProductNotes({ product, shown = false }) {
  const on = shown ? 'notes-out' : 'notes-behind';
  if (product.type === 'skincare') {
    const lead = product.key.find((k) => k.amount) ?? product.key[0];
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-[-6%] top-[2%] ${on}`}>
        <span className="block" style={{ '--dx': '0px', '--dy': '60px', '--r': '0deg' }}><MoleculeArt art={lead.art} draw={false} className="mx-auto h-auto max-h-24 w-full text-ink/60" /></span>
      </div>
    );
  }
  if (product.type !== 'fragrance') return null;
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${on}`}>
      {['top', 'heart', 'base'].map((s, i) => {
        const p = SPOTS[i];
        return (
          <span key={s} className="absolute w-[42%]" style={{ left: p.left, top: p.top, '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, '--r': `${p.r}deg`, transitionDelay: `${i * 50}ms` }}>
            <NoteArt note={product.notes[s][0]} className="h-auto w-full" />
          </span>
        );
      })}
    </div>
  );
}
