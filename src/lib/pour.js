// The pour hero's geometry and timing. Shared by HeroPour and by the static first screen (src/shell),
// so when React takes over, the water carries on from the same wave and the same level.

export const POUR = { delay: 0.2, duration: 2.2, buttons: 1.2 }; // seconds from the first paint

const easeInOut = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

/** How much of the liquid is in, 0 to 1, a number of seconds after the start. */
export const pourAt = (seconds) => easeInOut(Math.min(1, Math.max(0, (seconds - POUR.delay) / POUR.duration)));

export function heroLayout(w, h) {
  const mobile = w < 768;
  const gutter = mobile ? 20 : 40;
  const fill = mobile ? 0.34 : 0.46; // share of the screen under the liquid at rest
  const fontSize = Math.min((w - gutter * 2) / (mobile ? 1.5 : 1.75), h * (mobile ? 0.34 : 0.58));
  return { mobile, gutter, fill, fontSize, baseline: h * (1 - fill) + fontSize * 0.36 };
}

/** Height of the water at x. */
export const surfaceAt = (x, time, level, mobile) => level
  + Math.sin(x * 0.005 + time * 0.8) * (mobile ? 6 : 10)
  + Math.sin(x * 0.013 - time * 1.1) * (mobile ? 2 : 3);

/** The two wave paths, front and back. */
export function wavePaths({ w, h, time, mobile, surface }) {
  const step = mobile ? 14 : 18;
  let front = '', back = '';
  for (let x = 0; x <= w + step; x += step) {
    const y = surface(x);
    const cmd = `${x === 0 ? 'M' : 'L'}${x.toFixed(1)} `;
    front += cmd + y.toFixed(1);
    back += cmd + (y - 10 + Math.sin(x * 0.01 + time * 0.8) * 8).toFixed(1);
  }
  const close = `L${w + step} ${h + 2} L0 ${h + 2} Z`;
  return { front: front + close, back: back + close };
}
