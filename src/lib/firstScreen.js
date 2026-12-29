// Hand-over from the static first screen in index.html (src/shell) to React.
const boot = window.__essence; // set by the inline script; missing in dev, where there is no first screen
let showing = Boolean(boot);
const mounted = performance.now() / 1000;

export const firstScreen = {
  /** True only while React renders over the static first screen, so entrances it already played aren't repeated. */
  showing: () => showing,
  /** For the hero: when the pour started, in seconds, and whether the first screen already shows the hero. */
  take: () => {
    const now = performance.now() / 1000;
    const taken = showing && boot.home;
    const start = taken ? boot.start / 1000 : now;
    return { start, taken, elapsed: now - start };
  },
  /** Seconds the first screen had been up when React arrived. */
  since: () => (boot ? mounted - boot.start / 1000 : 0),
  /** Whether something was tapped before React arrived. */
  tapped: () => Boolean(boot?.tap),
  /** Once React is on the page: repeat a tap made while the script was still loading. */
  handOver: () => {
    if (!boot) return;
    const done = () => {
      if (document.getElementById('shell')) { requestAnimationFrame(done); return; }
      showing = false;
      if (boot.tap) document.querySelector(boot.tap)?.click();
    };
    done();
  },
};
