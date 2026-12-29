// Runs inline in index.html, before the app's script has downloaded (vite.config.js bundles it).
import { heroLayout, pourAt, surfaceAt, wavePaths } from '../lib/pour';

const shell = document.getElementById('shell');
const all = (sel) => [...shell.querySelectorAll(sel)];
const start = performance.now();
const state = window.__essence = { start, tap: null, home: location.pathname === import.meta.env.BASE_URL };

// same choice as src/i18n.js: the saved language, then the browser's
let langs = navigator.languages || [];
try { langs = [localStorage.getItem('essence-lang'), ...langs]; } catch { /* storage blocked */ }
const lang = langs.map((l) => (l || '').slice(0, 2)).find((l) => l === 'en' || l === 'es') || 'en';
document.documentElement.lang = lang;
all('[data-label]').forEach((el) => el.setAttribute('aria-label', el.dataset[lang]));

// A tap before the app is ready is kept, and main.jsx repeats it on the real control.
shell.addEventListener('click', (e) => {
  const el = e.target.closest('[data-tap]');
  if (!el || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  all('.is-tapped').forEach((x) => x.classList.remove('is-tapped'));
  el.classList.add('is-tapped');
  state.tap = el.dataset.tap;
});

if (!state.home) shell.classList.add('is-other');
else {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const names = all('[data-name]'), fronts = all('path[data-front]'), back = shell.querySelector('[data-back]');
  let w, h, layout;
  const fit = () => {
    if (!shell.isConnected) return;
    w = shell.clientWidth; h = shell.clientHeight; layout = heroLayout(w, h);
    const natural = names[0].firstChild.getBBox().width; // the word is set at 100px and scaled to size
    const sx = natural > 0 ? (w - layout.gutter * 2) / (natural * layout.fontSize / 100) : 1;
    names.forEach((g) => g.setAttribute('transform', `translate(${w / 2} ${layout.baseline}) scale(${sx * layout.fontSize / 100} ${layout.fontSize / 100})`));
  };
  const draw = () => {
    if (!shell.isConnected) return; // React has taken over
    const now = performance.now();
    const time = reduce ? 0 : now / 1000;
    const level = h - h * layout.fill * (reduce ? 1 : pourAt((now - start) / 1000));
    const d = wavePaths({ w, h, time, mobile: layout.mobile, surface: (x) => surfaceAt(x, time, level, layout.mobile) });
    fronts.forEach((p) => p.setAttribute('d', d.front));
    back.setAttribute('d', d.back);
    if (!reduce) requestAnimationFrame(draw);
  };
  const refit = () => { fit(); if (reduce) draw(); };
  fit(); draw();
  document.fonts?.load('500 100px "Essence Word"').then(refit, () => {});
  addEventListener('resize', refit);
}
