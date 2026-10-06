// Spool — automated checks in headless Chromium (see tools/README.md).
//
//   node tools/run-checks.js [--baseline <git ref>] [--no-shots]
//
// Runs the real spool.html with real files through the real folder
// input, and checks:
//   0. Tags: FLAC and MP3 tags + embedded FLAC art are read (v1.4.1).
//   1. Standard regression against a baseline commit (default HEAD, i.e.
//      your uncommitted changes): everything below the header pixel-
//      identical, header height the same — idle and with a track
//      playing. Standard must not change unless that's the point.
//   2. Retro look behaviour: switching both ways, latching keys, Space,
//      tape counter, inline VU, Help panel, persistence.
//   3. Retro + "open VU meters in a separate window".
//   4. Standard's VU window.
//   5. VU calibration inline: a -18 dBFS tone reads 0 VU.
//   6. Screenshots of Retro across themes/sizes (tools/out/shots/),
//      each checked to fit the window with no page scroll.
// Exits non-zero if anything fails. Run tools/make-test-audio.sh first.
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) {
  console.error('Playwright not found. Install it (npm i -g playwright, then npx playwright install chromium)\n' +
    'and run with NODE_PATH="$(npm root -g)" — see tools/README.md.');
  process.exit(2);
}
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');

const TOOLS = __dirname;
const REPO = path.resolve(TOOLS, '..');
const OUT = path.join(TOOLS, 'out');
const FIX = path.join(TOOLS, 'fixtures');
const args = process.argv.slice(2);
const baselineRef = args.includes('--baseline') ? args[args.indexOf('--baseline') + 1] : 'HEAD';
const noShots = args.includes('--no-shots');

for (const d of ['album', 'tagged', 'tone', 'long']) {
  if (!fs.existsSync(path.join(FIX, d))) { console.error('Test audio missing — run tools/make-test-audio.sh first.'); process.exit(2); }
}
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const baselineFile = path.join(OUT, 'baseline.html');
fs.writeFileSync(baselineFile, execFileSync('git', ['show', baselineRef + ':spool.html'], { cwd: REPO }));
const baselineRev = execFileSync('git', ['rev-parse', '--short', baselineRef], { cwd: REPO }).toString().trim();
console.log(`Standard baseline: ${baselineRef} (${baselineRev})\n`);

const NEW = 'file://' + path.join(REPO, 'spool.html');
const OLD = 'file://' + baselineFile;
const ALBUM = path.join(FIX, 'album', 'Mockup Sessions');
const TAGGED = path.join(FIX, 'tagged', 'Tagged');
const TONE = path.join(FIX, 'tone', 'Tone');
const LONG = path.join(FIX, 'long', 'Long');
const SHOT = n => path.join(OUT, 'shots', n + '.png');

let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; };

async function open(browser, url, vp, store = {}, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] } });
  await ctx.addInitScript(({ store, noPip }) => {
    if (noPip) Object.defineProperty(window, 'documentPictureInPicture', { value: undefined, configurable: true });
    if (!sessionStorage.getItem('seeded')) {
      for (const k in store) localStorage.setItem(k, store[k]);
      sessionStorage.setItem('seeded', '1');
    }
  }, { store, noPip: opts.noPip !== false });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') page.errors.push('console: ' + m.text()); });
  await page.goto(url);
  return { ctx, page };
}
async function load(page, dir) {
  await page.setInputFiles('#folderInput', dir);
  await page.waitForSelector('#playBtn:not([disabled])', { timeout: 15000 });
  await page.waitForTimeout(800);
}
const state = page => page.evaluate(() => ({
  look: document.documentElement.getAttribute('data-look'),
  deck: document.getElementById('retroDeck').dataset.state,
  ctx: null
}));

(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });

  // ---------- 0. Tags and embedded art ----------
  {
    const { ctx, page } = await open(browser, NEW, [800, 770], {});
    await load(page, TAGGED);
    await page.waitForTimeout(700);
    const rows = await page.$$eval('.track-row .track-name', rs => rs.map(r => r.textContent));
    ok(rows[0] === 'Flac Title' && rows[1] === 'Mp3 Title', `playlist shows tag titles, not file names (${rows.join(', ')})`);
    const np = () => page.evaluate(() => ({
      t: document.getElementById('npTitle').textContent, a: document.getElementById('npArtist').textContent,
      al: document.getElementById('npAlbum').textContent, cover: !document.getElementById('coverWrap').hidden }));
    await page.click('.track-row >> nth=0'); await page.waitForTimeout(1500);
    const f = await np();
    ok(f.t === 'Flac Title' && f.a === 'Flac Artist' && f.al === 'Flac Album', 'FLAC title/artist/album from tags');
    ok(f.cover, 'FLAC embedded art used as the cover (no folder cover)');
    await page.click('.track-row >> nth=1'); await page.waitForTimeout(1500);
    const m = await np();
    ok(m.t === 'Mp3 Title' && m.a === 'Mp3 Artist' && m.al === 'Mp3 Album', 'MP3 title/artist/album from tags');
    ok(page.errors.length === 0, 'no page errors: ' + JSON.stringify(page.errors));
    await ctx.close();
  }

  // ---------- 1. Standard regression: below the header, pixel-identical to baseline ----------
  for (const vp of [[800, 770], [520, 900], [1100, 900]]) {
    const shots = {};
    for (const [tag, url] of [['old', OLD], ['new', NEW]]) {
      const { ctx, page } = await open(browser, url, vp, { 'spool-theme': 'dark' });
      await load(page, ALBUM);
      const headBottom = await page.evaluate(() => Math.ceil(document.querySelector('.deck-head').getBoundingClientRect().bottom));
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.setViewportSize({ width: vp[0], height: h });
      shots[tag] = await page.screenshot({ clip: { x: 0, y: headBottom, width: vp[0], height: h - headBottom } });
      shots[tag + 'Head'] = headBottom;
      if (page.errors.length) console.log(tag, 'errors', page.errors);
      await ctx.close();
    }
    ok(shots.oldHead === shots.newHead, `Standard ${vp.join('x')}: header height unchanged (${shots.oldHead} → ${shots.newHead})`);
    ok(Buffer.compare(shots.old, shots.new) === 0, `Standard ${vp.join('x')}: everything below the header pixel-identical to baseline`);
  }

  // ---------- 1b. Standard header while a track plays (badges filled) ----------
  for (const vp of [[800, 770], [1100, 900]]) {
    const hs = {};
    for (const [tag, url] of [['old', OLD], ['new', NEW]]) {
      const { ctx, page } = await open(browser, url, vp, {});
      await load(page, ALBUM);
      await page.click('#playBtn'); await page.waitForTimeout(1500);
      hs[tag] = await page.evaluate(() => document.querySelector('.deck-head').getBoundingClientRect().height);
      await ctx.close();
    }
    ok(hs.old === hs.new, `Standard ${vp.join('x')} playing: header stays one line (${hs.old} → ${hs.new})`);
  }

  // ---------- 2. Retro behaviour ----------
  {
    const { ctx, page } = await open(browser, NEW, [800, 770], { 'spool-theme': 'dark' });
    const order0 = await page.evaluate(() => [...document.querySelector('.deck').childNodes].filter(n => n.nodeType === 1).map(n => n.id || n.className).join(','));
    await load(page, ALBUM);
    await page.click('#retroToggle');
    let st = await state(page);
    ok(st.look === 'retro', 'cassette icon switches to Retro');
    ok(await page.evaluate(() => document.getElementById('retroToggle').getAttribute('aria-pressed') === 'true'), 'cassette icon shows pressed');
    const fits = await page.evaluate(() => ({ doc: document.documentElement.scrollHeight, vp: innerHeight }));
    ok(fits.doc <= fits.vp, `Retro 800x770 fits with no page scroll (${fits.doc} <= ${fits.vp})`);
    ok(await page.evaluate(() => document.getElementById('retroTop').contains(document.getElementById('playlistWrap'))), 'playlist moved into Retro top');

    await page.click('#playBtn');
    await page.waitForTimeout(1500);
    st = await state(page);
    ok(st.deck === 'playing', 'PLAY → state playing (PLAY latched)');
    await page.click('#playBtn');
    await page.waitForTimeout(300);
    ok((await state(page)).deck === 'playing' && await page.evaluate(() => true), 'PLAY again while playing does nothing');
    ok(await page.evaluate(() => document.getElementById('playBtn').getAttribute('aria-label')) === 'Play', 'Retro PLAY key labelled "Play" while playing');
    await page.click('#pauseKeyBtn');
    await page.waitForTimeout(400);
    ok((await state(page)).deck === 'paused', 'PAUSE → paused (PAUSE latched)');
    ok(await page.evaluate(() => document.getElementById('pauseKeyBtn').getAttribute('aria-pressed')) === 'true', 'PAUSE aria-pressed true');
    await page.click('#pauseKeyBtn');
    await page.waitForTimeout(600);
    ok((await state(page)).deck === 'playing', 'PAUSE again → resumes');
    await page.click('#pauseKeyBtn');
    await page.waitForTimeout(400);
    await page.click('#playBtn');
    await page.waitForTimeout(600);
    ok((await state(page)).deck === 'playing', 'PLAY while paused → resumes');
    await page.keyboard.press('Space');
    await page.waitForTimeout(400);
    ok((await state(page)).deck === 'paused', 'Space still toggles in Retro (pause)');
    await page.keyboard.press('Space');
    await page.waitForTimeout(1600);
    ok((await state(page)).deck === 'playing', 'Space still toggles in Retro (play)');

    // counter vs tCurrent
    // Reads whichever counter is showing: the segmented display (with
    // the LED meters, v1.5.2) or the number drums (with the VU dials).
    const readCounter = () => page.evaluate(() => {
      const seg = document.getElementById('retroSeg');
      if (getComputedStyle(seg).display !== 'none') {
        const map = { abcdef: 0, bc: 1, abdeg: 2, abcdg: 3, bcfg: 4, acdfg: 5, acdefg: 6, abc: 7, abcdefg: 8, abcdfg: 9 };
        const polys = [...seg.querySelectorAll('polygon')], keys = ['a', 'g', 'd', 'f', 'b', 'e', 'c'];
        let out = '';
        for (let i = 0; i < 4; i++) out += map[keys.filter((k, j) => polys[i * 7 + j].getAttribute('class') === 'on').sort().join('')];
        return out;
      }
      return [...document.querySelectorAll('.retro-drum-strip')].map(s => {
        const m = new DOMMatrix(getComputedStyle(s).transform);
        return s.children[Math.round(-m.m42 / s.children[0].offsetHeight)].textContent;
      }).join('');
    });
    await page.click('#pauseKeyBtn'); await page.waitForTimeout(700);
    const t = await page.evaluate(() => document.getElementById('tCurrent').textContent);
    const [mm, ss] = t.split(':');
    const want = mm.padStart(2, '0') + ss;
    const got = await readCounter();
    ok(got === want, `counter (elapsed) matches time readout: ${got} vs ${t}`);
    await page.click('#retroCounterMode'); await page.waitForTimeout(500);
    const tot = await page.evaluate(() => document.getElementById('tTotal').textContent);
    const toSec = x => { const [a, b] = x.split(':'); return +a * 60 + +b; };
    const remGot = await readCounter();
    const remSec = +remGot.slice(0, 2) * 60 + +remGot.slice(2);
    const expRem = toSec(tot) - toSec(t);
    ok(Math.abs(remSec - expRem) <= 1, `counter (remaining) ≈ total − elapsed: ${remGot} (expected ~${expRem}s)`);
    await page.click('#retroCounterMode');
    await page.click('#pauseKeyBtn');
    // rolling: watch a drum mid-transition (drums show with the VU dials)
    await page.click('#vuToggle');
    await page.waitForTimeout(1200);
    const rolled = await page.evaluate(() => new Promise(res => {
      const strips = [...document.querySelectorAll('.retro-drum-strip')];
      const t0 = performance.now();
      (function poll() {
        if (strips.some(s => s.classList.contains('roll') && getComputedStyle(s).transform !== s.style.transform && s.getAnimations().length)) return res(true);
        if (performance.now() - t0 > 2500) return res(false);
        requestAnimationFrame(poll);
      })();
    }));
    ok(rolled, 'counter digits roll (transition seen) during playback');

    // inline VU (already switched on for the rolling check above)
    await page.waitForTimeout(800);
    let vuInfo = await page.evaluate(() => ({
      L: document.querySelectorAll('#retroVuL svg').length, R: document.querySelectorAll('#retroVuR svg').length,
      led: getComputedStyle(document.getElementById('levelMeter')).display,
      vb: document.querySelector('#retroVuL svg')?.getAttribute('viewBox'),
      pressed: document.getElementById('vuToggle').getAttribute('aria-pressed')
    }));
    ok(vuInfo.L === 1 && vuInfo.R === 1, 'gauge icon in Retro: VU dials appear inline either side of the display');
    ok(vuInfo.vb === '0 0 260 120', 'inline dials use the flat face (260×120)');
    ok(vuInfo.led === 'none', 'LED meters hidden while inline VU shows');
    ok(vuInfo.pressed === 'true', 'gauge icon pressed');
    const ang1 = await page.evaluate(() => document.querySelector('#retroVuL svg line[stroke-width="1.6"]').transform.baseVal.getItem(0).angle);
    await page.waitForTimeout(500);
    const ang2 = await page.evaluate(() => document.querySelector('#retroVuL svg line[stroke-width="1.6"]').transform.baseVal.getItem(0).angle);
    ok(ang1 > -44 && ang2 > -44, `inline needles deflect while playing (${ang1.toFixed(1)}°, ${ang2.toFixed(1)}°)`);
    const fits2 = await page.evaluate(() => ({ doc: document.documentElement.scrollHeight, vp: innerHeight }));
    ok(fits2.doc <= fits2.vp, `Retro + VU fits with no page scroll (${fits2.doc} <= ${fits2.vp})`);
    await page.screenshot({ path: SHOT('retro-vu-800-dark') });

    // help panel open in Retro: page may scroll, nothing collapses
    await page.click('#helpToggle'); await page.waitForTimeout(300);
    const helpTop = await page.evaluate(() => document.getElementById('retroTop').getBoundingClientRect().height);
    ok(helpTop >= 340, `Help open in Retro: top section holds its height (${Math.round(helpTop)}px)`);
    await page.click('#helpToggle'); await page.waitForTimeout(300);

    // back to Standard with inline VU open → VU closes, LED back, DOM order restored
    await page.click('#retroToggle'); await page.waitForTimeout(400);
    const back = await page.evaluate(() => ({
      look: document.documentElement.getAttribute('data-look'),
      vu: document.getElementById('vuToggle').getAttribute('aria-pressed'),
      led: getComputedStyle(document.getElementById('levelMeter')).display,
      order: [...document.querySelector('.deck').childNodes].filter(n => n.nodeType === 1).map(n => n.id || n.className).join(','),
      timeRow: document.querySelector('.time-row').children.length,
      meta: document.querySelector('.meta-strip').children.length
    }));
    ok(back.look === null, 'cassette again → Standard');
    ok(back.vu === 'false' && back.led !== 'none', 'leaving Retro closes inline VU and brings the LED meters back');
    ok(back.order === order0, 'Standard element order restored exactly');
    ok(back.timeRow === 2 && back.meta === 2, 'time readouts and counters back in their rows');
    ok(page.errors.length === 0, 'no page errors: ' + JSON.stringify(page.errors));

    // persistence: retro + inline VU restored after reload
    await page.click('#retroToggle'); await page.waitForTimeout(300);
    ok(await page.evaluate(() => document.querySelectorAll('#retroVuL svg').length) === 1, 'back into Retro: deck VU comes back as it was left');
    await page.reload(); await page.waitForTimeout(800);
    const per = await page.evaluate(() => ({
      look: document.documentElement.getAttribute('data-look'),
      vu: document.querySelectorAll('#retroVuL svg, #retroVuR svg').length
    }));
    ok(per.look === 'retro' && per.vu === 2, 'Retro look and deck VU remembered across a reload');
    await ctx.close();
  }

  // ---------- 3. Popout option in Retro ----------
  {
    const { ctx, page } = await open(browser, NEW, [800, 770], { 'spool-look': 'retro', 'spool-vu-popout': '1' });
    await load(page, ALBUM);
    const [pop] = await Promise.all([page.waitForEvent('popup', { timeout: 3000 }).catch(() => null), page.click('#vuToggle')]);
    ok(!!pop, 'Retro + "open in a separate window": gauge icon opens the VU window');
    const inl = await page.evaluate(() => document.querySelectorAll('#retroVuL svg').length);
    ok(inl === 0, 'no inline dials while the window is used');
    if (pop) { await pop.close(); await page.waitForTimeout(1300); }
    ok(await page.evaluate(() => document.getElementById('vuToggle').getAttribute('aria-pressed')) === 'false', 'closing the VU window resets the icon');
    // untick while closed, then the icon goes inline
    await page.click('#optionsToggle');
    await page.click('#vuPopoutToggle');
    await page.click('#optionsToggle');
    await page.click('#vuToggle'); await page.waitForTimeout(300);
    ok(await page.evaluate(() => document.querySelectorAll('#retroVuL svg').length) === 1, 'option off → icon shows dials inline again');
    ok(page.errors.length === 0, 'no page errors: ' + JSON.stringify(page.errors));
    await ctx.close();
  }

  // ---------- 4. Standard VU still opens the window ----------
  {
    const { ctx, page } = await open(browser, NEW, [800, 770], {});
    await load(page, ALBUM);
    const [pop] = await Promise.all([page.waitForEvent('popup', { timeout: 3000 }).catch(() => null), page.click('#vuToggle')]);
    ok(!!pop, 'Standard: gauge icon opens the VU window, as in v1.4');
    if (pop) {
      await page.click('#playBtn'); await page.waitForTimeout(1200);
      const n = await pop.evaluate(() => document.querySelectorAll('#vuWrap svg').length);
      const vb = await pop.evaluate(() => document.querySelector('#vuWrap svg').getAttribute('viewBox'));
      ok(n >= 1 && vb === '0 0 260 150', `VU window dials unchanged (tall face, ${n} dial(s))`);
      await pop.close();
    }
    ok(page.errors.length === 0, 'no page errors: ' + JSON.stringify(page.errors));
    await ctx.close();
  }

  // ---------- 5. Calibration, inline: −18 dBFS tone reads 0 VU ----------
  {
    const { ctx, page } = await open(browser, NEW, [800, 770], { 'spool-look': 'retro', 'spool-retro-vu': '1' });
    await load(page, TONE);
    await page.click('#playBtn'); await page.waitForTimeout(3000);
    const a = await page.evaluate(() => [...document.querySelectorAll('.retro-vu svg line[stroke-width="1.6"]')].map(l => l.transform.baseVal.getItem(0).angle));
    const want = -45 + 90 * Math.pow(10, -3 / 20);
    ok(a.length === 2 && a.every(x => Math.abs(x - want) < 0.6), `inline −18 dBFS tone → 0 VU (${a.map(x => x.toFixed(2)).join(', ')}° vs ${want.toFixed(2)}°)`);
    await ctx.close();
  }

  // ---------- 5b. v1.5.1 fixes ----------
  // C2: -6 dBFS reference option
  {
    const { ctx, page } = await open(browser, NEW, [800, 770], {});
    await page.click('#optionsToggle');
    const has = await page.$('#vuRefOptions [data-ref="-6"]');
    ok(!!has, 'C2: Options offers a −6 dBFS 0 VU reference');
    if (has) {
      await has.click();
      await page.reload(); await page.waitForTimeout(300);
      ok(await page.evaluate(() => document.querySelector('#vuRefOptions [data-ref="-6"]').classList.contains('active')), 'C2: −6 dBFS remembered');
    }
    await ctx.close();
  }
  // C1: Classic leaves the Retro deck in the theme's colours
  {
    const bg = async classic => {
      const { ctx, page } = await open(browser, NEW, [800, 770], { 'spool-look': 'retro', 'spool-meter-classic': classic ? '1' : '0' });
      const r = await page.evaluate(() => {
        const cs = el => getComputedStyle(el);
        return [cs(document.getElementById('retroDeck')).backgroundImage, cs(document.getElementById('nextBtn')).backgroundImage, cs(document.getElementById('retroDisplay')).backgroundColor].join('|');
      });
      await ctx.close();
      return r;
    };
    ok(await bg(false) === await bg(true), 'C1: Classic colours don\'t restyle the Retro deck, keys or display');
  }
  // C3 / C4: press feedback while a transport button is held
  for (const look of ['retro', 'standard']) {
    const { ctx, page } = await open(browser, NEW, [800, 770], { 'spool-look': look });
    await load(page, ALBUM);
    const tf = () => page.evaluate(() => getComputedStyle(document.getElementById('nextBtn')).transform);
    const box = await page.locator('#nextBtn').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    const before = await tf();
    await page.mouse.down(); await page.waitForTimeout(150);
    const held = await tf();
    await page.mouse.up(); await page.waitForTimeout(250);
    const after = await tf();
    const parse = t => t === 'none' ? [1, 0, 0, 1, 0, 0] : t.slice(t.indexOf('(') + 1, -1).split(',').map(Number);
    const h = parse(held);
    if (look === 'retro') ok(Math.abs(h[5] - 2) < 0.01 && parse(after)[5] === 0, `C3: Retro NEXT key presses in while held (translateY ${h[5]}) and springs back`);
    else ok(h[0] < 0.95 && parse(after)[0] === 1, `C4: Standard next button shrinks while held (scale ${h[0].toFixed(2)}) and springs back`);
    await ctx.close();
  }
  // C5: tens-of-seconds drum rolls 5→0 at the minute (VU dials on, so the drums are the counter showing)
  {
    const { ctx, page } = await open(browser, NEW, [800, 770], { 'spool-look': 'retro', 'spool-retro-vu': '1' });
    await load(page, LONG);
    ok(await page.evaluate(() => document.querySelectorAll('.retro-drum-strip')[2].children.length) === 7, 'C5: tens-of-seconds drum has its own 0–5 strip');
    await page.click('#playBtn'); await page.waitForTimeout(1500);
    await page.evaluate(() => { const s = document.getElementById('seek'); s.value = Math.round(57.6 / 70 * 1000); s.dispatchEvent(new Event('change')); });
    const rolled = await page.evaluate(() => new Promise(res => {
      const strip = document.querySelectorAll('.retro-drum-strip')[2];
      const t0 = performance.now();
      (function poll() {
        // the roll to the trailing 0 (cell 6) is the 5→0 step; a snap would never land there
        if (strip.classList.contains('roll') && strip.style.transform.includes((-6 * 100 / 7).toFixed(4).slice(0, 6))) return res(true);
        if (performance.now() - t0 > 5000) return res(false);
        requestAnimationFrame(poll);
      })();
    }));
    ok(rolled, 'C5: at 0:59 → 1:00 the tens-of-seconds drum rolls into its trailing 0 (no snap)');
    await page.waitForTimeout(800);
    const digits = await page.evaluate(() => [...document.querySelectorAll('.retro-drum-strip')].map(s => {
      const m = new DOMMatrix(getComputedStyle(s).transform);
      return s.children[Math.round(-m.m42 / s.children[0].offsetHeight)].textContent;
    }).join(''));
    ok(/^010[0-9]$/.test(digits), `C5: counter reads 01:0x after the minute (${digits})`);
    await ctx.close();
  }
  // C6: Retro cover square, tracking both width and height
  {
    const { ctx, page } = await open(browser, NEW, [800, 770], { 'spool-look': 'retro' });
    await load(page, ALBUM);
    const sizes = [];
    for (const vp of [[800, 770], [780, 770], [900, 650], [1000, 770], [1200, 950]]) {
      await page.setViewportSize({ width: vp[0], height: vp[1] }); await page.waitForTimeout(250);
      sizes.push(await page.evaluate(() => { const r = document.getElementById('coverArt').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
    }
    ok(sizes.every(([w, h]) => Math.abs(w - h) <= 1), 'C6: Retro cover stays square at every size (' + sizes.map(s => s.join('×')).join(', ') + ')');
    ok(sizes[1][0] < sizes[0][0], 'C6: narrowing the window shrinks the cover');
    ok(sizes[4][0] > sizes[3][0], 'C6: a taller window grows the cover');
    await ctx.close();
  }
  // B1: the playlist follows the playing track, but not right after a manual scroll
  // (Standard at 520×700: its single-column list scrolls there; at 800 wide
  // it's tall enough to show all 14 test tracks, so there'd be nothing to test.)
  for (const [look, vp] of [['retro', [800, 650]], ['standard', [520, 700]]]) {
    const { ctx, page } = await open(browser, NEW, vp, { 'spool-look': look });
    await load(page, ALBUM);
    await page.click('.track-row >> nth=0'); await page.waitForTimeout(600);
    for (let i = 0; i < 13; i++) { await page.click('#nextBtn'); await page.waitForTimeout(150); }
    await page.waitForTimeout(800);
    const visible = () => page.evaluate(() => {
      const pl = document.getElementById('playlist').getBoundingClientRect(), a = document.querySelector('.track-row.active').getBoundingClientRect();
      return a.top >= pl.top - 1 && a.bottom <= pl.bottom + 1;
    });
    ok(await visible(), `B1 (${look}): the playing track stays in view as playback moves down the list`);
    // scroll away by hand, then change track: list left alone
    await page.hover('#playlist'); await page.mouse.wheel(0, -2000); await page.waitForTimeout(400);
    await page.click('#prevBtn'); await page.waitForTimeout(800);
    ok(!(await visible()), `B1 (${look}): no jump right after scrolling the list by hand`);
    await ctx.close();
  }
  // v1.5.2: segmented counter with the LED meters, drums with the VU dials
  {
    const { ctx, page } = await open(browser, NEW, [800, 770], { 'spool-look': 'retro' });
    await load(page, LONG);
    await page.click('#playBtn'); await page.waitForTimeout(1200);
    await page.evaluate(() => { const s = document.getElementById('seek'); s.value = Math.round(43 / 70 * 1000); s.dispatchEvent(new Event('change')); });
    await page.waitForTimeout(1500);
    await page.click('#pauseKeyBtn'); await page.waitForTimeout(300);
    const vis = () => page.evaluate(() => ({
      seg: getComputedStyle(document.getElementById('retroSeg')).display !== 'none',
      drums: getComputedStyle(document.getElementById('retroCounter')).display !== 'none',
      h: Math.round(document.getElementById('retroSeg').getBoundingClientRect().height),
      pill: Math.round(document.getElementById('retroCounterMode').getBoundingClientRect().height)
    }));
    let v = await vis();
    ok(v.seg && !v.drums, 'Seg counter: segmented display shows with the LED meters (drums hidden)');
    ok(Math.abs(v.h - 30) <= 1, `Seg counter: 30px tall, in line with the ELAPSED/REMAIN switch (${v.h}px vs ${v.pill}px)`);
    const segText = await page.evaluate(() => {
      const map = { abcdef: 0, bc: 1, abdeg: 2, abcdg: 3, bcfg: 4, acdfg: 5, acdefg: 6, abc: 7, abcdefg: 8, abcdfg: 9 };
      const polys = [...document.querySelectorAll('#retroSeg polygon')];
      const keys = ['a', 'g', 'd', 'f', 'b', 'e', 'c'];
      let out = '';
      for (let i = 0; i < 4; i++) {
        const on = keys.filter((k, j) => polys[i * 7 + j].getAttribute('class') === 'on').sort().join('');
        out += map[on];
      }
      return out;
    });
    const t = await page.evaluate(() => document.getElementById('tCurrent').textContent);
    ok(segText === t.split(':')[0].padStart(2, '0') + t.split(':')[1], `Seg counter: digits match the time readout (${segText} vs ${t})`);
    await page.click('#vuToggle'); await page.waitForTimeout(300);
    v = await vis();
    ok(!v.seg && v.drums, 'Seg counter: number drums show with the VU dials (segments hidden)');
    await page.click('#vuToggle'); await page.waitForTimeout(300);
    await page.click('#optionsToggle');
    await page.click('#segStyleOptions [data-seg="vfd"]');
    await page.reload(); await page.waitForTimeout(400);
    ok(await page.evaluate(() => document.documentElement.getAttribute('data-seg') === 'vfd' && document.querySelector('#segStyleOptions [data-seg="vfd"]').classList.contains('active')), 'Seg counter: style choice (VFD) remembered');
    ok(page.errors.length === 0, 'no page errors: ' + JSON.stringify(page.errors));
    await ctx.close();
  }
  // v1.5.3: in Light mode the Retro display window and counter windows follow the theme
  for (const [theme, wantLight] of [['light', true], ['dark', false]]) {
    for (const meters of ['led', 'vu']) {
      const { ctx, page } = await open(browser, NEW, [800, 770], { 'spool-look': 'retro', 'spool-theme': theme, 'spool-retro-vu': meters === 'vu' ? '1' : '0' });
      const lum = await page.evaluate(() => {
        const L = el => { const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; };
        const counter = document.getElementById(getComputedStyle(document.getElementById('retroSeg')).display !== 'none' ? 'retroSeg' : 'retroCounter');
        return { display: L(document.getElementById('retroDisplay')), counter: L(counter) };
      });
      const light = lum.display > 0.5 && lum.counter > 0.5, dark = lum.display < 0.3 && lum.counter < 0.3;
      ok(wantLight ? light : dark, `v1.5.3: ${theme} mode, ${meters} meters — display ${lum.display.toFixed(2)}, counter ${lum.counter.toFixed(2)} (${wantLight ? 'light' : 'dark'} expected)`);
      await ctx.close();
    }
  }
  // C7: window fitted to the screen on launch (screen and window sizes simulated; resizeTo/moveTo recorded)
  for (const [label, scr, win, expect] of [
    ['1080p laptop, remembered 945×1008 window', { availHeight: 1040, availWidth: 1920, availTop: 0, availLeft: 0 }, { w: 945, h: 1008, x: 400, y: 32 }, { resize: [945, 800], move: [400, 140] }],
    ['1440p desktop, 800×800 window', { availHeight: 1400, availWidth: 2560, availTop: 0, availLeft: 0 }, { w: 800, h: 800, x: 300, y: 200 }, null]
  ]) {
    const ctx = await browser.newContext({ viewport: { width: 800, height: 770 } });
    await ctx.addInitScript(({ scr, win }) => {
      for (const k in scr) Object.defineProperty(screen, k, { get: () => scr[k] });
      Object.defineProperty(window, 'outerWidth', { get: () => win.w });
      Object.defineProperty(window, 'outerHeight', { get: () => win.h });
      Object.defineProperty(window, 'screenX', { get: () => win.x });
      Object.defineProperty(window, 'screenY', { get: () => win.y });
      window.__calls = [];
      window.resizeTo = (w, h) => window.__calls.push(['resize', w, h]);
      window.moveTo = (x, y) => window.__calls.push(['move', x, y]);
    }, { scr, win });
    const page = await ctx.newPage();
    await page.goto(NEW);
    const calls = await page.evaluate(() => window.__calls);
    const want = expect ? [['resize', ...expect.resize], ['move', ...expect.move]] : [];
    ok(JSON.stringify(calls) === JSON.stringify(want), `C7 (${label}): ${JSON.stringify(calls)}`);
    await ctx.close();
  }

  // ---------- 6. Screenshots across looks ----------
  const scenes = [
    ['retro-led-800-dark', [800, 770], { 'spool-theme': 'dark' }],
    ['retro-vu-960-light-blue', [960, 870], { 'spool-theme': 'light', 'spool-accent': 'blue', 'spool-retro-vu': '1' }],
    ['retro-led-960-light-blue', [960, 870], { 'spool-theme': 'light', 'spool-accent': 'blue' }],
    ['retro-vu-800-classic', [800, 770], { 'spool-theme': 'dark', 'spool-accent': 'green', 'spool-meter-classic': '1', 'spool-retro-vu': '1' }],
    ['retro-led-800-classic', [800, 770], { 'spool-theme': 'dark', 'spool-accent': 'green', 'spool-meter-classic': '1' }],
    ['retro-vu-1280-dark-purple', [1280, 900], { 'spool-theme': 'dark', 'spool-accent': 'purple', 'spool-retro-vu': '1' }],
    ['retro-vu-520-narrow', [520, 900], { 'spool-theme': 'dark', 'spool-retro-vu': '1' }],
    ['retro-light-teal-paused', [800, 770], { 'spool-theme': 'light', 'spool-accent': 'teal', 'spool-retro-vu': '1' }, 'pause'],
    ['retro-empty-800', [800, 770], { 'spool-theme': 'dark' }, 'empty'],
    ['retro-seg-led-800-dark', [800, 770], { 'spool-theme': 'dark' }],
    ['retro-seg-vfd-800-dark', [800, 770], { 'spool-theme': 'dark', 'spool-seg-style': 'vfd' }],
    ['retro-seg-red-960-light', [960, 870], { 'spool-theme': 'light', 'spool-seg-style': 'red' }],
    ['retro-seg-led-800-classic', [800, 770], { 'spool-theme': 'dark', 'spool-meter-classic': '1' }],
  ];
  for (const [name, vp, store, mode] of noShots ? [] : scenes) {
    const { ctx, page } = await open(browser, NEW, vp, Object.assign({ 'spool-look': 'retro' }, store));
    if (mode !== 'empty') {
      await load(page, ALBUM);
      await page.click('#playBtn'); await page.waitForTimeout(2600);
      if (mode === 'pause') { await page.click('#pauseKeyBtn'); await page.waitForTimeout(500); }
    }
    const full = vp[0] < 760;
    await page.screenshot({ path: SHOT(name), fullPage: full });
    const f = await page.evaluate(() => ({ doc: document.documentElement.scrollHeight, vp: innerHeight }));
    if (!full) ok(f.doc <= f.vp, `${name}: fits (${f.doc} <= ${f.vp})`);
    if (page.errors.length) ok(false, name + ' errors ' + JSON.stringify(page.errors));
    await ctx.close();
  }

  await browser.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
  process.exit(fails ? 1 : 0);
})();
