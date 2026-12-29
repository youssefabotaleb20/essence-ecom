import { readFileSync } from 'node:fs';
import { build } from 'vite';
import { C } from './src/lib/tokens.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const icon = (d) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

/**
 * Build only: puts a finished first screen (src/shell) and all the CSS inside index.html, so the page
 * shows something real as soon as that one file arrives, however long the script takes.
 */
export default function firstScreen() {
  let base = '/';
  const markup = () => {
    const words = { en: JSON.parse(read('./src/locales/en.json')), es: JSON.parse(read('./src/locales/es.json')) };
    const say = (lang, key) => {
      const text = key.split('.').reduce((o, k) => o?.[k], words[lang]);
      if (typeof text !== 'string') throw new Error(`first screen: no "${key}" in ${lang}.json`);
      return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    };
    const values = {
      BASE: base, INK: C.ink, DEEP: C.deep, DEEP_SURFACE: C.deepSurface, FIG: C.figText,
      BAG: icon('<path d="M5 8h14l-1.2 12H6.2z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" />'), MENU: icon('<path d="M4 9h16M4 15h16" />'),
    };
    return read('./src/shell/shell.html')
      .replace(/\{\{([\w.]+)\}\}/g, (_, k) => `<span data-l="en">${say('en', k)}</span><span data-l="es">${say('es', k)}</span>`)
      .replace(/data-label="([\w.]+)"/g, (_, k) => `data-label data-en="${say('en', k)}" data-es="${say('es', k)}" aria-label="${say('en', k)}"`)
      .replace(/%([A-Z_]+)%/g, (_, k) => values[k]);
  };
  const script = async () => {
    const out = await build({
      configFile: false, logLevel: 'error', base,
      build: { write: false, lib: { entry: new URL('./src/shell/shell.js', import.meta.url).pathname, formats: ['iife'], name: 'shell' } },
    });
    return out[0].output[0].code.trim();
  };

  return {
    name: 'essence-first-screen',
    apply: 'build',
    configResolved(config) { base = config.base; },
    transformIndexHtml: {
      order: 'post',
      async handler(html, { bundle }) {
        const links = [...html.matchAll(/\s*<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/g)];
        let css = '';
        for (const [tag, href] of links) {
          const file = href.slice(base.length);
          if (!bundle[file]) continue;
          css += bundle[file].source;
          html = html.replace(tag, '');
          delete bundle[file];
        }
        if (!css) throw new Error('first screen: the app stylesheet was not found in index.html');
        const js = await script();
        // functions, so "$" in the inserted text is kept as it is
        return html
          .replace('</head>', () => `  <style>${css}${read('./src/shell/shell.css')}</style>\n  </head>`)
          .replace('<div id="root"></div>', () => `<div id="root">${markup()}</div>\n    <script>${js}</script>`);
      },
    },
  };
}
