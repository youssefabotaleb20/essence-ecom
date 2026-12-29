import { Suspense } from 'react';
import HeroPour from '../components/HeroPour';
import { bySlug } from '../data/products';
import { HomeSections } from '../lib/chunks';
import { useLang } from '../lib/useLang';
import { useDocumentTitle } from '../lib/useDocumentTitle';

const floating = ['orange-blossom-noon', 'salt-fig', 'black-tea-smoke'].map(bySlug);

export default function Home({ intro }) {
  const { t } = useLang();
  useDocumentTitle(null);
  return (
    <>
      <HeroPour word="Essence" line={t('home.heroLine')} bottles={floating} intro={intro} />
      <Suspense fallback={<div className="min-h-[100svh] bg-bg" />}><HomeSections /></Suspense>
    </>
  );
}
