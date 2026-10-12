// Spool — frame timing while playing (see tools/README.md).
//
//   node tools/frame-timing.js [seconds]
//
// Plays the test album for a while (default 10s) in each of Standard
// (LED meters), Retro + LED and Retro + inline VU, and reports frame
// intervals (p50 / p99 / max) plus script, layout and style-recalc time
// per second. The v1.3 meter stall showed up as a long frame every
// 10–20s from garbage collection; a max well above ~17ms (on a 60Hz
// clock) on a quiet machine is worth a look. Headless timings are only
// a guide — real hardware is the final word.
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) {
  console.error('Playwright not found — see tools/README.md.'); process.exit(2);
}
const path = require('path');
const REPO = path.resolve(__dirname, '..');
const ALBUM = path.join(__dirname, 'fixtures', 'album', 'Mockup Sessions');
const SECONDS = Number(process.argv[2]) || 10;

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const modes = [['Standard LED', {}], ['Retro LED', { 'spool-look': 'retro' }], ['Retro VU', { 'spool-look': 'retro', 'spool-retro-vu': '1' }]];
  for (const [label, store] of modes) {
    const ctx = await b.newContext({ viewport: { width: 800, height: 770 } });
    await ctx.addInitScript(st => { for (const k in st) localStorage.setItem(k, st[k]); }, store);
    const p = await ctx.newPage();
    await p.goto('file://' + path.join(REPO, 'spool.html'));
    await p.setInputFiles('#folderInput', ALBUM);
    await p.waitForSelector('#playBtn:not([disabled])');
    await p.click('#playBtn'); await p.waitForTimeout(1500);
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Performance.enable');
    const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
    const m0 = await metrics();
    const d = await p.evaluate(ms => new Promise(res => {
      const out = []; let last = performance.now(); const t0 = last;
      (function f(t) { out.push(t - last); last = t; if (t - t0 < ms) requestAnimationFrame(f); else res(out); })(last);
    }), SECONDS * 1000);
    const m1 = await metrics();
    d.sort((x, y) => x - y);
    const per = k => ((m1[k] - m0[k]) * 1000 / SECONDS).toFixed(1);
    console.log(`${label.padEnd(13)} frames ${d.length}  p50 ${d[d.length >> 1].toFixed(1)}ms  p99 ${d[Math.floor(d.length * 0.99)].toFixed(1)}ms  max ${d[d.length - 1].toFixed(1)}ms` +
      `  | per second: script ${per('ScriptDuration')}ms, layout ${per('LayoutDuration')}ms, style ${per('RecalcStyleDuration')}ms`);
    await ctx.close();
  }
  await b.close();
})();
