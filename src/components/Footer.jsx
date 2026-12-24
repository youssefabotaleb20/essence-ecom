import { Link } from 'react-router-dom';
import { useLang } from '../lib/useLang';
import LanguageSwitch from './LanguageSwitch';
import LiquidWord from './LiquidWord';
import { PORTFOLIO_URL } from '../lib/links';

export default function Footer() {
  const { t } = useLang();
  return (
    <footer data-tone="deep" className="grain on-deep gutter overflow-hidden bg-deep pb-10 pt-20 text-deep-ink" style={{ paddingBottom: 'max(40px, env(safe-area-inset-bottom, 0px))' }}>
      <div className="grid gap-16 md:gap-24">
        <div className="mx-auto grid w-full max-w-[1280px] gap-10 md:grid-cols-[1fr_auto] md:items-end">
          <p className="max-w-[44ch] text-lg text-deep-muted">{t('footer.demo')}{' '}
            <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer" className="text-deep-accent underline underline-offset-4">{t('footer.portfolio')}</a>
          </p>
          <nav aria-label="Footer" className="ui flex flex-wrap items-center gap-6 text-sm">
            <Link to="/shop">{t('nav.shop')}</Link>
            <Link to="/about">{t('nav.about')}</Link>
            <Link to="/about#contact">{t('footer.contact')}</Link>
            <LanguageSwitch />
          </nav>
        </div>
        <LiquidWord />
      </div>
    </footer>
  );
}
