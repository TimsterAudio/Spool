// Spool — builds the illustrated user manual (see tools/README.md).
//
//   node tools/build-manual.js            screenshots + build
//   node tools/build-manual.js --no-shots build from the last screenshots
//
// Writes "Spool User Manual.html" (one self-contained file: Spool's own
// fonts and every screenshot embedded, works offline like Spool) and
// "Spool User Manual.pdf" to the repository root. The text lives in
// tools/manual/manual.src.html; placeholders there:
//   {{FONTS}}        Spool's @font-face rules, lifted from spool.html
//   {{IMG:name}}     a screenshot from tools/out/manual-shots/name.jpg
//   {{VERSION}}      the version below
// Screenshots are taken from the real spool.html in headless Chromium,
// playing a generated demo album (tools/out/manual-demo/, git-ignored),
// with numbered callouts drawn onto the key ones.
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) {
  console.error('Playwright not found — see tools/README.md.'); process.exit(2);
}
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');

const VERSION = '1.6';
const TOOLS = __dirname;
const REPO = path.resolve(TOOLS, '..');
const APP = 'file://' + path.join(REPO, 'spool.html');
const OUT = path.join(TOOLS, 'out');
const SHOTS = path.join(OUT, 'manual-shots');
const DEMO = path.join(OUT, 'manual-demo');
const ALBUM = path.join(DEMO, 'Demo Reel');
const HOT = path.join(DEMO, 'Hot');
const noShots = process.argv.includes('--no-shots');

// ---------------------------------------------------------------- demo audio
function ff(args) { execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args]); }
function makeDemo() {
  if (fs.existsSync(path.join(ALBUM, 'cover.jpg')) && fs.existsSync(HOT)) return;
  fs.mkdirSync(ALBUM, { recursive: true });
  fs.mkdirSync(HOT, { recursive: true });
  const font = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
  const fontR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';
  // Cover: dusk gradient, two tape reels, a title.
  ff(['-f', 'lavfi', '-i', 'gradients=s=800x800:c0=0x1d3b53:c1=0xe8913a:x0=0:y0=0:x1=800:y1=800:d=1',
    '-vf', [
      "drawbox=x=150:y=250:w=500:h=300:color=0x101418@0.55:t=fill",
      "drawtext=fontfile=" + font + ":text='SPOOL':fontcolor=0xf6efe2:fontsize=96:x=(w-text_w)/2:y=300",
      "drawtext=fontfile=" + fontR + ":text='DEMO REEL':fontcolor=0xf6efe2@0.85:fontsize=38:x=(w-text_w)/2:y=430"
    ].join(','), '-frames:v', '1', path.join(ALBUM, 'cover.jpg')]);
  const titles = ['Leader Tape', 'Side A', 'Night Drive', 'Chrome Position', 'Morning Reel', 'Capstan Waltz',
    'Bias and Tone', 'Dolby B', 'Take-up Spool', 'Run-out', 'Auto Reverse', 'Side B'];
  titles.forEach((t, i) => {
    const n = String(i + 1).padStart(2, '0');
    const dur = t === 'Night Drive' ? 250 : 8;
    ff(['-f', 'lavfi', '-i', `anoisesrc=color=pink:amplitude=0.45:d=${dur}`, '-ac', '2', '-ar', '44100', '-sample_fmt', 's16',
      '-metadata', `TITLE=${t}`, '-metadata', 'ARTIST=The Spool Sessions', '-metadata', 'ALBUM=Demo Reel',
      '-metadata', `TRACKNUMBER=${i + 1}`, path.join(ALBUM, `${n} ${t}.flac`)]);
  });
  // A deliberately hot track, so the peak lights show.
  ff(['-f', 'lavfi', '-i', 'aevalsrc=sin(2*PI*220*t)*(0.55+0.45*sin(2*PI*0.4*t))|sin(2*PI*330*t)*(0.55+0.45*sin(2*PI*0.4*t+1)):s=44100:d=30', '-sample_fmt', 's16',
    '-metadata', 'TITLE=Into the Red', '-metadata', 'ARTIST=The Spool Sessions', path.join(HOT, '01 Into the Red.flac')]);
}

// ---------------------------------------------------------------- helpers
async function open(browser, vp, store = {}) {
  const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, deviceScaleFactor: 1.5 });
  await ctx.addInitScript(st => {
    Object.defineProperty(window, 'documentPictureInPicture', { value: undefined, configurable: true });
    for (const k in st) localStorage.setItem(k, st[k]);
  }, store);
  const page = await ctx.newPage();
  await page.goto(APP);
  return { ctx, page };
}
async function load(page, dir) {
  await page.setInputFiles('#folderInput', dir);
  await page.waitForSelector('#playBtn:not([disabled])', { timeout: 15000 });
  await page.waitForTimeout(900);
}
// Plays the track titled `title` from `seconds` in, and lets the meters
// settle. (By title: Spool keeps the order the browser hands over, and
// the test harness passes files in raw directory order.)
async function playAt(page, title, seconds) {
  await page.locator('.track-row', { hasText: title }).first().click();
  await page.waitForFunction(() => !document.getElementById('seek').disabled, null, { timeout: 15000 });
  await page.evaluate(sec => {
    const s = document.getElementById('seek');
    const total = document.getElementById('tTotal').textContent.split(':').reduce((m, x) => m * 60 + Number(x), 0);
    s.value = Math.round(sec / total * 1000);
    s.dispatchEvent(new Event('change'));
  }, seconds);
  await page.waitForTimeout(1800);
}
// Numbered callouts on the page itself: [selector, number, where].
// where: 'tl' top-left corner (default), 'tr', 'below', 'left', 'right'.
async function annotate(page, items) {
  await page.evaluate(items => {
    const layer = document.createElement('div');
    layer.id = 'manualCallouts';
    layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:99999';
    document.body.appendChild(layer);
    for (const [sel, n, where] of items) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const d = 24;
      let x = r.left - 6, y = r.top - 6;
      if (where === 'tr') { x = r.right - d + 6; }
      if (where === 'below') { x = r.left + r.width / 2 - d / 2; y = r.bottom + 4; }
      if (where === 'left') { x = r.left - d - 4; y = r.top + r.height / 2 - d / 2; }
      if (where === 'right') { x = r.right + 4; y = r.top + r.height / 2 - d / 2; }
      if (where === 'above') { x = r.left + r.width / 2 - d / 2; y = r.top - d - 4; }
      if (where === 'center') { x = r.left + r.width / 2 - d / 2; y = r.top + r.height / 2 - d / 2; }
      const b = document.createElement('div');
      b.textContent = n;
      b.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${d}px;height:${d}px;border-radius:50%;` +
        'background:#e8513a;color:#fff;font:700 13px/24px "Space Grotesk",sans-serif;text-align:center;' +
        'box-shadow:0 0 0 2px #fff,0 2px 6px rgba(0,0,0,.45)';
      layer.appendChild(b);
    }
  }, items);
}
async function shot(page, name, clip) {
  const opts = { path: path.join(SHOTS, name + '.jpg'), type: 'jpeg', quality: 80 };
  if (clip) opts.clip = clip;
  await page.screenshot(opts);
}
async function box(page, sel, pad = 0, extra = {}) {
  const b = await page.locator(sel).first().boundingBox();
  return { x: Math.max(0, b.x - pad - (extra.l || 0)), y: Math.max(0, b.y - pad - (extra.t || 0)),
    width: b.width + 2 * pad + (extra.l || 0) + (extra.r || 0), height: b.height + 2 * pad + (extra.t || 0) + (extra.b || 0) };
}

// ---------------------------------------------------------------- screenshots
async function takeShots() {
  fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const dark = { 'spool-theme': 'dark' };

  // First launch, nothing loaded.
  { const { ctx, page } = await open(browser, [800, 770], dark);
    await shot(page, 'standard-empty'); await ctx.close(); }

  // Standard tour, with callouts.
  { const { ctx, page } = await open(browser, [800, 770], dark);
    await load(page, ALBUM); await playAt(page, 'Night Drive', 102);
    await shot(page, 'standard-plain');
    await annotate(page, [['#formatBadge', 1, 'below'], ['#coverWrap', 2, 'tl'], ['.now-playing', 3, 'tl'],
      ['#levelMeter', 4, 'tl'], ['.scrubber', 5, 'tl'], ['.transport', 6, 'tl'], ['.meta-strip', 7, 'tl'],
      ['#playlistWrap', 8, 'tr'], ['.head-controls', 9, 'below']]);
    await shot(page, 'standard-tour');
    await page.evaluate(() => document.getElementById('manualCallouts').remove());
    // Header icons, numbered underneath.
    await annotate(page, [...Array(8)].map((_, i) => [`.head-controls > button:nth-child(${i + 1})`, i + 1, 'below']));
    await shot(page, 'header-icons', await box(page, '.head-controls', 8, { b: 30 }));
    await ctx.close(); }

  // Standard, light, teal.
  { const { ctx, page } = await open(browser, [800, 770], { 'spool-theme': 'light', 'spool-accent': 'teal' });
    await load(page, ALBUM); await playAt(page, 'Night Drive', 64);
    await shot(page, 'standard-light'); await ctx.close(); }

  // Theme thumbnails.
  for (const [name, st] of [['theme-green-dark', { 'spool-theme': 'dark', 'spool-accent': 'green' }],
    ['theme-blue-light', { 'spool-theme': 'light', 'spool-accent': 'blue' }],
    ['theme-purple-dark', { 'spool-theme': 'dark', 'spool-accent': 'purple' }],
    ['theme-neutral-light', { 'spool-theme': 'light', 'spool-accent': 'neutral' }]]) {
    const { ctx, page } = await open(browser, [800, 770], st);
    await load(page, ALBUM); await playAt(page, 'Night Drive', 40);
    await shot(page, name); await ctx.close();
  }

  // LED meters close-up, hot track (peak lights lit), theme colour and Classic.
  for (const [name, st] of [['led-meters', dark], ['led-meters-classic', { ...dark, 'spool-meter-classic': '1' }]]) {
    const { ctx, page } = await open(browser, [800, 770], st);
    await load(page, HOT); await playAt(page, 'Into the Red', 6);
    await shot(page, name, await box(page, '#levelMeter', 2)); await ctx.close();
  }

  // VU window: two dials, and the compact dual-needle dial.
  { const { ctx, page } = await open(browser, [800, 770], dark);
    await load(page, ALBUM); await playAt(page, 'Night Drive', 120);
    const [pop] = await Promise.all([page.waitForEvent('popup'), page.click('#vuToggle')]);
    await pop.waitForLoadState();
    await pop.setViewportSize({ width: 560, height: 200 }); await pop.waitForTimeout(1200);
    await pop.screenshot({ path: path.join(SHOTS, 'vu-window.jpg'), type: 'jpeg', quality: 82 });
    await pop.setViewportSize({ width: 300, height: 190 }); await pop.waitForTimeout(1200);
    await pop.screenshot({ path: path.join(SHOTS, 'vu-window-compact.jpg'), type: 'jpeg', quality: 82 });
    await ctx.close(); }
  { const { ctx, page } = await open(browser, [800, 770], { ...dark, 'spool-meter-classic': '1' });
    await load(page, ALBUM); await playAt(page, 'Night Drive', 150);
    const [pop] = await Promise.all([page.waitForEvent('popup'), page.click('#vuToggle')]);
    await pop.waitForLoadState();
    await pop.setViewportSize({ width: 560, height: 200 }); await pop.waitForTimeout(1200);
    await pop.screenshot({ path: path.join(SHOTS, 'vu-window-classic.jpg'), type: 'jpeg', quality: 82 });
    await ctx.close(); }

  // Retro tour, LED meters, with callouts.
  const retro = { ...dark, 'spool-look': 'retro' };
  { const { ctx, page } = await open(browser, [800, 770], retro);
    await load(page, ALBUM); await playAt(page, 'Night Drive', 102);
    await shot(page, 'retro-plain');
    await annotate(page, [['#coverWrap', 1, 'tl'], ['#playlistWrap', 2, 'tr'], ['#retroSeg', 3, 'left'],
      ['#retroCounterMode', 4, 'right'], ['#retroDisplay .now-playing', 5, 'left'], ['#levelMeter', 6, 'tl'],
      ['.retro-row-b .scrubber', 7, 'above'], ['.transport', 8, 'left']]);
    await shot(page, 'retro-tour');
    await page.evaluate(() => document.getElementById('manualCallouts').remove());
    await shot(page, 'retro-keys', await box(page, '.transport', 6));
    await ctx.close(); }

  // Retro with the VU dials in the deck; Retro light.
  { const { ctx, page } = await open(browser, [800, 770], { ...retro, 'spool-retro-vu': '1' });
    await load(page, ALBUM); await playAt(page, 'Night Drive', 125);
    await shot(page, 'retro-vu'); await ctx.close(); }
  { const { ctx, page } = await open(browser, [800, 770], { 'spool-theme': 'light', 'spool-accent': 'blue', 'spool-look': 'retro', 'spool-retro-vu': '1' });
    await load(page, ALBUM); await playAt(page, 'Night Drive', 125);
    await shot(page, 'retro-light'); await ctx.close(); }

  // Tape counter styles.
  for (const [name, st] of [['counter-drums', { ...retro, 'spool-retro-vu': '1' }], ['counter-led', retro],
    ['counter-vfd', { ...retro, 'spool-seg-style': 'vfd' }], ['counter-red', { ...retro, 'spool-seg-style': 'red' }]]) {
    const { ctx, page } = await open(browser, [800, 770], st);
    await load(page, ALBUM); await playAt(page, 'Night Drive', 102);
    await page.click('#pauseKeyBtn'); await page.waitForTimeout(400);
    await shot(page, name, await box(page, '.retro-counter-wrap', 6)); await ctx.close();
  }

  // Options panel.
  { const { ctx, page } = await open(browser, [800, 770], dark);
    await page.click('#optionsToggle'); await page.waitForTimeout(400);
    await page.locator('#optionsPanel').screenshot({ path: path.join(SHOTS, 'options.jpg'), type: 'jpeg', quality: 82 });
    await ctx.close(); }

  await browser.close();
}

// ---------------------------------------------------------------- build
async function build() {
  const app = fs.readFileSync(path.join(REPO, 'spool.html'), 'utf8');
  const fonts = (app.match(/@font-face\s*\{.*?\}/gs) || []).join('\n');
  let html = fs.readFileSync(path.join(TOOLS, 'manual', 'manual.src.html'), 'utf8');
  html = html.replace('{{FONTS}}', fonts).replace(/\{\{VERSION\}\}/g, VERSION);
  const missing = [];
  html = html.replace(/\{\{IMG:([\w-]+)\}\}/g, (_, name) => {
    const f = path.join(SHOTS, name + '.jpg');
    if (!fs.existsSync(f)) { missing.push(name); return ''; }
    return 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64');
  });
  if (missing.length) { console.error('Missing screenshots: ' + missing.join(', ')); process.exit(1); }
  const outHtml = path.join(REPO, 'Spool User Manual.html');
  fs.writeFileSync(outHtml, html);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + outHtml);
  await page.emulateMedia({ media: 'print', colorScheme: 'light' });
  await page.pdf({ path: path.join(REPO, 'Spool User Manual.pdf'), format: 'A4', printBackground: true,
    margin: { top: '16mm', bottom: '18mm', left: '15mm', right: '15mm' },
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: `<div style="width:100%;font:8px sans-serif;color:#888;text-align:center">Spool ${VERSION} — User Manual · <span class="pageNumber"></span> / <span class="totalPages"></span></div>` });
  await browser.close();
  const kb = f => Math.round(fs.statSync(path.join(REPO, f)).size / 1024) + ' KB';
  console.log(`Wrote "Spool User Manual.html" (${kb('Spool User Manual.html')}) and "Spool User Manual.pdf" (${kb('Spool User Manual.pdf')})`);
}

(async () => {
  if (!noShots) { makeDemo(); await takeShots(); }
  await build();
})();
