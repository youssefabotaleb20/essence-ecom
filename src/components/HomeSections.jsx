import AccordScroller from './AccordScroller';
import IndexList from './IndexList';
import NoteIndex from './NoteIndex';
import DiscoverySet from './DiscoverySet';
import HouseBand from './HouseBand';
import { bySlug } from '../data/products';
import { stagesFor } from '../lib/stages';
import { useLang } from '../lib/useLang';

/** Everything on Home below the hero, in its own file so the hero doesn't wait for it. */
export default function HomeSections() {
  const { t, pick } = useLang();
  const p = bySlug('salt-fig');
  return (
    <>
      <AccordScroller product={p} stages={stagesFor(p, t, pick)} title={`${t('home.featured')}: ${p.name}`} titleLink={`/p/${p.slug}`} />
      <IndexList />
      <NoteIndex />
      <DiscoverySet />
      <HouseBand />
    </>
  );
}
