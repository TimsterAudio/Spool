# Spool — Changelog
Timster's Audio Works

## v1.6 — The User Manual (wrap-up release)
After v1.5.3 was tested in everyday use on Linux Mint + Brave and
Windows with no major concerns left, Spool was wrapped up at v1.6. The
player itself is unchanged from v1.5.3; this release adds the manual
and closes out the documentation.

### Spool User Manual
- **`Spool User Manual.html`** — a complete, illustrated manual in one
  self-contained file, in keeping with Spool itself: Spool's own fonts
  and every screenshot are embedded, nothing is fetched, it works
  offline. Contents rail on wide screens, readable on a phone, follows
  the system's dark/light setting.
- **`Spool User Manual.pdf`** — the same manual laid out for print
  (A4, 33 pages, page numbers, a chapter per page break).
- **16 chapters:** welcome; getting started (browsers, launchers and
  first-run prompts, window size); loading music (the "upload"
  question, sub-folders, formats); a numbered tour of the player and
  its toolbar; playing (transport, shortcuts, media keys, gapless,
  random play); track info and cover-art lookup; sound quality
  (bit-perfect playback, the format badges); the LED meters; the VU
  meters (including choosing a 0 VU reference); the Retro look (keys,
  tape counter styles, meters in the deck); colours and themes; an
  Options reference table; the activity log; troubleshooting; privacy
  and what's remembered; a quick-reference card.
- **Real screenshots, numbered callouts** — 24 images taken from
  Spool v1.6 itself in headless Chromium, playing a generated demo
  album, with numbered markers drawn onto the tour images.
- **Rebuildable:** `tools/build-manual.js` takes the screenshots and
  assembles both files from `tools/manual/manual.src.html`, so the
  manual can be kept true to the app if it changes again.

### Also
- In-app Help gains a first line pointing to the manual; `User
  Guide.txt` points to it too and stays as the plain-text version.
- `README.txt`, `FEATURE_SUMMARY.md`, `WHAT_SPOOL_IS.md`,
  `HANDOFF_BRIEF.md` and `tools/README.md` updated for v1.6.
- `BUGS_AND_ADJUSTMENTS.md` marked current as of v1.6; the parametric
  EQ (D1) is parked as the first item if development resumes.
- Tests: `tools/run-checks.js` all pass, Standard pixel-identical to
  v1.5.3.

## v1.5.3 — Retro Display Follows Light Mode
Spotted straight away in v1.5.2: in Light mode the Retro deck's
display window and tape counter stayed dark while everything else was
light.

- **The display window follows the theme in Light mode.** v1.5 made it
  dark smoked glass on purpose (a pale one had washed out in the
  mockups, and it read fine in a first check — B11), but in practice it
  looked out of place against a light theme.
- **So does the tape counter.** Number drums go light with dark digits
  and softer curvature shading. The segmented display sits on a light
  panel, unlit segments faint as before, with deeper colours so they
  read on light — LED in the meter colour (already the theme's darker
  light-mode shade), VFD deep teal-green instead of pale cyan, red a
  deeper red — and no glow, which only muddies on a light background.
- Dark mode unchanged.
- All the counter/display colours are now tokens (`--retro-counter-*`,
  `--retro-drum-*`, `--retro-seg-*`) set once for dark and once for
  light, alongside the existing `--retro-*` key and display tokens.
- Tests: a new check that in Light mode the display window and counter
  windows are light (and dark in Dark mode).

## v1.5.2 — Segmented Tape Counter
Requested during v1.5 testing: with the LED meters in the Retro deck,
mechanical number drums didn't match — the counter should be a
segmented LED or vacuum fluorescent display.

- **The counter now follows the meters.** VU dials in the deck → the
  number drums, as before. LED meters → a **segmented display**: four
  slanted seven-segment digits and a colon, unlit segments faintly
  visible (as on the LED meters themselves), with a soft glow behind
  display glass. Digits change instantly, as a real segmented display
  does. Both are kept in step all the time, so switching meters never
  shows a stale time.
- **Sized to sit level with the ELAPSED / REMAIN switch** — 30px tall,
  about 25% smaller than the first mockups, which were felt to be a
  little large.
- **Three styles, in Options** ("Retro look: tape counter with the LED
  meters"), remembered (`spool-seg-style`):
  - **LED (meter colour)** — the default: the LED meters' own lit
    colour, so it follows the colour theme, and turns green with
    Classic colours.
  - **VFD (blue-green)** — the vacuum fluorescent glow of many 80s
    decks.
  - **LED (red)** — the classic red LED clock.
- Built once as a single SVG; a time change only flips the class on
  the segments that differ — nothing allocated per frame.
- Tests: `run-checks.js` checks which counter shows with which meters,
  that the segments decode to the time readout, the 30px height, and
  that the style choice is remembered; screenshots of all three.
- Docs: Help, `User Guide.txt` (sections 14 and 18),
  `FEATURE_SUMMARY.md`.

## v1.5.1 — Fixes From Real-World Testing
The first batch from `BUGS_AND_ADJUSTMENTS.md`: v1.5 was tested on real
hardware (Linux Mint + Brave, a 1080p laptop and a 1440p Windows
desktop), all 21 checks in that file's section A were run, and this
fixes everything they turned up. IDs below are that file's.

### Fixes
- **The playlist follows the playing track (B1)** — in both looks.
  Nothing ever scrolled the list, so once playback moved past the
  visible rows the highlighted track disappeared off the bottom and
  stayed there. Now each track change scrolls the list (never the
  page) just far enough to show it, plus one row of look-ahead going
  down. It leaves the list alone for 5 seconds after you scroll it
  yourself (wheel, touch, scrollbar, keys).
- **Retro cover art scales and stays square (C6).** v1.5 sized it by
  the height above the deck alone, with a width cap, so it never
  tracked the window's width and went out of square when narrowed —
  406×423 at the default 800×800, slightly cropped. It's now the
  smaller of the available height and 58% of the width (CSS container
  query units), square at every size.
- **The window fits the screen on launch (C7).** Chromium-based
  browsers restore an app window's remembered size and position,
  overriding the launchers' `--window-size=800,800`; on a 1080p laptop
  that was measured as a 945×1008 window filling the whole usable
  height and running under the panel. At startup, if the window
  doesn't fit the usable screen area (with allowance for the window
  manager's title bar), Spool resizes it to 800 high (less on a short
  screen) and centres it vertically — once, so it never fights a
  resize. Confirmed on the laptop that Brave allows this for app
  windows; ignored by the browser in an ordinary tab.
- **Tape counter: the tens-of-seconds drum rolls at the minute (C5).**
  It shared the other drums' 0–9 strip, so its 5→0 wasn't a single
  step and snapped (and 0→5 counting down). It now has its own 0–5
  strip with a trailing 0, rolling the same way the others do 9→0.

### Adjustments
- **Classic colours no longer restyles the Retro deck (C1).** The
  brushed-aluminium deck with black keys came across as tacky in
  practice. Classic now changes only the meters in Retro (green LED
  segments, cream VU faces), exactly as in Standard; the deck follows
  the colour theme. (Also removes B7, a Firefox-only scrubber colour
  quirk of that deck.)
- **−6 dBFS 0 VU reference (C2)**, for very hot masters that still run
  in the red at −8. Their loudest moments will still pin the needle —
  a real VU meter does the same on a signal that hot.
- **Retro keys press in while held (C3).** Only the latching PLAY and
  PAUSE ever looked pressed; START, PREV and NEXT didn't move. Every
  key now goes down while held and springs back on release (PLAY and
  PAUSE then stay down if they latch), so even PLAY pressed while
  already playing is felt (B9).
- **Subtle press feedback in Standard (C4)**: transport buttons shrink
  slightly and take the accent colour while clicked. The only visible
  change to Standard, and only during a click.

### Testing
- `tools/run-checks.js` gained a check for each item above (C7 with
  simulated screen/window sizes, recording the resize/move calls),
  plus a 70s fixture for the counter's minute change. Standard below
  the header pixel-identical to v1.5 when idle; all checks pass.
- Frame timing unchanged from v1.5 (one occasional long frame in the
  headless run, present before these changes too — environment noise).
- Still to confirm on real hardware: C7 on the laptop at launch (the
  resize was confirmed by hand from the console, not yet via startup).

### Documentation
- Help, `User Guide.txt` (sections 2, 4, 14, 17, 18),
  `FEATURE_SUMMARY.md`, `HANDOFF_BRIEF.md`; `BUGS_AND_ADJUSTMENTS.md`
  entries marked fixed.

## v1.5 — The Retro Look
An optional second look, styled after a cassette deck, switched from a
new cassette icon in the header. **Standard stays the default and is
unchanged** — Retro is opt-in. Both looks play music exactly the same
way.

### How it came about
v1.4's VU meters worked, but living in a separate window wasn't a good
look. Building them into the main window was mocked up (in the build
environment, with the real app and real dials) in two placements — in
the left column, and as a full-width "meter bridge" — and with a
flatter dial face. Every version ran into the same thing: the cover
art, square and as wide as its column, grows with the window, so
there was never room for the dials at the launchers' 800×800 without
a taller window. The layout redesign that came out of that — cover
top-left and playlist top-right sharing the top, a full-width tape-deck
section along the bottom — fixed it properly, and became the Retro
look rather than a replacement for Standard: Standard is where Spool
started and should stay consistent.

### The Retro layout
- **Cover art top-left**, sized to the height the deck leaves it
  (always square) — so it can no longer push anything off-screen,
  however wide the window. **Playlist top-right**, scrolling on its
  own.
- **The deck**, full width along the bottom: meters either side of a
  display window, the position bar, and the transport keys.
- **Fits the window exactly at 760px and wider** — at the launchers'
  800×800 included, with LED or VU meters — so the page itself never
  scrolls. Narrower, it stacks (cover, playlist in a fixed scrolling
  box, then the deck with a single dual-needle VU dial) and scrolls,
  as Standard's single column does. With Help or Options open the
  deck grows to fit and the page scrolls, the top section held at a
  fixed height rather than squashed.
- No folder loaded: the playlist's "Choose a folder…" message fills
  the top, and the display reads "No track loaded".

### Display window and tape counter
- Artist, title and album move into a recessed display window in the
  middle of the deck.
- **Tape counter**: mm:ss on four mechanical-style number drums.
  Digits roll to their next value as the time ticks over (9→0 rolls on
  into a trailing 0 and snaps back, so a drum never spins backwards
  through every digit); a seek or a new track snaps straight to the
  new time. Real counters counted reel turns, which would be charming
  and useless — this counts time.
- **ELAPSED / REMAIN** switch beside it; the lit word is what the
  counter is showing. Remembered (`spool-counter-mode`).
- Like the meters, nothing is allocated per frame: the counter only
  touches the DOM when the shown second changes, and the transform
  strings are made once.

### Piano-key transport
- The same five buttons as Standard's transport, restyled as
  rectangular keys with a lamp and a label each — START, PREV, PLAY,
  NEXT — plus a new **PAUSE** key (Retro only).
- **PLAY latches down while playing**, lamp lit; pressing it again
  while playing does nothing, as on a real deck. **PAUSE latches while
  paused** and releases (resuming) when pressed again; PLAY also
  resumes from pause. Neither is latched when stopped (nothing loaded,
  playlist ended, playback failed).
- Space, the media keys and the OS media controls still toggle
  play/pause in both looks — nothing about them changed.

### VU meters in the deck
- In Retro, the **gauge icon swaps the deck's LED meters for VU
  dials** in place, and back. Remembered (`spool-retro-vu`), including
  across switching to Standard and back.
- The inline dials use a **flatter face** (260×120 rather than the
  window's 260×150): same scale and arc, lower plate and "VU"
  lettering moved up. Same measurement, ballistics, PEAK lights and
  colours as the window — verified in the build environment: a
  −18 dBFS tone reads 0 VU inline, as it does in the window.
- They run on the main window's own frames (the VU window runs on its
  own, as before), via a second host in the VU code
  (`vu.mode === 'inline'`).
- **New option: "Retro look: open VU meters in a separate window"**
  (off by default) for anyone who prefers the window in Retro too.
  Changing it while the meters are showing moves them across
  immediately. In Standard the gauge icon opens the window, exactly as
  in v1.4.

### Colours
- The deck follows the colour theme and Dark/Light mode. In light
  mode the display window is dark smoked glass, as on most real decks
  — a pale one washed out against the light panel in the mockups.
- **Classic colours** turns the deck into brushed aluminium with black
  keys and amber lamps, for every theme — alongside the green LED
  meters and cream VU faces Classic already gave.

### How it's built (and why Standard can't drift)
- One set of elements. Switching to Retro moves ten existing elements
  (cover, playlist, now-playing text, LED meters, the two time
  readouts, scrubber, transport, list counter, played count) into
  Retro containers in the markup; switching back returns each to a
  placeholder comment left at its original spot. Every element
  reference, listener and piece of state carries across, and the
  playback engine, tags, Media Session and shortcuts don't know which
  look is showing.
- All Retro styling is in its own block at the end of the stylesheet,
  under `:root[data-look="retro"]`; no Standard rule was edited for it.
- Remembered between sessions (`spool-look`).

### The one change to Standard: header spacing
- The header now holds eight icons (cassette between the gauge and
  Dark/Light). At 800px wide, with a track playing and both badges
  filled, eight icons at the old 6px spacing wrapped the header onto a
  second line; the spacing is now **4px**, which keeps it on one line.
  Nothing else in Standard changed.

### Testing
- In the build environment (headless Chromium, real files through the
  folder input):
  - **Standard regression:** Standard against the v1.4.1 commit, same
    folder and window sizes (800×770, 520×900, 1100×900) — everything
    below the header pixel-identical, and the header the same height
    with a track playing.
  - **Retro behaviour:** switching both ways (element order restored
    exactly); PLAY/PAUSE latching and Space; the counter against the
    time readout in both modes, and rolling; inline VU on and off, LED
    meters hidden and restored; leaving Retro with inline VU open;
    persistence across a reload; the separate-window option both ways;
    inline calibration; fitting with no page scroll at 800×770,
    960×870, 1280×900; no page errors.
  - **Frame timing:** 10s of playback in Standard, Retro + LED and
    Retro + VU — no dropped frames in any of them.
  - Screenshots across dark/light, several colour themes, Classic,
    narrow and empty states.
- Not verifiable there, so still to do on real hardware: how it looks
  and feels on a real display, the counter's roll at full frame rate,
  and real listening.

### Documentation
- In-app Help (new "Retro look" section; VU meters and Options
  updated), `User Guide.txt` (new section 18; sections 4, 14 and 17
  updated), `FEATURE_SUMMARY.md`, `WHAT_SPOOL_IS.md` and
  `HANDOFF_BRIEF.md`.

## v1.4.1 — FLAC Tags Actually Read
Found while mocking up a layout redesign in the build environment:
FLAC files were showing file-name titles even though they had proper
tags. Embedded track metadata (v0.79) has always claimed FLAC support,
and the FLAC parser itself (`parseFlacTags`) was correct — but the
extension gate in front of every tag read, `TAGGABLE_EXT`, only listed
`mp3|m4a|aac|alac`, so `readTrackTags` returned before the parser was
ever reached. FLAC files have never had their tags or embedded artwork
read.

- **Fixed:** `flac` added to `TAGGABLE_EXT`. FLAC title, artist,
  album and track number now come from the file's Vorbis comments, and
  embedded FLAC artwork is used as the cover fallback when the folder
  has no cover image — the same as MP3 and M4A.
- **Verified in the build environment** (headless Chromium, real
  files through the folder input): a tagged FLAC with embedded art
  showed file-name title and no cover before the change, correct tags
  and the embedded cover after it; a tagged MP3 alongside it was
  unaffected either way.
- A reminder of the "treat untested as unverified" rule in
  `HANDOFF_BRIEF.md`: this had passed every code-level check since
  v0.79, because the parser was right — only running real files
  through the real app showed it was never called.

## v1.4 — VU Meters (in their own window)
Optional classic needle VU meters, opened from a new header icon into
a window of their own. Also the first release tested by actually
running Spool inside the build environment (headless Chromium, real
audio files), on top of the project owner's own real-browser testing.

### The VU window
- **New gauge icon in the header** (between Clear playlist and
  Dark/Light) opens and closes it; highlighted while open. The header
  now holds seven icons.
- **Its own window, not part of the main layout.** Two readable dials
  don't fit the main layout at the launchers' default 800×800 size
  (they'd come out around 150px each, scale numbers ~6px), so they
  live in a separate window instead: a **Document Picture-in-Picture**
  window where the browser offers it (Chrome/Edge — always on top,
  like a meter bridge), an **ordinary pop-up** otherwise. Both paths
  tested.
- **Scales with the window.** The dials are SVG, so any size renders
  cleanly. A wide window shows **two separate dials**; once each would
  drop below 200px, it switches to **one dual-needle dial** (L and R
  needles, colour-keyed on the face's lower plate).
- **Runs on the VU window's own animation frames**, so the needles
  keep moving with the main window minimised. Reads the same analysers
  as the LED meters, every sample once.
- **Space and Shift+arrow shortcuts work from the VU window** — the
  main keyboard handler is now a named function both windows share.
- Closing is detected from the window's own `pagehide`, with a
  once-a-second check as a safety net, so the LED meters can't be left
  hidden behind a window that's already gone. A pop-up is also closed
  if the main window closes (Picture-in-Picture does this itself).

### Measurement and ballistics
- **Average, not peak.** Full-wave rectified average over each
  frame's new samples, scaled by π/2 so a steady sine reads its peak
  level — the usual convention, so "0 VU = −18 dBFS" means a sine
  peaking at −18 dBFS reads 0.
- **Needle modelled as a damped spring.** Verified in the build
  environment against a −18 dBFS test tone: 99% of travel in about
  0.3s with about 1% overshoot (the VU standard), settling exactly at
  0 VU. The fall is deliberately 10% slower than the rise — chosen by
  ear during the mockups, a small, intended departure from the
  symmetric standard.
- **Linear-in-voltage dial**, as real VU meters are: 0 VU at ~71% of
  the arc, +3 at the end stop, red zone 0 to +3.

### PEAK lights
- One per channel on each face, lit at **−1 dBFS** from the raw
  per-frame peak — the clip warning, since a VU needle is too slow by
  design to show one. Same hold-time setting as the LED meters' peak
  lights; click to clear (clearing either set clears both). Timing
  uses the VU window's own frame clock, since a separate window has
  its own time origin.

### Faces and colours
- **Classic colours off:** the face follows the colour theme and
  Dark/Light mode — derived live from the theme's own custom
  properties, so every combination gets a matching face with no second
  colour table to maintain. Updates instantly on any theme, mode or
  OS-appearance change.
- **Classic colours on:** a fixed vintage cream face for every theme
  — the VU equivalent of the LED ladder's fixed green. On the
  dual-needle face, R is navy rather than red so it doesn't disappear
  into the red zone.
- **Depth**: a lit bezel, a recessed backlit face with edge falloff,
  a soft needle shadow, glass reflection, a domed PEAK lens — all
  static shading except the needle shadow, which is two extra lines
  moving with the needle. No blur filters.

### Options → Level meters
- **"Hide LED meters while the VU window is open"** — on by default.
  The LED meter area collapses (the scrubber moves up) and the LED
  meters stop doing any work at all; they come back, cleared, the
  moment the VU window closes, however it closes. Changing the setting
  while the window is open applies immediately.
- **0 VU reference:** −20, −18 (default), −14, −12, −10, −8 dBFS.
  Originally just −20/−18/−14; extended after the first real-music
  test reported the needles running in the red even at −14 on a track
  that only just reached 0 on the LED meters. Investigated as a
  possible calibration bug and confirmed not to be one: the meter was
  right, and the range was too low. LED meters show peaks; VU shows
  average level, and modern masters average only 8–10 dB below full
  scale versus 18–20 for older, dynamic recordings. Simulated in the
  build environment: a −9 dBFS-average "modern master" pins the needle
  at −18 and −14 and reads about +3 at −10, +1 at −8; a −20
  dBFS-average dynamic recording reads 0 at −18. Help and Options
  text now explain this so the meter doesn't look broken.
- Both remembered between sessions (`spool-vu-hide-leds`,
  `spool-vu-ref`).

### Performance
- Same rule as the LED meters after the v1.3 stall: **nothing
  allocated per frame.** Needle angles go through pre-made
  `SVGTransform` objects (`setRotate`) rather than transform strings;
  the dials are only rebuilt on layout or theme change.

### Tried and dropped: theme-coloured title bar
- Spool's `theme-color` (still a fixed `#15171a` that matches no
  theme) was made to follow the colour theme and mode. On the project
  owner's Linux Mint + Brave setup the title bar stayed grey — the
  window manager draws it there, not the browser — and adjusting Brave
  settings to test further wasn't worth it for a cosmetic gain.
  Reverted completely; not in this release. Would likely work on
  Windows, or with Brave drawing its own window frame, if anyone
  revisits it.

### Testing
- **New: Spool can now be run inside the build environment** — a
  headless Chromium was available, driven by Playwright with generated
  test tones loaded through the real folder input. Verified:
  calibration (−18 dBFS tone → 0 VU), ballistics, PEAK lights,
  pause → needles to rest, keyboard shortcuts from the VU window,
  both window types opening/closing/reopening, LED meter
  hide/collapse/restore in every order, theme and Classic face
  changes. Not verifiable there: anything about real audio output,
  real displays, or a specific OS/browser's window behaviour. Two
  small bugs caught this way before release: the VU window's title
  being wiped during setup, and the Picture-in-Picture check not
  coping with the API being present but unusable.
- **Real-world:** tested by the project owner with real music on
  Linux Mint + Brave — the source of the reference-range change above.

### Project
- Spool now lives in a git repository.

### Documentation
- In-app Help, `User Guide.txt` (new section 17; section 14
  updated), `FEATURE_SUMMARY.md`, `WHAT_SPOOL_IS.md` and
  `HANDOFF_BRIEF.md` updated to match.

## v1.3 — Level Meters Rebuilt: Segmented dB Scale, Peak LEDs, Classic Colours
The first feature work since the v1.2 resting point, and the first
pass on this project with a real browser in the loop as it was built:
every step below was looked at in an actual browser between rounds,
which is how the one real bug in this pass (a periodic stall, see
below) was caught at all.

### The meter itself: segmented, on a dB scale
- **The smooth L/R bars are now LED-style segment ladders** — in the
  spirit of the first LED meters on tape decks. 20 equal-width
  segments per channel, each one a dBFS threshold, lit whole or not at
  all (never part-lit), with unlit segments left faintly visible (20%)
  in their own zone colour, the way a dark LED still shows behind its
  lens. 1px gaps between segments.
- **dB scale instead of linear amplitude.** The old bar was linear in
  amplitude, so everything from silence to -20dBFS lived in the first
  10% of it and quiet passages barely moved it. Segments now step in
  dB, laid out the way deck meters were: coarse at the bottom (-50,
  -40, -35, -30, -25, -20, -17, -14, -12) and one segment per dB from
  -10 to 0, where headroom decisions actually happen. A strictly
  dB-linear layout was considered and rejected: it squeezes -3..0 into
  the last few percent of the bar, too tight for the peak LEDs (below)
  to sit over them.
- **A printed dB scale between the L and R bars** — 40, 30, 20, 10, 6,
  3, 2, 1, 0, with "dB" in the label column, minus signs omitted as on
  most deck meters (at one segment per dB, "−3 −2 −1" side by side
  doesn't fit at the narrowest layout). Small ticks point at both
  bars.
- **One table drives everything.** `METER_SEGMENT_DB` in the script is
  the single source of truth for segment thresholds, scale marks and
  peak LED positions — change it and all three follow. Segments are
  positioned so their centres land at exactly the same `calc()` the
  scale marks and LEDs use, so they stay aligned at any width.
- **Release behaviour unchanged in principle** — instant rise, same
  220ms half-life on amplitude — which on a dB scale reads as a steady
  ~27dB/s fall, top to bottom.
- Bar height 4px → 6px, so segments read as segments rather than
  dashes.

### New: peak LEDs (-3 / -2 / -1 / 0 dBFS, per channel)
- Four latching indicators per channel, above the L bar and below the
  R bar, each centred over the segment it repeats. They light from the
  raw per-frame peak (before the bar's smoothing), so they answer "did
  the signal actually reach this level," not "roughly how loud was it."
- **Stay lit for a configurable hold** (Options → Level meters → Peak
  indicator hold): 0.5s, 1s, 2s (default), 3s, 5s, 10s, or *Until
  cleared*. Each new hit re-arms that LED's hold. Clicking either LED
  row clears all eight — the only way they go out in *Until cleared*
  mode. They also clear on a hold-time change and when the playlist is
  cleared.
- **Deliberately survive pause.** The bars still drop to rest on
  pause, as before; the LEDs keep their hold, since a clip light that
  vanishes the moment you pause to look at it isn't much use. Their
  expiry runs independently of the meter's animation loop for the same
  reason.
- **0dBFS means 32767/32768, not 1.0.** The largest positive 16-bit
  sample decodes to just under 1.0, so a plain 1.0 threshold would
  never light for a 16-bit file peaking at full scale on the positive
  side. 24-bit and float sources reach it at full scale too. Same
  threshold for the bar's top segment.
- Kept outside the bar rather than as latched segments inside it, on
  purpose: a held segment inside a moving bar is ambiguous about
  whether it's the level now or a held peak. Lit LEDs glow; bar
  segments don't — the visible difference between "held" and "live."

### Colours
- **The top four steps are now distinct** — pale amber (-3), amber
  (-2), orange-red (-1), red (0) — fixed across every colour theme,
  replacing the old two-zone amber/red. Separate Dark and Light mode
  sets (Light's deeper, so the pale end still separates from a pale
  panel); contrast against each mode's panel checked numerically. The
  peak LEDs share the same per-dB colours.
- **New: Classic colours** (Options → Level meters, off by default).
  When on, everything below -3dB lights a fixed green for every colour
  theme — the green/amber/red layout of hardware meters — instead of
  following the theme's own colour. Fixes a real readability gap as
  well as being a look: with the red theme, below-threshold segments
  were already red, blurring "normal" into "warning." (With the green
  theme, Classic looks almost identical to off — expected, not a bug.)
- Meter colours live in their own `--meter-*` custom properties on
  dedicated selectors (one Dark set, one Light set, one
  `data-meter="classic"` override), not inside the theme × accent
  blocks — none of those blocks touch them, so one set covers every
  combination.

### Under the hood: every sample now read
- **The level tap used to read only 256 samples per animation frame**
  — about 6ms of every ~16ms frame at 44.1kHz, so most short peaks
  were never looked at. Fine for a moving bar; not for a 0dBFS light.
  The analyser window is now sized from the context's sample rate to
  cover the longest allowed frame gap (100ms), and each frame scans
  exactly the samples that arrived since the previous one — every
  sample seen once. Side effect: the bars catch transients they used
  to miss, and may look slightly livelier than v1.2.1's.

### Fix found during development: periodic meter stall
- **Reported directly:** a brief pause in the meters every 10–20
  seconds, not present before this pass. Cause: the first version of
  the peak hold armed a fresh `setTimeout` (plus a closure) for every
  lit LED on every frame — up to ~480 allocations a second on loud,
  dense material — and garbage collection showed up as the stall.
- **Fixed by making the per-frame path allocate nothing:** each LED
  stores a plain expiry timestamp, swept by one shared 50ms interval
  that only runs while a timed LED is lit; DOM is touched only when an
  LED or segment actually changes state. Confirmed resolved in a real
  browser. Worth remembering for anything else added to the meter's
  animation loop: no allocation per frame.

### Options panel
- New **Level meters** section: Classic colours (checkbox) and Peak
  indicator hold (buttons). Both remembered between sessions
  (`spool-meter-classic`, `spool-peak-hold` in localStorage).

### Documentation
- In-app Help, `User Guide.txt` (sections 14–16), `FEATURE_SUMMARY.md`,
  `WHAT_SPOOL_IS.md` and `HANDOFF_BRIEF.md` updated to match.

## v1.2.1 — Fonts Embedded: Actually No External Connectivity Now
Spotted directly, while reviewing the CSS: Space Grotesk and IBM Plex
Mono were being loaded via `@import url('https://fonts.googleapis.com/...')`
— a real, live external dependency sitting quietly since before this
project's own documentation started making the claim it contradicted.
`WHAT_SPOOL_IS.md` has said "doesn't require... an internet
connection... works fully offline" since it was first written; this
was a genuine, if narrow, exception to that, not a hypothetical one.

- **Not a hard failure without a connection** — every `font-family`
  already listed fallbacks (`sans-serif`, `monospace`), so offline use
  never actually broke, it just silently rendered in different,
  unintended fonts. Still a real gap against a specific, stated claim.
- **Fixed by embedding both font families directly** as `@font-face`
  rules with `data:` URIs, the same pattern already used for
  `keepAliveAudio`'s silent WAV (v1.0.9) — self-contained rather than
  fetched. All five weights actually used (Space Grotesk 400/500/700,
  IBM Plex Mono 400/500) as `.woff2`, the modern, efficient, broadly-
  supported format.
- **Obtained via the Fontsource project's npm packages**
  (`@fontsource/space-grotesk`, `@fontsource/ibm-plex-mono`) — the
  actual upstream Google Fonts files, redistributed for exactly this
  kind of self-hosting use, not fetched from Google's own CDN at any
  point, matching the fix's own point. Both fonts are SIL Open Font
  Licensed — free to embed and redistribute.
- Every decoded font data URI verified against its own file's correct
  byte count and WOFF2 magic bytes before shipping, the same
  before-embedding verification habit as the silent WAV in v1.0.9.
- Swept the entire file for any other `http://`/`https://` reference
  afterward — none remain, anywhere. `manifest.json` was already
  fully local (its icons are plain relative paths to files already in
  the folder).
- File size grew from ~147KB to ~240KB — the fonts add real weight,
  but this is still a single, ordinary, self-contained HTML file by
  any normal measure, nothing approaching a concerning size.

## v1.2 — Hardware Media Keys Confirmed Working; Investigation Closed
v1.0.12 confirmed working, cold start included. Jumping straight to
v1.2 (not v1.1) to mark this pass as a genuine resting point — a
settled milestone after a long, incremental chain of patch releases,
not another one of them.

### The hardware media key investigation, wrapped up
Nine patch versions (v1.0.4 through v1.0.12) to go from "doesn't work
at all" to fully working, because the same symptom had multiple real,
independent causes layered on top of each other — worth a clean
summary here rather than leaving the full story spread across nine
separate entries for anyone trying to understand it later:

1. **No routing to the page at all, most of the time (v1.0.4–v1.0.8).**
   Hardware Next/Previous worked from the start; Play/Pause didn't.
   Diagnostic logging (added in v1.0.7, now removed — see below)
   eventually proved the browser was never invoking the handler in the
   first place, not that something inside it was failing silently.
2. **Root cause, found via `brave://media-internals`, not inferred
   (v1.0.9):** Spool has no `<audio>`/`<video>` element anywhere,
   built entirely on raw Web Audio API out of necessity — the only way
   to get gapless playback and bit-perfect passthrough. Chromium's
   audio-focus system was classifying the resulting session as
   "Ambient," a low-priority category hardware keys don't reliably
   route to. Fixed with a hidden, genuinely silent, looping
   `<audio id="keepAliveAudio">` element — used for nothing audible,
   existing purely to give that classification system a real element
   to anchor to. This fixed hardware pause/resume mid-session
   immediately, confirmed directly (the session's focus type changed
   from "Ambient" to "GainTransientMayDuck" in the browser's own
   internals).
3. **A session's very first hardware Play press, before anything had
   ever played, still didn't work (v1.0.10–v1.0.11).** Two further
   timing gaps, both variations on the same theme: the keep-alive
   element's own start needed to happen at the earliest, strongest
   possible gesture — moved to the instant "Choose folder" is clicked
   (before the native OS picker even opens) rather than only once a
   folder had actually finished loading, and to the very first line of
   `startPlaybackAt()` rather than after that function's own decode
   step, for the case of restarting after a playlist genuinely ends.
4. **Still not working after that — a different kind of gap, not
   another timing one (v1.0.12).** `brave://media-internals` showed
   the session missing a "Controllable" flag specifically before any
   track had ever actually played, even with the keep-alive element
   confirmed genuinely playing by that point. Cause:
   `navigator.mediaSession.playbackState` stayed at its default
   `'none'` until the first real play — a real mismatch between audio
   genuinely happening and the page's own metadata claiming otherwise.
   Fixed by reporting `'paused'` as soon as a track is selected, not
   just once one has actually played.

### Cleanup now that this is confirmed closed
- All temporary diagnostic `console.log` calls (added across v1.0.7
  through v1.0.9, specifically flagged at the time as worth removing
  once confirmed) are gone — `setupMediaSession()`'s play/pause
  handlers and `togglePlayPause()`'s pause and resume branches are
  back to being as lean as every other action handler now that they've
  served their purpose.
- The larger explanatory comments those two functions had accumulated
  through nine rounds of investigation — each one layering more
  context on top of the last — are consolidated into one clean summary
  above `togglePlayPause()`, pointing here and to the
  `<audio id="keepAliveAudio">` element's own comment for the full
  detail, rather than left as a palimpsest of nine separate
  investigation notes.
- `HANDOFF_BRIEF.md`'s "Testing status" section, `FEATURE_SUMMARY.md`,
  and this file's own version references updated to reflect a resolved
  investigation rather than an open one.

## v1.0.12 — Cold-Start Still Failing: a Different Field, Not a Timing Gap
v1.0.11's fix was tested precisely: `keepAliveAudio.paused` confirmed
`false` (genuinely playing) at the moment of the failed hardware
press, ruling out every timing theory this chain has chased so far.
But `brave://media-internals`, checked at that same moment, showed
something new and specific: the session had the correct focus type
and was genuinely playing (`GainTransientMayDuck`, `Active Playing`,
`HasAudio`) — but was missing **`Controllable`**, present in every
previous capture taken *after* a track had actually played at least
once.

- **New theory, worth explaining why it's different from the last
  several:** this isn't about *when* something starts, which is what
  every fix through v1.0.11 addressed — it's about a specific field
  the session reports. `navigator.mediaSession.playbackState` stays
  at its default, `'none'`, from page load until the first real
  `togglePlayPause()` call — including through `selectTrackForDisplay()`
  auto-selecting the first track after a folder loads, which updates
  the metadata (title/artist/album) but was never setting a
  playbackState at all. A session reporting `'none'` while genuinely
  producing audio (via the keep-alive element) is a real mismatch
  between what the page claims and what's actually happening —
  plausibly enough for Chromium to decline treating it as eligible
  for external control.
- **Fix:** `selectTrackForDisplay()` now sets `playbackState` to
  `'paused'` as soon as a track is selected, not just once one has
  actually played — an accurate description either way; a selected,
  not-yet-played track is reasonably "paused," not a stretch.
- Not confirmed working yet — same honest standing note as always:
  this is the best-reasoned next step given what the last check
  actually showed, not a verified fix. The same two-part diagnostic
  (`keepAliveAudio.paused` plus a fresh `media-internals` look,
  specifically for whether `Controllable` now appears) at the moment
  of a cold-start hardware press should confirm or rule this out
  precisely, the same way the last one did.

## v1.0.11 — The Cold-Start Fix, Made Actually Reliable
v1.0.10's fix (starting the keep-alive element in `loadFileList()`)
was a real step in the right direction, but reasoning through it
further turned up two remaining gaps in that same spirit, before
either was reported as broken:

- **The gap in v1.0.10's own fix:** `loadFileList()` only runs once
  the user has *finished* navigating the native OS folder picker —
  triggered by a genuine click on "Choose folder," yes, but not a
  direct, immediate continuation of it. Browsing that native dialog
  can take anywhere from under a second to much longer, and user-
  gesture recognition is time-bounded, not indefinite — the keep-alive
  element's own start attempt, at that point, may itself already have
  fallen outside a still-valid gesture window. **Fix:** it now also
  starts the instant "Choose folder" is clicked — before the native
  picker even opens — which is about as strong and immediate a
  gesture as exists. `loadFileList()` still starts it too, as a
  harmless redundant safety net, since `.play()` on an already-playing
  element is a no-op.
- **The same structural gap, inside `startPlaybackAt()` itself** — the
  one path that still runs its own start logic rather than going
  through `togglePlayPause()`'s already-fixed resume branch: after the
  playlist genuinely ends (and the keep-alive element is explicitly
  paused, correctly, since nothing's cued up) and hardware Play is
  pressed again to restart, that press reaches `startPlaybackAt()`
  directly. It had been starting the keep-alive element *after* the
  track's decode `await` — the exact same "already on the far side of
  a real async gap" issue that motivated moving `ctx.resume()` earlier
  back in v1.0.5. Moved to the very first line of the function instead.

## v1.0.10 — Confirmed Working, Plus the Cold-Start Case
v1.0.9 confirmed working, with direct evidence this time rather than
another round of logs: the `play` handler is now actually invoked
(never happened before this fix), `ctx.resume()` resolves, and
`brave://media-internals` shows the session's focus type genuinely
changed from `Ambient` to `GainTransientMayDuck` — `Active Playing`,
`Controllable`. The mechanism identified in v1.0.9 is confirmed, not
just plausible.

- **One real gap identified, correctly anticipated before it was even
  reported as broken**: the very first hardware Play press, before
  anything has ever played this session, still couldn't work — v1.0.9
  only started the keep-alive element inside `startPlaybackAt()`,
  which is exactly the function that first press needs to reach. A
  chicken-and-egg gap: nothing had given Chromium's audio-focus system
  a real `HTMLMediaElement` to classify the session by yet, so there
  was nothing yet to make that very first press controllable.
- **Fix:** the keep-alive element now starts in `loadFileList()` —
  right when a folder is chosen, well before any track actually plays.
  That function only ever runs as the direct result of a genuine user
  gesture (the folder picker's own change event), so it's a reliable
  place to start it early. By the time anyone reaches for a hardware
  key at all in the normal course of using Spool, the session is
  already correctly classified.
- Every other exit point already paused it in v1.0.9 (`clearPlaylist()`
  routes through `selectTrackForDisplay(-1)`, already covered) — this
  only needed an earlier *start*, not any new stop.

## v1.0.9 — Fix, Built on Direct Evidence: Silent Keep-Alive Audio Element
The v1.0.8 test was fully conclusive: hardware resume produced zero
JavaScript execution at all — not `play`, not even another `pause`
line. That ruled out anything *inside* the handlers, and pointed one
level up, to the browser's own routing decision. Checked directly
rather than inferred: `brave://media-internals`, while Spool was
playing, showed its Audio Focus type as **"Ambient."**

- **What that means, and why it fits every symptom exactly.**
  "Ambient" is a specific, low-priority category in Chromium's audio
  focus system — for sound that isn't meant to be the central thing
  the user is listening to. Sessions in it don't get treated as the
  primary, hardware-controllable "now playing" source. Hardware media
  keys are routed by Chromium's own internal `HardwareKeyMediaController`
  service, which checks whether the current session supports a given
  action *before* ever dispatching it to page JavaScript — confirmed
  directly in Chromium's own source. If Chromium's internal
  classification doesn't consider "resume" a supported action for an
  Ambient session, the `play` handler is never invoked at all — not a
  silent failure inside it, exactly matching every log from v1.0.7 and
  v1.0.8.
- **Why Spool specifically gets classified this way:** it has no
  `<audio>` or `<video>` element anywhere on the page — every note
  played goes through raw Web Audio API
  (`AudioContext`/`AudioBufferSourceNode`) instead, which is the only
  way to get gapless playback and bit-perfect passthrough at all (see
  `WHAT_SPOOL_IS.md` and the CHANGELOG's own v0.5 entry for why an
  `<audio>` element was abandoned in the first place). Browsers
  appear to lean on signals a real media element provides when
  deciding how seriously to take a page's audio for focus purposes;
  a page using only the explicit Media Session API without one
  doesn't give them that signal.
- **The fix:** a hidden `<audio id="keepAliveAudio">` element, looping
  a genuinely silent (not merely `muted`) ~3KB embedded WAV file —
  every sample byte is zero, confirmed programmatically before
  embedding. Not used for any audible purpose; it exists purely to
  give Chromium's audio-focus classification a real
  `HTMLMediaElement` to anchor to. Its own play/pause state is kept
  in lockstep with Spool's real playback everywhere that changes
  (`startPlaybackAt()`, both branches of `togglePlayPause()`, and
  both places `playbackState` is set to `'none'`), rather than run
  unconditionally — so the underlying element's native `.paused`
  state never disagrees with what `navigator.mediaSession.playbackState`
  independently claims.
- **Why `keepAliveAudio.play()` specifically, not just relying on the
  element existing:** `HTMLMediaElement.play()` called from within a
  registered Media Session action handler is the browser-documented,
  intended pattern — MDN's own reference implementation for a `play`
  handler uses exactly this. It's tried first, and its outcome used as
  a signal for whether a genuine gesture context is present, before
  also resuming the real Web Audio graph — deliberately not assuming
  one implies the other.
- Diagnostic logging from v1.0.7/v1.0.8 kept in place for now, updated
  to reflect the new flow — still genuinely useful until this is
  confirmed working, at which point it's worth quieting.
- Built on direct evidence from the actual browser this time, not
  another inference from source code or spec reading alone — this is
  the strongest-evidenced fix in this whole chain, but "strongest
  evidenced" and "confirmed working" are still two different things
  until the next real test says otherwise.

## v1.0.8 — Diagnostic Logging, Completed
Still not a fix. The v1.0.7 log came back and was genuinely
conclusive about one thing, once matched against which input method
triggered which line: hardware Pause correctly pauses (confirmed —
`ctx.state` really was `running` when the handler fired) — but there
is no `"play" invoked` line anywhere in the log, across every attempt
to resume via hardware. Every successful resume in that log traces
back to a mouse click or Space, never the hardware key.

- **The gap that made the log briefly read as contradictory**: v1.0.7
  only logged the *resume* branch of `togglePlayPause()`, not the
  *pause* branch — so a genuine, silent, correctly-working hardware
  pause produced only one log line (`"pause" invoked`), immediately
  followed in the console by whatever the *next*, separate user action
  happened to be. Added the missing log line to the pause branch too,
  for parity, so both branches are now equally visible and a future
  log can't read as one contradictory event when it's actually two
  separate ones.
- Still genuinely open: whether hardware Play is silently not invoking
  any handler at all when resuming from paused, or invoking something
  that isn't reaching either logged branch. The next single, precisely
  isolated test — press hardware pause once, then hardware resume
  once, immediately after, and report the console output from that
  second press specifically (including if it's nothing at all) —
  should settle this conclusively.

## v1.0.7 — Diagnostic Logging for the Hardware Resume Investigation
Not a fix — instrumentation, added after a console check on v1.0.6
ruled out the leading theory rather than confirming it.

- **What the console check actually showed.** No autoplay-policy
  warning of any kind when hardware Play was pressed — Chrome/Brave
  specifically log a named warning when they refuse to resume audio
  for that reason, and none appeared. Combined with literally no
  change in the console at all when pressing the key, this points away
  from "the resume was attempted and silently refused" (v1.0.6's
  theory) and toward "the browser may not be invoking the `play`
  handler at all" in this specific case — a different, more specific
  question than the one v1.0.6 was answering.
- **Two console errors were also present, and are almost certainly
  unrelated red herrings, not the cause:** a CORS failure loading
  `manifest.json`, and an "unsafe URL load" warning referencing
  `spool.html` loading itself. Both trace back to how PWA manifests
  and their `start_url` get probed for installability under a `file://`
  origin (treated as a "null"/unique origin per load) — a known,
  pre-existing, benign situation (the User Guide's Troubleshooting
  section already covers the related "no 'Install as app' option"
  case), not connected to Media Session or audio in any way. Worth
  ruling out explicitly rather than leaving as an open question
  alongside the real one.
- **Added:** console logging at the entry of the `play` and `pause`
  Media Session handlers specifically (state of `playBtn.disabled`,
  `currentIndex`, whether `current` is set, and `audioCtx.state` at
  the moment each fires), and around the `ctx.resume()` call itself
  (logs before attempting it, and distinguishes a rejection from
  resolving successfully but the context still not ending up
  `running` — two different failure modes that both looked identical
  from the outside before this). `previoustrack`/`nexttrack` aren't
  logged, since those are already confirmed working. Only logs when
  the OS actually invokes one of these handlers — silent during all
  normal mouse/keyboard use, so it doesn't clutter the console
  otherwise.
- This is temporary, diagnostic-only instrumentation, not part of the
  permanent implementation — worth quieting down once it's actually
  answered the open question, not something to leave in indefinitely.

## v1.0.6 — Partial Fix + Honest Diagnosis: Hardware Resume Still Not Working
Reported directly: v1.0.5 didn't resolve it. Same symptom, more
precisely described this time — hardware Pause works (stopping
already-running playback), hardware Play does not resume playback
that's already paused, while Space (calling the exact same function)
does. Worth being direct about what this version is: a real
improvement and a specific, honest diagnosis, not a confirmed fix —
explained below rather than presented as more certain than it is.

- **Why v1.0.5 couldn't have fixed this specific case.** That fix
  touched `startPlaybackAt()` — the *fresh-start* path, used when
  nothing has played yet this session. Resuming a track that's already
  paused goes through a completely different branch, in
  `togglePlayPause()`, which already called `ctx.resume()` explicitly
  before v1.0.5 and still does — so v1.0.5 genuinely couldn't have
  touched this particular failure at all. Two related but distinct
  gaps, not one bug fixed twice.
- **What changed this time:** that resume branch called `ctx.resume()`
  without awaiting it or checking whether it actually succeeded —
  `showPlayState()` (and starting the progress loop and level meters)
  ran unconditionally right after, regardless of the outcome. If the
  browser silently refused the resume, the UI would have claimed
  "playing" while the context stayed genuinely suspended and silent —
  actively misleading, not just unhelpful. Now waits for the real
  result and only shows "playing" if the context is actually
  `running` afterward.
- **The specific, still-open question this points at, found by
  checking MDN's own reference implementation rather than continuing
  to guess:** the documented example for a Media Session `play`
  handler calls `HTMLMediaElement.play()` — an `<audio>` element,
  which browsers are specifically documented to allow resuming from a
  hardware-key-triggered handler. Spool has no `<audio>` element
  anywhere; it's built entirely on raw Web Audio API
  (`AudioContext`/`AudioBufferSourceNode`), out of necessity — gapless
  scheduling and bit-perfect passthrough aren't achievable through an
  `<audio>` tag, which is exactly why v0.5 of this project moved away
  from one in the first place. Whether browsers extend the same
  gesture-leniency to a *raw* `AudioContext.resume()` call specifically
  when it's invoked from inside a Media Session action handler, as
  opposed to a real DOM event, is not something this environment can
  confirm without an actual browser to test it in.
- **If it turns out they don't**, that's a real platform boundary, not
  a fixable bug in Spool's own code — and the concrete next step would
  be maintaining a silent, looping `<audio>` element purely to "hold"
  that gesture permission for the real Web Audio graph to ride on, a
  known workaround other Web Audio API-based apps use for exactly this
  gap. Not built yet, on purpose: it's a real architectural addition,
  not a small patch, and not worth making speculatively before
  confirming it's actually needed.
- **The single most useful next diagnostic, for whenever testing
  continues:** open the browser's DevTools console before pressing the
  hardware Play/resume key. Chrome and Edge specifically log a warning
  naming the autoplay policy when a `resume()`/playback call is
  refused for this reason — its presence or absence would settle the
  open question directly, in a way nothing else available right now
  can.

## v1.0.5 — Fix: Hardware "Play" Didn't Start Playback From Stopped
Reported directly, right after v1.0.4 shipped: hardware media key
Next/Previous worked correctly, hardware Pause worked correctly once
something was already playing (started via mouse or Space) — but
hardware Play never actually started playback from a stopped state.

- **Root cause: a real gap this codebase had always been quietly
  relying on the browser to paper over, not a Media Session-specific
  bug.** `startPlaybackAt()` — the one function every "start playing"
  path eventually goes through, including the button, Space, and now
  the Media Session `play` handler — creates the `AudioContext` (via
  `ensureAudioContext()`) but had never once explicitly confirmed it
  was actually `running` afterward. It relied entirely on the implicit
  browser behaviour of auto-starting a freshly-constructed context as
  `running` when it's created "within a user gesture" — which is
  fragile even in the best case, and `startPlaybackAt()` is already on
  the far side of a real `await` (decoding the track) by the point it
  reaches context creation, a genuine gap for that gesture recognition
  to have lapsed across. A hardware media key's "play" press reaches
  that exact code path through an extra layer of OS-level routing on
  top of that same gap — plausibly enough additional distance from the
  original keypress to be the specific thing that tipped it over,
  where a mouse click or Space (recognised immediately, no extra
  routing) usually didn't.
- **Why Pause was never affected.** Resuming playback of an
  *already-existing* context (the ordinary pause/resume toggle in
  `togglePlayPause()`) already called `ctx.resume()` explicitly — it
  was specifically the "start completely fresh" path, the one place
  still trusting the implicit assumption instead of checking, that
  had the gap.
- **The fix:** `startPlaybackAt()` now explicitly checks
  `ctx.state !== 'running'` and calls `ctx.resume()` itself if needed,
  right after the context is created — a safe no-op on every path
  that was already working (mouse, Space, resuming an existing
  session), since resuming an already-running context does nothing.
  This removes the assumption for the one path that needed it instead
  of trying to reason out whether it happened to hold.
- Built and verified (syntax, structural checks) the same way every
  fix in this project has been — see `HANDOFF_BRIEF.md`, "Testing
  status," for what that does and doesn't cover. This one specifically
  hasn't yet been confirmed against the actual report that found it.

## v1.0.4 — Hardware Media Key Support
Raised while chasing the keyboard shortcut bugs in v1.0.2/v1.0.3, then
called a must-have: dedicated media keys (a keyboard's Play/Pause/
Next/Prev, laptop media function keys, Bluetooth headset buttons, OS
lock-screen and media-overlay controls) did nothing in Spool, and
never could have — they're a fundamentally different mechanism from
the Space/Shift+arrow shortcuts those bug reports were actually about.

- **Why these are unrelated to the keyboard shortcut bugs, not a
  continuation of them.** Space and Shift+arrow are ordinary
  keystrokes, delivered to the page exactly like any website receives
  keyboard input — that's the whole reason they need Spool's window
  focused to work. Dedicated media keys never arrive as page keyboard
  events *at all*, in any browser, under any circumstances — the OS
  intercepts them below the browser entirely and routes them to
  whichever app currently holds "now playing" status. No keydown
  listener, however written, could ever have caught them. The only
  way to receive them is to explicitly register with the browser's
  **Media Session API**.
- **Two things checked before building on this, not assumed** — both
  genuinely open questions given how Spool runs:
  - **Browser support**: Chrome 73+, Edge 79+, Firefox 82+, Safari
    15+ — essentially universal among currently-relevant browsers,
    and notably *not* the Chromium-only situation the Activity Log
    (and the removed Resume Last Close) are stuck with. This works
    everywhere Spool already runs.
  - **Works from `file://`**: confirmed specifically, since Spool
    launches that way. `file://` pages count as a "secure context,"
    the same bucket as HTTPS, which is what this API (like several
    modern ones) requires. No local server or HTTPS needed.
- **What's wired up:**
  - `play` / `pause` / `previoustrack` / `nexttrack` action handlers,
    routed to the same `togglePlayPause()` / `playIndex()` functions
    the on-screen buttons and keyboard shortcuts already use — no
    parallel logic to keep in sync.
  - `seekto` (absolute — a lock-screen scrubber, where the OS offers
    one) and `seekbackward` / `seekforward` (relative, ~10 seconds,
    respecting the OS-supplied offset when given) — both reuse the
    existing `seekTo()` function.
  - `MediaMetadata` (title/artist/album/artwork) kept in sync with
    the now-playing display and resolved cover art, so the OS's own
    "now playing" surfaces — Windows' media overlay, macOS Control
    Center, lock screens — show the right title, artist, and artwork,
    not just a bare filename. Rebuilt from whatever's currently on
    screen rather than passed fresh values at each call site, since
    title/artist resolve immediately but cover art can resolve later
    (an async, possibly embedded-tag lookup) — either one changing
    just re-derives the same complete picture.
  - `playbackState` ('playing' / 'paused' / 'none') kept in sync
    inside `showPlayState()` / `showPauseState()` themselves — the
    same two functions already responsible for the on-screen icon, so
    every path that already updates the visible UI updates the OS's
    view of things too, automatically, with nothing to remember at
    individual call sites. `'none'` (distinct from `'paused'`) is set
    specifically when a track finishes with nothing queued after it,
    or when the playlist is cleared — a paused track that could still
    be resumed and a genuinely finished session are different states
    worth reporting accurately.
  - `setPositionState` (duration/position/rate), called at the
    specific moments position actually jumps — a track starting, a
    seek, a play/pause toggle — rather than continuously; the API is
    built around the OS interpolating position on its own between
    updates using `playbackRate`, not being fed a value every
    animation frame.
- **Degrades completely safely wherever any of this isn't supported.**
  Every entry point is guarded by a single `hasMediaSession` check
  plus its own `try/catch`, including each individual action handler
  registered separately rather than in one block — a browser
  implementing the base API but not every specific action (this has
  happened in the wild during partial rollouts) only loses that one
  action, not the rest. Actual playback is completely unaffected on
  any browser lacking this entirely; the OS simply doesn't get told
  anything, same as before this version.
- Help panel and User Guide (a new "Hardware media keys" subsection
  alongside the existing keyboard shortcuts one, both now explicit
  about needing vs. not needing window focus) updated to match.

## v1.0.3 — Fix: Focused Button Double-Firing Against the Keyboard Shortcut
A specific, detailed report made this one possible to actually
diagnose rather than guess at again: after clicking Play with the
mouse and leaving the cursor hovering over it, pressing any key showed
a visible focus ring around the button (Windows, Brave and Chrome) —
and on Linux Mint/Brave, no visible effect of any kind, ring included.

- **What was actually happening.** Clicking any button leaves it
  holding real keyboard focus afterward — ordinary browser behaviour,
  not a bug by itself. But a focused button has its *own* native
  response to Space: the browser fires its own click on that button
  when Space is released, entirely independent of any page JavaScript.
  With Play still focused from the mouse click, pressing Space was
  most likely firing twice — once from the global shortcut handler
  (v1.0.2's direct function call), and once more, moments later, from
  the still-focused button's own native activation — toggling play/pause
  twice in a row and cancelling itself out. That matches every part of
  the report: a visible focus ring (the mouse-hovered, still-focused
  button lighting up on any keypress, a separate, mostly-cosmetic
  browser behaviour on top of the real bug) and no net change in
  playback (two toggles instead of one).
- **The fix doesn't depend on knowing for certain whether
  `preventDefault()` on the keydown was already suppressing that
  second, native firing or not** — this environment has no way to test
  that directly against a real browser. Instead, every button is now
  blurred immediately after it's clicked (a single document-level
  click listener, `e.target.closest('button')`), removing the
  competing focus at the source rather than relying on an assumption
  about exactly how far `preventDefault()` reaches. The global
  keyboard shortcuts never depended on any particular element holding
  focus in the first place, so this doesn't make them any less
  reachable — it only removes the stray focus ring and whatever
  extra, unwanted native activation came with it.
- This is the third attempt at this specific bug (v1.0's initial fix,
  v1.0.2's synthetic-click removal, this one), each addressing a real,
  distinct issue the previous one didn't reach — worth being direct
  about, since three attempts at the same symptom is a fair thing to
  notice. This environment has never had the ability to render or
  interact with Spool in an actual browser at any point in its
  development (`HANDOFF_BRIEF.md`, "Testing status") — every fix here
  is the strongest conclusion reasoning from the DOM spec and the
  specifics of each report can reach, not something confirmed by
  reproducing it directly. If this still isn't fully resolved, the
  detailed, platform-specific report that made this diagnosis possible
  is exactly the kind of information this environment cannot generate
  on its own and depends entirely on getting back.

## v1.0.2 — Fix: Keyboard Shortcuts Still Not Working After the v1.0 Fix
Reported directly: after the v1.0 fix (narrowing the focus-check that
was blocking shortcuts whenever the seek bar had focus), keyboard
controls still didn't work. Re-examined from scratch rather than
re-guess at the same diagnosis — confirmed the v1.0 fix is correctly
in place and there's no other competing keydown listener or
`stopPropagation()` call anywhere in the file, so whatever's left
isn't a regression of that fix, it's something the first fix didn't
reach.

- **What changed:** the shortcut handler previously triggered
  play/pause and next/previous by calling `playBtn.click()` /
  `nextBtn.click()` / `prevBtn.click()` — a synthetic click dispatched
  from inside the real keydown handler. That synthetic click's
  `isTrusted` is `false`, and starting audio playback is subject to
  the browser's autoplay / user-activation policy. A genuine, trusted
  keydown should carry that activation into this handler's own
  synchronous call stack regardless of what it calls next — but
  routing the actual play/pause and track-change logic through a
  second, synthetic, untrusted event in between was one more link in
  that chain than necessary, and not one this environment can fully
  verify browser-by-browser without live testing. Rather than
  continue reasoning about whether that link was actually the problem,
  it's removed: `playBtn`'s click handler is now a named function
  (`togglePlayPause()`), and the keyboard handler calls it — and
  `playIndex()` for next/previous — directly, in the same call stack
  the real keydown event is already in. No synthetic event, no
  remaining uncertainty about trust propagating through one.
- **Disabled-state gating preserved explicitly.** Calling a button's
  real underlying function bypasses the free protection a disabled
  `<button>` normally gets (disabled elements never dispatch click,
  real or synthetic) — so the handler now checks `!playBtn.disabled` /
  `!nextBtn.disabled` / `!prevBtn.disabled` itself before calling
  through, matching exactly what `setControlsEnabled()` already keeps
  those flags in sync with. `startPlaybackAt()`'s own existing bounds
  guard (`index < 0 || index >= tracks.length`) is a second,
  independent layer under that either way.
- Honest framing for whoever tests this next: this is a genuine
  improvement, verified by code review to remove a real point of
  fragility (and confirmed no other conflicting listener exists
  anywhere in the file) — but this environment has never been able to
  render or interact with Spool in an actual browser at any point in
  its development (see `HANDOFF_BRIEF.md`, "Testing status"), so this
  couldn't be confirmed as *the* root cause the way it could if it had
  been reproduced and re-tested directly. If shortcuts still don't
  respond after this, the next report should include specifics this
  environment has no way to observe on its own: whether *anything*
  visibly changes on a keypress (icon state, playlist highlight) even
  without audio, whether a track is actually loaded/selected at the
  time, and which browser.

## v1.0.1 — Renamed index.html to spool.html
Requested directly. A pure rename — no functional changes, nothing in
the app's own code ever referenced its own filename, so this only
touched the files that reference it from outside:

- `manifest.json`'s `start_url` updated to match.
- All three launcher scripts (`Launch on Mac.command`, `Launch on
  Windows.bat`, `Launch on Linux.sh`) updated to open `spool.html`
  instead of `index.html`, including the Linux script's fallback
  message when no supported browser is found.
- `README.txt`, `User Guide.txt`, and `HANDOFF_BRIEF.md` — every
  mention of the filename updated to match. `CHANGELOG.md` itself is
  deliberately left alone: past entries described what was true at the
  time (the file *was* called `index.html` then), and rewriting
  history here to match the current filename would misrepresent it.
- Noticed in passing while in `manifest.json` for this, unrelated to
  the rename itself: `background_color`/`theme_color` were still
  `#15171a`, the neutral dark background from before whole-app colour
  theming landed in v0.89 — stale for over a dozen versions. Updated
  to `#26221d`, the current default (amber, dark)'s actual background.
  These two fields can only ever hold one static value regardless of
  which of the seven colour themes is actually selected in-app (the
  manifest is read before the page loads, so it can't know), so the
  default theme's colour is the only sensible choice.

## v1.0 — First Release
Two small fixes, held back from v0.96 specifically to land together as
part of closing v1.0 out, plus the version number itself. No other
functional changes in this entry — everything else v1.0 ships with is
exactly what v0.96 already had, tested and settled over several rounds
of tester feedback since the v0.95 Release Candidate.

- **Dark/Light icon was showing the wrong thing.** Reported directly:
  it displayed the icon for the mode you were *currently* in (moon
  visible while already in dark mode), when it should show the mode a
  click would take you *to*. Fixed to show the destination instead —
  moon visible in light mode (click to go dark), sun visible in dark
  mode (click to go light).
- **Keyboard shortcuts silently stopped working — reported as "don't
  seem to work."** Root cause: the handler bailed out entirely whenever
  *any* `<input>` element had focus, and the seek bar is itself an
  `<input type="range">` — the one input someone's naturally going to
  have focused just from normal use (clicking or dragging it). The
  moment that happened, Space and Shift+arrow silently did nothing,
  with no indication why, until focus moved elsewhere. Narrowed the
  check to only checkboxes (the one case with a genuine conflict —
  Space natively toggles a focused checkbox, so letting it also
  trigger play/pause would double-fire), and added `preventDefault()`
  to the arrow-key shortcuts too, so they can't collide with the seek
  bar's own native arrow-key handling if it happens to have focus.
- Both fixes were made and verified as soon as they were reported, then
  deliberately held rather than shipped immediately, at the explicit
  request to let more tester feedback accumulate before the next
  build — this is that build.
- `HANDOFF_BRIEF.md` added: a from-scratch project brief for anyone
  (including a future Claude Code session) picking this up without the
  full history of how it got here — architecture, file manifest,
  every deliberate line drawn and why, what's tested vs. genuinely
  unverified, and the open list of everything discussed but not built.
- `FEATURE_SUMMARY_FOR_TESTERS.md` renamed to `FEATURE_SUMMARY.md` and
  its framing updated from an active testing checklist to a settled
  v1.0 feature reference — the "please test this" checklist that used
  to close the document no longer fit a first release, and was
  replaced with a shorter "worth knowing before you rely on it daily"
  section covering the same practical gotchas without implying
  ongoing test cycles.

## v0.96 — Resume From Last Close Removed, Simplified Rate Display, Tighter Controls
Reported directly after v0.95 went out: Resume from last close wasn't
behaving reliably (loading through to showing a folder's contents,
then not actually starting playback), and being limited to Chrome/Edge
only made that unreliability worse for anyone on a different browser
— annoying rather than convenient. Rather than debug a feature this
fork had already flagged as the highest-risk piece of that release,
it's been pulled back out entirely.

### Removed: Resume from last close
Full removal, not a disable flag — every piece from v0.95 is gone:
the Options panel toggle and its browser-support note, the
`pickFolder` branching between the classic picker and
`showDirectoryPicker()`, `attemptResumeLastFolder()`,
`forgetResumeFolder()`, `readDirectoryHandleAsFiles()`, the IndexedDB
key it stored a handle under, and the `relPathOf()`/`filePathOverrides`
side-table that existed specifically to give handle-sourced files a
usable relative path. That last piece is worth calling out
specifically: it was built to avoid gambling on whether it's safe to
force `webkitRelativePath` onto a native File object — a real,
unresolved uncertainty at the time, not a solved question — and with
its only consumer gone, every call site it touched (`folderOf`, the
sub-folder depth filter, `indexCoverArt`) reverts cleanly to reading
`file.webkitRelativePath` directly, exactly as it did before v0.95.
The classic `<input type="file" webkitdirectory>` flow was never
touched by this removal in the first place — it's the only picker
Spool has again now, the same as every version before v0.95's Options
panel. `WHAT_SPOOL_IS.md`, the Help panel, the User Guide (section 3,
section 14, Troubleshooting), and README.txt are all updated to match
— including an honest note in `WHAT_SPOOL_IS.md` that this was tried
and pulled back out, not a feature that was never attempted.

### Simplified: sample rate / bit depth display
Requested directly: drop the output rate, the "bit-perfect" flag, and
the "lossy" label — just the playing file's own rate.

- `formatSourceInfo()` now returns a plain fact about the file: its own
  bit depth and sample rate (`"24-bit · 96 kHz"`), or the sample rate
  alone for lossy formats or anything with no bit depth to report
  (`"44.1 kHz"`). No comparison against the live output rate, no
  verdict on whether a track played back unmodified.
- **The underlying playback behaviour is completely unchanged** — Spool
  still decodes every track at its own native rate and locks output to
  whichever track plays first in a session, exactly as before. Only
  the on-screen readout of that was simplified; the engine capability
  itself, and the reasoning behind it, is untouched and still
  documented in full in the Help panel and User Guide section 11.
- **Relocated**, per the request to "put it in a tile that matches the
  file type display" — a new badge (`rateBadge`) sits directly next to
  the existing format badge in the header-left, sharing the same
  `.format` CSS styling so the two read as a matched pair. The old
  `npTech` line (and its CSS) is gone entirely from the now-playing
  block in the deck itself.
- Verified the simplified logic directly against five cases (hi-res
  FLAC, CD-quality FLAC/WAV, MP3, no source info at all, and a rate
  with no bit-depth/lossy flags set) before wiring it in.

### Tightened: the controls panel
With the tech-info line gone from the now-playing block, that block
and its neighbours (`level-meter`, `scrubber`, `transport`) had some
padding recovered — a modest pass, not a redesign. `.now-playing`'s
`min-height` was also recalculated down from 96px to 80px, since it
only needs to keep three lines (artist/title/album) from shifting the
layout now, not four.

## v0.95 (Release Candidate) — Options Panel, Resume From Last Close, Header Cleanup
The largest single pass in this fork: a consolidated Options panel,
one genuinely new feature (Resume from last close), and a header
layout pass to make room for both. Treated as an RC rather than
another sandpit build — this is meant to be the shape v1 ships in
barring anything testing turns up.

### Header layout
- **Format badge moved** from the header-right icon row to the
  header-left, next to the app title — freeing a slot on the right and
  giving the badge a more prominent, permanent home rather than sitting
  among action icons.
- **Icon size reduced from 34px to 30px** — halfway back from the 26px
  original, keeping icons a bit bigger than they started while giving
  some room back now that the row holds fewer of them.
- **Colour theme, Include sub-folders, and Activity log all removed
  from the toolbar entirely**, consolidated into a new Options panel
  instead (see below) — none of the three are things most people touch
  every session, so three permanent icons for them stopped being
  justified once there was a sensible single home to put them in.
  Toolbar is now: Choose folder, Random play, Clear playlist,
  Dark/Light, Options, Help — down from nine icons to six, which does
  far more for the header-wrap situation introduced by the icon-size
  increase a few versions back than the size reduction alone would
  have.

### New: Options panel
One panel (gear icon) now holds four settings:
- **Colour theme** — the same seven-swatch picker as before, now
  always visible inline inside the panel rather than behind its own
  header trigger and popover. Removing the popover also removed its
  outside-click/Escape-key dismissal machinery entirely — nothing left
  to dismiss once it's just regular content inside an already-open
  panel.
- **Include sub-folders** — converted from an icon-button with an
  `active`/`aria-pressed` state to a plain checkbox, matching the
  toggle style already established for the activity log's own
  on/off switch. Same underlying behaviour, same instant re-filter.
- **Activity log** — the entire existing log management UI (folder
  chooser, entries list, Export, Clear, the Brave-specific messaging)
  moved in wholesale as a subsection, rather than being rebuilt.
  Reconnecting still auto-closes the whole panel straight back to the
  player on success, exactly as the dedicated log-only panel did as of
  v0.91 — an early draft of this consolidation dropped that on the
  theory that force-closing all of Options over one subsection
  resolving would be odd if it was open for the colour picker instead,
  but that didn't hold up against the case that actually matters most:
  Options auto-opening at startup specifically because the log needs
  attention, where there's nothing else it was open for and nothing
  left to look at once that's fixed. Reverted before this build's
  numbering moved on, so v0.95 carries the corrected behaviour, not
  the brief regression. The reconnect-on-open behaviour itself was
  never in question: opening Options still attempts it automatically
  when needed, same single-click-before-the-browser's-own-prompt as
  always.
- **Resume from last close** — new. See below.

### New: Resume from last close
Off by default. Reopens whatever folder was loaded last time,
automatically, on the next launch — no re-picking, no re-confirming.

- **Built on the same foundation as the activity log**, deliberately:
  the same File System Access capability (Chrome/Edge only, for the
  same reasons already documented for the log), the same
  `idbGet`/`idbSet`/`idbDelete` helpers (already generic enough to
  reuse for a second stored handle, under a new key, in the very same
  database — no new storage layer needed), the same
  `queryPermission`/`requestPermission` model.
- **Deliberately simpler than the log's reconnect flow, on purpose.**
  Raised directly during design: a folder that's been moved, renamed,
  or had its permission lapse is a real, expected possibility, and a
  standing setting that silently points at a possibly-stale target
  needs to never be annoying about failing. So this fails completely
  silently on anything short of an already-granted permission at
  startup — no reconnect button, no error, no click demanded. Worst
  case, it behaves exactly as if the feature were off and nothing had
  ever been remembered — the same "no broken icon, no error" standard
  the cover-art fallback already holds itself to. There is deliberately
  no "reconnect" UI for this feature at all, unlike the log's.
- **The classic `<input type="file" webkitdirectory>` flow is
  completely untouched when this is off** — switching pickers is a
  real behavioural change for Chrome/Edge users, so it only happens
  for people who've explicitly opted in. "Choose folder" only switches
  to `showDirectoryPicker()` when Resume from last close is on; every
  other case uses exactly the same picker it always has.
- **New code to walk a `FileSystemDirectoryHandle` into the shape the
  rest of the app already expects.** The existing pipeline
  (`buildTracksFromRaw`, the sub-folder depth filter, `indexCoverArt`)
  is built entirely around `File.webkitRelativePath`, a property the
  classic picker fills in automatically and a plain
  `directoryHandle.getFile()` result doesn't have at all. Rather than
  gamble on whether it's safe to force that property onto a native
  File object — a real uncertainty, not a solved question, and not
  one worth risking after this session's Brave-detection lesson in
  what happens when a browser-behaviour assumption turns out wrong —
  relative paths for handle-sourced files are tracked in a separate
  `WeakMap` instead (`relPathOf()`), checked first ahead of
  `webkitRelativePath`. Every existing consumer of relative-path info
  was updated to go through this one helper, so it works identically
  regardless of which picker actually found the file.
- **Read-only permission requested** (`{mode:'read'}`), not read-write
  — Spool never writes to your music folder, only the log folder needs
  that.
- Turning the setting off forgets the remembered folder immediately,
  the same tidiness standard Clear Playlist and Forget Log Folder
  already hold themselves to.

### Documentation
In-app Help panel, User Guide (section 3's sub-folder instructions,
section 14 rewritten from "Activity Log" into the full Options panel
hub, section 15's opening instructions, Troubleshooting), and
README.txt (the folder-selection prompt note) all updated to describe
the new locations and the new feature — done as a full pass for this
RC rather than the incremental per-feature updates used through the
sandpit builds, specifically to catch anything that had drifted stale
across several versions of relocating things.

## v0.91 (sandpit trial) — Reconnect Now Closes the Panel on Success
Reported directly: after accepting the browser's permission prompt to
resume logging, the panel just sat there showing the now-fixed state,
and closing it manually was the usual next step every time.

- Both places a reconnect attempt can start from (the header icon,
  which has attempted it directly since v0.86; the in-panel "Reconnect
  log folder" button) now check the outcome afterward: on success
  (`logStatus` reaches `ready`), the panel closes itself immediately
  rather than re-rendering the ready state and waiting to be dismissed.
  A failed attempt still leaves the panel open, since the retry button
  or explanation needs somewhere to render.
- The amber "needs attention" dot on the header icon (added in v0.85)
  is explicitly cleared in this same path — skipping the normal
  re-render on the success branch meant the dot wouldn't otherwise
  get told the problem was resolved until some unrelated later event
  happened to refresh it.
- Deliberately scoped to reconnect specifically, not every action in
  the panel — choosing a folder for the first time, or switching to a
  different one, still leaves the panel open afterward, since seeing
  that new setup actually took (folder name, "no activity logged yet")
  is more likely wanted there than after a routine reconnect.

## v0.90 (sandpit trial) — "Neutral" Colour Theme
A seventh colour theme option, requested directly: amber — tinted like
every other colour since v0.89 — reads as noticeably further from
plain/white than the original neutral grey did, and there wasn't a way
back to something closer to colourless without picking an arbitrary
saturated hue that isn't actually neutral either.

- **Neutral uses a genuinely desaturated grey as its "hue"**, rather
  than a saturated colour — same blend percentages, same generation
  method, same contrast verification as the other six in v0.89 (text-
  on-panel and text-dim-on-panel both land in the same healthy range
  the others did). Blending a near-white/silver hue in at those ratios
  pulls the palette a little further toward true grey rather than away
  from it, which is exactly the point of adding it.
- A pure white hex wouldn't have worked as the *accent* colour
  specifically — used for the active track, buttons, and similar
  highlight touches, it'd have next to no contrast against a light-mode
  panel that's already off-white. Used a light cool grey for dark mode
  and a darker charcoal grey for light mode instead, the same
  dark/light-pair pattern every other colour already follows.
- Help panel and User Guide section 15 updated to describe seven
  options instead of six.

## v0.89 (sandpit trial) — Colour Theme Now Tints the Whole App
Requested directly: the colour picker was only ever changing the
accent/highlight colour, with the rest of the app staying neutral grey
regardless of which colour was picked. Now every colour tints the
whole app — background, panels, borders, both text colours — while
keeping Dark/Light mode fully independent, exactly as asked.

- **How the palette was generated.** Not by hand — 6 colours × 2 modes
  × 6 variables is 72 values, too many to eyeball reliably and nothing
  in this environment can render a preview to check them against.
  Instead: take the original neutral grey each variable already held,
  and blend in a fixed, small percentage of that colour's own accent
  hue (8% for background/panel, 11% for the raised panel surface, 20%
  for borders — thin lines can carry more colour without reading as
  text — 3% for the main text colour, 7% for the dimmer secondary
  text). Same ratios applied to all six colours, computed with the same
  sRGB channel blend `color-mix(in srgb, ...)` would do at runtime —
  done ahead of time as plain hex values instead of an actual
  `color-mix()` call, since that function needs 2023-era browsers
  (Chrome/Edge 111+, Firefox 113+, Safari 16.2+) and this is a purely
  cosmetic feature with no reason to draw that line.
- **Verified with the actual WCAG contrast formula**, not just a
  visual guess, against all 12 resulting theme/colour combinations:
  text-on-panel contrast never drops below 11.5:1 (was ~13.5-14.7:1
  untinted — both far past the 7:1 "AAA" bar), text-dim-on-panel never
  drops below 4.1:1 (was ~4.5-5.1:1, still comfortably past the 3:1 bar
  secondary text is held to). Borders got slightly more visible if
  anything, not less.
- **`--danger` (the level meter's clip-warning red) stays completely
  fixed across every colour**, on purpose — a warning colour that
  itself changes with the theme would defeat the point of it being
  instantly recognisable regardless of what else is going on.
- Amber (the default) is tinted the same way as the other five now,
  not treated as a neutral baseline exception — worth flagging as a
  judgement call rather than something explicitly asked for either
  way: the resting/default look is now a warmer, amber-tinted dark
  grey rather than the fully neutral grey it was before this change,
  the same kind of shift every other colour gets.
- Help panel and User Guide section 15 — both written last version
  describing the old accent-only behaviour — corrected to describe
  what this build actually does, not left stale.

## v0.88 (sandpit trial) — Level Meter Tuning: Slower Decay, dB-Calibrated Colour, Repositioned
Three pieces of tester feedback on v0.87's level meters, all landed
together since they touch the same handful of lines:

- **Decay slowed, and made frame-rate-independent while in there.** The
  original 0.85-per-frame decay was tuned against a 60Hz assumption —
  fine on a 60Hz screen, but it'd fall twice as fast on a 120Hz one,
  since the same multiplier gets applied twice as often for the same
  wall-clock time. Replaced with a half-life expressed in real
  milliseconds (220ms — full scale down to ~5% now takes roughly 950ms,
  about 3x slower than before), computed from the actual elapsed time
  between animation frames rather than assumed. Confirmed the ratio
  with a Node-side simulation before shipping, not just eyeballed.
- **Colour zones now calibrated to dBFS, not an arbitrary fraction of
  the bar.** Amplitude = 10^(dB/20), so -3dBFS sits at ~70.8% along the
  track and -1dBFS at ~89.1% — the gradient's colour stops now sit at
  those points (amber from -3dBFS, red from -1dBFS to full scale)
  instead of the previous 75%/88%/97% marks, which didn't correspond to
  any particular signal level. Noted directly in the CSS as a
  reasonable candidate for a future options-panel setting (different dB
  point, different warning colour) rather than building that now.
- **Repositioned** — moved from below the transport controls to just
  above the scrubber, directly under the track/artist/album/bit-rate
  details, evening out the vertical rhythm of that whole section. This
  also closed a real gap along the way: the level meter had no
  `grid-area` assigned in the side-by-side layout's grid at all, so it
  would have rendered somewhere unpredictable in that layout — it now
  has its own row (`levels`) between `now` and `scrub`.
- Help panel, User Guide section 16, and this changelog updated to
  describe the new position and the actual dB thresholds rather than
  the old approximate language.

## v0.87 (sandpit trial) — Colour Themes & Level Meters
- **Colour theme.** A picker (three-dot icon next to Dark/Light) for
  the app's accent colour — amber (default), green, blue, red, purple,
  teal. Only `--accent`/`--accent-dim` change; every other variable
  (panel/text/line/background) stays exactly what Dark or Light mode
  already sets, so accent and theme are fully independent choices. Each
  colour has its own dark/light pair rather than one hex reused, for
  the same reason amber already did — a hue that reads clearly on the
  dark panel is usually too pale against the light one. Persisted via
  `localStorage` (`spool-accent`), same pattern as the theme toggle;
  click-outside and Escape both dismiss the popover.
- **Level meters.** Two peak-reading bars (L/R) under the transport,
  fed from a stereo splitter and analyser pair tapped off masterGain in
  parallel — not in-line — so reading the signal can never affect what
  actually plays. Instant rise to a new peak, gradual fall otherwise,
  the way most hardware peak meters read; the amber/red zone near the
  top of each bar is fixed regardless of accent colour, same reasoning
  as a real meter's warning colours not changing with the gear's paint
  job.
- Fixed along the way, found while wiring the meters up: pausing (and
  scrubbing while already paused) left the progress loop running
  against a suspended, no-longer-processing audio context — harmless
  for the time/seek display, since `audioCtx.currentTime` itself
  freezes on suspend so those looked fine either way, but a suspended
  analyser doesn't return silence when read, it returns whatever was
  last in its buffer. Without this fix the meters would have hung at a
  frozen non-zero reading for the whole pause instead of resting.
  `stopProgressLoop()` now actually stops the loop in both cases (a
  genuine pause, and scrubbing while already paused) rather than
  leaving it ticking uselessly, and resets the meters to rest as part
  of the same call.
- Verified with a Node-side simulation of the attack/decay math before
  shipping (instant rise, ~15%/frame decay, and the clamp holding on
  an out-of-range sample) — the visual behaviour isn't something a
  syntax check alone would have caught.
- Help panel, User Guide (two new sections — 15 and 16 — added at the
  end rather than renumbering everything after Activity Log), and this
  changelog are all written together, same as everything in this fork.

## v0.86 (sandpit trial) — One Fewer Click Before the Browser's Own Prompt
A tester asked, reasonably, whether "Reconnect" could be automated
away since the browser shows its own security prompt regardless.
Worth answering precisely rather than just tweaking code:

- **What "Reconnect" actually is, and why it can't disappear.**
  Browsers require a real click ("transient user activation") before
  a page is even allowed to ask for permission again — attempting it
  without one doesn't fall through to the browser's own prompt, it
  throws a SecurityError outright (per spec, confirmed in v0.85's
  notes). So the click in Spool isn't a redundant gate stacked on top
  of the browser's own popup; it's the precondition for that popup
  ever appearing. There's a genuine floor of one click, and it can't
  go lower for the very first reconnect attempt each session — the
  auto-opened panel from v0.85 has no click behind it at all (it opens
  on page load), so a button inside it is the earliest point any
  attempt can legally happen.
- **What could still be cut, and was:** opening the log panel is
  *itself* a real click — so clicking the header icon now attempts the
  reconnect directly, right in that same click, when one's needed.
  Previously that click only opened the panel, and reconnecting was a
  second, separate click on a button inside it. Whatever the browser
  does next — silently succeed, or show its own native prompt — now
  happens off the *first* click instead of a second one. The in-panel
  "Reconnect log folder" button is unchanged and still there for
  whenever the panel's already open.
- A quick "Reconnecting…" line now shows while that's in flight,
  rather than leaving the panel's last-rendered content sitting there
  while waiting on the browser to respond.

## v0.85 (sandpit trial) — Surface Reconnect Automatically Instead of Waiting to Be Found
Requested directly: if logging is switched on but not actually
writing (most commonly right after Spool restarts and the browser
wants its folder grant reconfirmed), don't wait for the user to
remember to go open the log panel themselves.

- **The hard limit, checked against the spec rather than assumed:**
  `requestPermission()` requires "transient user activation" — a real
  click — the same restriction as `showDirectoryPicker()` covered in
  v0.81's notes. There's no way to silently regain write access with
  zero clicks; that's enforced by the browser, not something Spool
  can route around.
- **What's actually new:** the log panel now opens itself on startup
  whenever logging is on but not in the 'ready' state (needs
  permission, no folder chosen yet, or the picker got blocked) — the
  one unavoidable click is sitting right there instead of behind an
  icon the user has to remember exists. Playback and everything else
  work exactly as normal underneath it; it's not a blocking dialog.
- **A second, persistent reminder**, for whenever that panel gets
  dismissed without being dealt with: a small amber dot on the
  activity-log header icon itself, shown under the same condition,
  cleared the moment logging actually resumes.

## v0.84 (sandpit trial) — Fix: v0.82's Brave Fix Broke Brave Users Who'd Already Fixed It
Reported by the same tester who caught the original issue: after
enabling Brave's file-system-access flag (confirmed working against
v0.82), the *next* version still showed the Brave-blocked message,
with logging switched on but nothing being written. A regression
introduced by the v0.82 fix itself, not a new bug — worth being
straightforward about.

- **What went wrong.** v0.82 used `navigator.brave.isBrave()` to
  decide, at startup, whether to show the Brave-blocked message before
  ever attempting to open the folder picker. But that API answers
  "is this Brave," not "is Brave's file-system-access flag currently
  off" — those aren't the same question once someone's flipped the
  flag. The result: every Brave user got the blocked message
  unconditionally, including ones for whom the picker would have
  worked fine — the exact case here, where it *had* been working.
- **The fix:** `isBraveBrowser` is still recorded the same way, but is
  no longer used to skip the attempt — only to word the message
  correctly *after* an actual `showDirectoryPicker()` call actually
  fails. If the flag's on, the call just succeeds, exactly like
  Chrome/Edge, and Brave is never mentioned. If it's still off, the
  call fails and *then* the panel names Brave specifically and gives
  the flag. `brave-blocked` also gained a "Try again" button — since
  it's no longer a dead end (flip the flag, retry, done), treating it
  as one didn't make sense either.
- Nothing about the underlying storage changes here — anyone with a
  working setup from before v0.82 shipped should find it working again
  on this version, unchanged.

## v0.83 (sandpit trial) — Album Added to Track-Play Log Entries
Requested for compilations, where per-track artist alone doesn't say
which compilation a track came from: `track_play` log entries now
also carry album (artist was already there — `getDisplayArtist()` was
in the original v0.81 entry, just easy to miss in the log panel's
one-line descriptions). Both feed the same tag-or-filename resolution
the rest of the app already uses (`getDisplayAlbum()`), so a track
with no album tag simply omits it, same as it does everywhere else
album shows up.

`describeLogEntry()`'s one-line format is now `Played "Title" — Artist
(Album)`, with either or both of the artist/album parts dropped
cleanly when absent. Entries already written before this change have
no `album` field at all — the NDJSON format doesn't need a migration
for that, a missing field just renders as if it were never asked for,
same graceful-degradation the log's read side was already built for.

## v0.82 (sandpit trial) — Fix: Activity Log Silently Did Nothing in Brave
Reported by a tester: the activity log's "Choose log folder" button
did nothing in Brave. Confirmed and fixed, not just documented.

- **Root cause.** Brave ships the same `showDirectoryPicker` function
  Chrome/Edge have — it's Chromium underneath — but blocks it from
  actually working, off by default, as one of Brave's own privacy
  settings, independent of upstream Chromium. Spool's feature check
  (`'showDirectoryPicker' in window`) only confirms the function
  exists, not that calling it will succeed, so Brave passed that check
  and the panel offered "Choose log folder" as if it would work. The
  call then got refused, and the old catch block treated *any*
  rejection as "the user just closed the dialog" and did nothing —
  correct for a real cancellation, silently wrong for an outright
  block.
- **The fix has two parts.** First, detect Brave specifically and
  proactively, via `navigator.brave.isBrave()` — Brave's own
  documented API for exactly this ("please use the
  navigator.brave.isBrave() JavaScript API" — Brave's own wiki) —
  before ever showing the "Choose log folder" button, and show an
  accurate explanation plus the specific flag that fixes it
  (`brave://flags/#file-system-access-api`, corroborated across
  several independent sources) instead. Second, as defense in depth
  for any other browser/context that blocks the picker for a different
  reason: the catch block now only stays silent for `AbortError` — the
  spec's own name for a genuine user cancellation — and surfaces a new
  "blocked" state with a retry button for anything else, rather than
  swallowing every failure identically.
- New `logStatus` values: `brave-blocked` (proactive, Brave-specific,
  with the flag path spelled out) and `blocked` (reactive, generic,
  for a picker refusal Brave-detection didn't already catch).
- Help panel, User Guide (section 14 plus a new Troubleshooting entry),
  and this changelog are all updated to describe Brave as its own
  case, not folded into "Chrome and Edge."

## v0.81 (sandpit trial) — Activity Log
A new, opt-in activity log: folder opens, track plays, and playback
errors, written to a real file on disk and appended to across
sessions. Off by default.

- **The governing constraint.** Spool loads over `file://`, and the
  only folder access it's ever had is `<input type="file"
  webkitdirectory>` — read-only `File` objects, no way to write
  anything back, no way to reopen the same folder later without the
  user clicking through the OS picker again. Writing a real, persistent
  file needs the **File System Access API**
  (`showDirectoryPicker({mode:'readwrite'})`, a stored
  `FileSystemDirectoryHandle`, writable file handles) — checked current
  standing rather than relied on memory: Chrome and Edge have it,
  Firefox and Safari have both formally declined to implement it
  (cited security/fingerprinting concerns), so this is a permanent
  fork, not a "coming later" one — the same category of fact as ALAC
  only decoding in Safari. Where it's unsupported, the log panel says
  so plainly and the toggle stays inert, rather than silently doing
  nothing or pretending to work.
- **New infrastructure: IndexedDB.** `FileSystemDirectoryHandle`
  instances aren't strings, so they can't live in `localStorage` (which
  is how Dark/Light mode already persists) — this is the app's first
  use of IndexedDB, a small wrapper (get/set/delete against one object
  store) just for storing that one handle.
- **Permission has to be re-confirmed with a click, sometimes.**
  `handle.queryPermission()` needs no user gesture and can silently
  come back "granted" on its own; if it doesn't, regaining write access
  (`requestPermission()`) does require one, because browsers require
  transient user activation for that — there's no way around it, so a
  "Reconnect log folder" button is the honest surface for that moment
  rather than trying to force it silently and failing quietly.
- **File format: JSON Lines, not one JSON array.** One JSON object per
  line (`spool-activity-log.jsonl`). It appends without rewriting
  everything before it, and — more importantly — a write interrupted
  mid-session only risks the last line; a single JSON array would lose
  the entire file's ability to parse at all from one bad write. Tested
  against a deliberately corrupted trailing line: every prior entry
  still parses, only the broken one is dropped.
- **No true "append" in the API, so each write rewrites the whole
  file** — read current contents, add the line, write it back. For
  three event types that fire a handful of times per session (not a
  continuous stream), that's imperceptibly fast; it would only start
  to matter at a scale of logging this feature doesn't do.
- **What's logged, specifically:** a track counts as "played" the
  moment its audio actually starts — covers both a manual selection
  and gapless auto-advance to the next track (two separate code paths
  that both needed the hook; auto-advance doesn't go through the same
  function a manual play does). Scrubbing/seeking within an already-
  logged track doesn't log again. A decode failure logs which track
  failed. Nothing else — no pauses, no seeks, no volume, no window
  resizing; kept deliberately narrow for this pass.
- **Viewer** lives in a new panel (list icon in the header), same
  visual pattern as the existing Help panel — reverse-chronological
  entries, Export (downloads a `.jsonl` copy, works regardless of
  logging state), and Clear log (confirmation-gated, since it's
  destructive and, unlike clearing the playlist, not something a
  reload undoes).
- Help panel, User Guide (new section 14, plus a Troubleshooting
  entry for the reconnect prompt), and this entry are all written
  together, same as everything in this fork so far.

## v0.80 (sandpit trial) — Clear Playlist, Bigger Toolbar Icons, More Cover Filenames
Three small, independent changes:

- **Clear playlist.** A new header icon (trash can, next to Random
  play) resets the player back to its no-folder-loaded state — empties
  the track list, stops anything playing, and clears the played-count
  tracker — without touching any file on disk. Picking a folder (or
  toggling sub-folders) afterward starts completely fresh rather than
  layering on top of whatever was cleared. Disabled whenever there's
  nothing loaded to clear, same pattern as every other track-dependent
  button.
- **Toolbar icons ~30% bigger.** `.icon-btn` (Choose folder, Random
  play, Clear playlist, Dark/Light, sub-folders, Help) goes from 26px
  to 34px, icon glyphs from 14px to 18px. Six icons at the new size is
  a real jump in the header row's width, so `.deck-head` now wraps
  (`flex-wrap: wrap`) instead of only ever sitting on one line —
  previously latent, now a real enough risk at the narrowest supported
  window width to be worth guarding against rather than leaving to
  chance.
- **More cover-art filenames recognized.** FRONT.jpg/png and
  ALBUM.jpg/png now work exactly like COVER.jpg/png always has —
  same per-folder resolution, same upward folder search, same
  priority over embedded artwork. Filenames outside this exact set
  (e.g. "folder.jpg", "cover-art.jpg") still aren't matched — same
  narrow, exact-name scope as before, just three names instead of one.

## v0.79 (sandpit trial) — Embedded Track Metadata
Title, artist, and album now come from the file's own tags when it has
them — ID3v2 for MP3, the iTunes-style `ilst` atom for M4A/AAC/ALAC,
Vorbis comments for FLAC — instead of only ever being guessed from the
file name. WAV, AIFF, and OGG are out of scope for this pass; see
below for why.

- **Where the parsing lives.** All three formats are hand-parsed
  directly off the file's own bytes, no library: MP3 reuses the
  sync-safe integer decoding the gapless code already had for the ID3
  header size, and M4A reuses the same `moov > udta > meta > ilst` box
  walk already written for the gapless iTunSMPB tag (`findITunSMPB`) —
  this just reads `ilst`'s own children (`©nam`/`©ART`/`©alb`/`trkn`/
  `covr`) instead of digging into its `----` freeform atom. FLAC's
  VORBIS_COMMENT and PICTURE metadata blocks are the simplest of the
  three: fixed-layout, length-prefixed fields, no character-encoding
  ambiguity. One easy-to-get-backwards detail: VORBIS_COMMENT's own
  lengths are little-endian (lifted byte-for-byte from the Ogg Vorbis
  spec) even though every other field in a FLAC metadata block,
  PICTURE's included, is big-endian.
- **Why WAV/AIFF/OGG are out.** WAV/AIFF tagging is rare and
  non-standardized enough to be a lot of code for little payoff. OGG's
  comments are simple once you reach them, but getting there means
  demuxing Ogg's own page framing first — a whole separate container
  parser unrelated to anything already here — and OGG's already the
  format with the worst native support in Spool's own compatibility
  table, so it's a reasonable line to draw for a first pass.
- **Tag wins, file name is still the fallback.** A field a tag doesn't
  have (or a file with no tag at all, or an out-of-scope format) falls
  straight through to the existing file-name parsing, unchanged. The
  track list shows a tag's title when present, or the plain file name
  when it isn't — not the file name split into artist/title, which is
  a now-playing-only distinction — so an untagged file's list entry
  looks exactly as it did before this change.
- **Bounded reads, not whole-file reads.** Every tag read uses
  `File.slice()` for a bounded prefix of the file rather than reading
  the whole thing: `TAG_TEXT_SCAN_BYTES` (128 KB) for text, comfortably
  covering the vast majority of tag data; `TAG_PICTURE_SCAN_BYTES`
  (4 MB) for embedded art, read separately since it's a much bigger
  budget than every file needs paid for. A tag (or a picture inside
  one) that doesn't fit inside whichever budget was used just isn't
  returned — degrades to a missing field, never a crash or a hang. Confirmed
  against synthetic files built to fall just short of that budget:
  frames read before the cutoff are still recovered correctly, the
  frame that doesn't fit is dropped cleanly.
- **Text is read for the whole folder up front; pictures are read
  lazily, per current track.** Right after a folder loads, Spool reads
  every track's text tags in the background (a sequential loop, not
  blocking playback or the UI) so the playlist fills in with real
  titles over the following second or two rather than waiting on the
  whole folder before anything is playable. Picture bytes are
  deliberately excluded from that pass and only fetched — via a second,
  separate read of just that one file — when a track is actually about
  to display and has no folder-level cover to fall back to first; doing
  this for every track up front would mean holding many megabytes of
  images in memory for tracks nobody's looking at. A generation counter
  invalidates an in-flight background scan if the folder changes (or
  sub-folders get toggled) while it's still running; a request-id
  guards the same way against a slower, now-stale embedded-picture
  lookup overwriting whatever the currently-selected track already
  resolved to.
- **Cover art priority, unchanged in spirit.** Folder-level
  COVER.JPG/PNG still wins outright — it's usually placed deliberately
  for a whole album. A track's own embedded picture is now the
  fallback used only once that folder-upward search comes up
  completely empty.
- **New in the now-playing display.** An album line, shown only when a
  tag actually supplies one (folder cover art alone never told you the
  album name).
- In-app Help panel, `User Guide.txt`, and this entry are all written
  together, same as every change in this fork so far.

## v0.78 (sandpit trial) — Header & Transport Tidy-Up
"Choose folder" and "Random Play" are icon buttons in the header now,
next to the theme/sub-folder/help toggles, instead of a separate row
of text buttons above the cover art — hover for a tooltip naming each
one. The old row and its now-unused `.source-row`/`.btn` styles are
gone.

The transport row is tighter and simpler:
- A button sits to the left of the previous-track button that jumps
  to the start of the current list (track 1), not just the current
  track — separate from prev/next, and disabled whenever there's
  nothing before the current position to jump back to (same guard as
  the previous-track button). Icon is a bar + double triangle, in
  keeping with prev/next's icon language, rather than a circular
  "replay" arrow, since a replay icon reads as "restart this track,"
  not "go to the first one."
- The filled amber circle behind Play/Pause is gone. All four
  transport buttons (restart, previous, play/pause, next) now share
  one plain treatment — no background, amber on hover — and the
  group's padding is cut roughly in half so it takes less vertical
  space.
- Icons are a bit larger across the board (24px for restart/prev/next,
  27px for play/pause) to keep them legible without the circle to
  anchor them, and the four stay centered together as a group exactly
  as the original three did.

## v0.77 (sandpit trial) — Side-by-Side Layout
On viewports 760px and wider, cover art and the transport controls now
sit in a left column with the track list running alongside them in a
right column, instead of underneath. Below 760px, nothing changes —
the original single-column stack is still what renders, and the two
are meant to coexist rather than one replacing the other.

- Built with CSS Grid: `grid-template-areas` places the existing
  elements (no new wrapper markup) into a left column that stacks
  cover art → now-playing → scrubber → transport → meta-strip, and a
  right column holding the track list, which spans the same rows as
  the left column's stack.
- The right column's height is meant to fall out of the left column's
  content automatically, with no JS measurement needed for this
  layout — but a plain grid item spanning those rows still counts
  toward sizing them, `min-height`/`overflow` notwithstanding: those
  only zero a spanning item's *minimum* contribution to the rows it
  spans, not its maximum, so an unclipped, many-track playlist was
  still stretching the rows apart to fit it (cover art, transport,
  etc. spreading out as more tracks loaded — reported and fixed within
  this same trial). `#playlistWrap` is instead an absolutely-positioned
  grid item: still placed via `grid-area: list` as its containing
  block, but excluded from row sizing entirely, so it fills exactly
  whatever height the left column's content ends up needing rather
  than having a say in it.
- Columns split the row evenly (`minmax(280px, 1fr)` on both sides)
  rather than capping the left column at a fixed max width, so cover
  art scales up with the window the same way it did in the
  single-column layout, instead of stalling out small once the window
  gets wide.
- The v0.74 JS-measured max-height (`updatePlaylistMaxHeight()`) is
  left fully in place and still drives the cap in the single-column
  layout, where there's no second column to size against; it's
  overridden with `!important` when the wide layout is active.
- Fixed after the fact: the `.empty-state` rule above unintentionally
  beat the browser's own handling of the `hidden` attribute (an author
  stylesheet rule wins over the user-agent default even at equal
  selector specificity), so the "Choose a folder…" prompt kept showing
  in the right column after a folder loaded, instead of giving way to
  the track list. Fixed with an explicit `.empty-state[hidden] {
  display: none; }`.
- `User Guide.txt` and the in-app Help panel have been updated to match
  this and the header/transport changes below (icon locations, the new
  back-to-start button, the two folder icons no longer being
  identical). `README.txt` didn't need changes — nothing it says
  depends on where a button sits.
- Trial only — not merged into the stable single-column line described
  elsewhere in this changelog, which this entry doesn't otherwise
  touch.

## v0.76 — Per-Folder Cover Art
Cover art is now resolved per track instead of once for the whole
session — loading a parent folder containing several separate albums
(with "Include sub-folders" on) now shows each album's own cover as its
tracks come up, switching automatically as playback crosses from one
album into another.

- Each track already carries its own folder path (from the browser's
  own `webkitRelativePath`, used since v0.6 for the sub-folder filter),
  which made this a natural extension rather than new plumbing: the
  whole selection is indexed once into a folder → cover map at load
  time, and each track resolves its own cover by checking its folder
  first, then walking upward toward the originally-selected folder
  until it finds one.
- A cover higher up the folder tree still works as a fallback for any
  album beneath it that doesn't have its own — not every single folder
  needs a cover for this to behave sensibly.
- Cover image swaps are skipped when consecutive tracks already share
  the same resolved cover (the common case — most albums have one cover
  for all their tracks), so there's no unnecessary reload or flicker
  track-to-track within a single album.
- Replaces the previous once-per-session behavior, which picked a
  single cover for the entire loaded selection regardless of how many
  distinct albums it actually contained.

## v0.75 — Removed Album-Art Coloring
The v0.72/v0.73 album-art accent-coloring feature (and its header
toggle) has been removed. It added a fair amount of code — canvas
sampling, color-bucket extraction, HSL conversion — for a visual effect
judged not to be worth that added complexity. The header now has one
fewer icon, and the accent color is back to a fixed amber in both
Dark and Light mode, same as it was before v0.72.

- Cover art detection and display (COVER.JPG/COVER.PNG) is unaffected —
  only the color-extraction and accent-retinting logic is gone.
- The v0.74 playlist-scrolling fix and the v0.72 top-aligned/small-border
  layout change are both untouched by this.

## v0.74 — Fix: Playlist Scrolling Regression
v0.72's layout change relied on CSS flexbox (`max-height` on a flex
column, distributed down to a `flex: 1` playlist child) to make the
playlist grow and then scroll once the deck filled the screen. That
approach turned out to be unreliable in practice — the playlist could
end up with no usable scroll at all once the deck reached the top of
the viewport, making tracks below the fold unreachable.

- **Replaced the flexbox-based sizing with a direct JavaScript
  measurement.** The playlist's maximum height is now computed from its
  actual rendered position (how much vertical space is left between
  where the list starts and the bottom of the window) rather than left
  to the browser's flex layout algorithm to negotiate — a much more
  predictable approach for this specific "cap one variable-height
  section, let everything above it keep its natural size" layout.
- This recalculates on window resize, whenever the track list changes
  (new folder loaded), and whenever the Help panel opens or closes
  (since that shifts everything below it, including the playlist).
- The deck itself is no longer height-constrained directly — it doesn't
  need to be, now that the playlist correctly caps itself to whatever
  room remains.

## v0.73 — Album-Art Coloring Toggle
- Added a palette icon in the header (next to the Dark/Light switch)
  that turns the v0.72 album-art accent coloring on or off — on by
  default, matching the existing behavior. Turning it off keeps the
  default amber accent for every album regardless of cover art; turning
  it back on while a cover is already loaded reapplies its color
  immediately, no need to reselect the folder. The choice is remembered
  on that device, the same way the Dark/Light preference is.

## v0.72 — Layout & Album-Art Theming
Two aesthetic changes, unrelated to each other but shipped together.

- **Constrained starting layout.** The player no longer sits vertically
  centered in the browser window, which produced large empty space
  above and below it whenever the window was taller than the player's
  content — most noticeably before a folder was even selected. It now
  sits near the top of the window with a small, equal margin on all
  sides. As a folder is loaded and the playlist and cover art fill in,
  the player grows to fill the available vertical space up to the edge
  of the screen, and only then does the track list start scrolling
  internally — the header, cover art, and transport controls stay fixed
  in place rather than scrolling away with it.
- **Album-art accent color.** When cover art loads, Spool samples a
  vivid, non-neutral color from the artwork and retints its own accent
  color (the play button, active track highlight, seek thumb, and
  small badges) to match. Only the accent changes — background, panel,
  and text colors are untouched — so contrast and readability hold
  regardless of what color the artwork turns out to be. Black-and-white
  or low-saturation covers fall back to the default amber rather than
  producing a muddy or unreadable result.
- Both changes are pure in-app layout/styling — no change to playback,
  decoding, or the gapless/passthrough engine from v0.71.

## v0.71 — True Passthrough (Bit-Perfect Playback)
Follows directly from v0.7's readout: knowing a file's native rate made it
possible to actually stop resampling it, not just report on it.

- **Decoding now happens at each file's own native sample rate**, using a
  throwaway `OfflineAudioContext` created specifically at that rate for
  every track — rather than decoding through the shared live playback
  context (which would silently resample anything that didn't already
  match its rate). The decoded buffer is now an exact, unmodified copy
  of the file's own PCM data whenever the native rate could be read.
- **The live audio output is now locked to whichever track plays first**
  in a session, instead of accepting whatever default rate the browser
  picked. If every track in an album shares that same native rate — as
  most single-session recordings, live albums, and classical releases
  do — the whole session plays back genuinely bit-perfect, with zero
  resampling at any stage from file to output.
- This can't be changed mid-session: a live audio context's rate is
  fixed once created, and rebuilding it to chase a different track's
  rate would break gapless scheduling continuity. A later track at a
  different native rate will still be resampled during playback to
  match the locked rate — this is a real architectural tradeoff, not an
  oversight, and is documented as such rather than hidden.
- The sample rate / bit depth readout (added in v0.7) now reports
  **"bit-perfect"** explicitly whenever a track's decode and playback
  both introduced zero resampling, so the distinction is visible per
  track rather than implied.
- Construction of the rate-matched contexts is wrapped in a fallback:
  if a browser rejects or clamps an unusual requested rate, Spool falls
  back to its previous (resampled) behavior for that track rather than
  failing to play it.

## v0.7 — Sample Rate & Bit Depth Readout
- Added a technical readout under the track title showing the **source
  file's actual bit depth and sample rate**, alongside the **output
  sample rate** actually being sent toward the system's audio device —
  e.g. "24-bit · 96 kHz source → 48 kHz output".
- Source format details are read directly from each file's own header
  (WAV's `fmt` chunk, FLAC's STREAMINFO block, AIFF's COMM chunk, the
  MP3 frame header, and the ALAC magic-cookie atom inside M4A files) —
  not from the decoded audio, since Web Audio's decoder always resamples
  internally and would otherwise hide the original numbers entirely.
- MP3 and plain AAC are lossy formats with no fixed source bit depth, so
  those show "lossy" rather than a fabricated bit-depth figure.
- Deliberately does **not** claim to show the bit depth reaching the
  DAC — that information isn't exposed to web pages by any browser API,
  so only the output sample rate is shown, and the Help panel says so
  explicitly rather than implying more precision than is actually known.

## v0.6 — Documentation Update
- Documented the browser's folder-selection "upload" confirmation dialog
  across the Help panel, README, and User Guide. It's a standard browser
  security prompt (not a Spool feature or bug) that appears whenever a
  page reads a whole folder at once, and Spool has no way to suppress
  it — this release just makes sure that's clearly explained wherever a
  user might run into it.

## v0.5 — Gapless Playback Engine
The playback core was rebuilt from the ground up. Previously Spool played
audio through a standard HTML5 `<audio>` element, which structurally
cannot transition between tracks without a small gap or click — there's
always some decode startup delay and timing jitter right at the boundary.

- **Switched the playback engine to the Web Audio API.** Tracks are now
  decoded to raw audio data and scheduled to start at a precise,
  sample-accurate timestamp on the audio hardware's own clock, so
  consecutive tracks play back-to-back with no gap introduced by Spool
  itself.
- **Added gapless metadata trimming** for lossy formats that pad their
  encoded audio with a few thousand silent "priming" samples:
  - MP3: reads the LAME/Xing encoder tag's delay-and-padding field.
  - AAC / ALAC (.m4a): reads the iTunSMPB tag written by iTunes/afconvert.
  - FLAC, WAV, and AIFF need no trimming — they're exact by nature.
- **Only the current track and the next one are ever held decoded in
  memory** at a time (not the whole playlist), to keep memory use
  reasonable for long albums.
- **Rebuilt every transport control** to work with the new engine:
  play/pause, seek/scrub, skip, and shuffle all had to be reworked, since
  none of them could keep leaning on the `<audio>` element's built-in
  behavior.
- **Added a "Decoding…" status** with a spinning play button, since the
  very first track (and the moment right after selecting a folder) now
  involves a brief decode step before playback can start — a direct
  tradeoff of doing the decoding needed for gapless scheduling.
- Help panel updated with a plain-language explanation of gapless
  behavior and a third "Gapless" column added to the format-support table.

## v0.4 — Installable & Distributable
Focused on getting Spool out of the browser tab and into something
people could actually download, launch, and (optionally) install like a
lightweight app.

- Renamed to **"Timster's Audio Works - Spool"**.
- Added a **web app manifest and icon set**, enabling "Install as app" /
  "Add to Home Screen" support in Chrome, Edge, and Safari.
- Made the player **responsive between 400px and 800px wide**, scaling
  fluidly with the browser window instead of sitting at a fixed size.
- Packaged Spool as a **standalone downloadable folder** (`index.html` +
  manifest + icons) with **"Launch on Mac / Windows / Linux" scripts**
  that open the player in a minimal, chrome-less window (no address bar,
  tabs, or bookmarks) via the browser's built-in "app mode" — no
  installation step required.
- Hardened the **Linux launcher** after real-world testing surfaced a gap:
  it originally only checked a handful of PATH binary names and missed
  browsers installed via Flatpak or Snap (e.g. Brave via Flatpak). It now
  checks many more binary name variants, Flatpak, and Snap, and falls
  back to the system default browser with clear on-screen diagnostics
  instead of silently doing nothing.
- Briefly added, then **removed**, a set of "Install as App" helper
  scripts that spun up a local web server so the browser's real install
  button would appear (install requires a secure context — `https://` or
  `http://localhost` — which a plain double-clicked file never qualifies
  as). This was rolled back in favor of the simpler "Launch on ___"
  scripts, which don't depend on a server and were judged sufficient.

## v0.3 — Polish & Usability
- Added a **Dark/Light mode toggle**, defaulting to the system's
  preference but rememberable per device.
- Moved the format-support and usage notes into a **collapsible Help
  panel** behind a "?" icon, instead of permanently taking up space.
- Added a **native format support table** to Help (which formats play in
  which browsers).
- Added a **Random Play (shuffle)** button that reorders the currently
  loaded playlist.
- Documented playlist size behavior in Help — there's no artificial file
  limit, just practical browser/device limits on very large folders.
- Added an **"Include sub-folders" option** (a small folder-icon toggle
  in the header) so nested sub-folder tracks can be included or excluded
  from the loaded playlist without reselecting the folder.
- Refined **cover art presentation** with a 10px background-colored
  margin and a thin outline frame, instead of bleeding to the edges.
- Fixed a bug where a broken cover-art placeholder icon could
  momentarily appear before any folder was selected.
- Default player width fixed at 400px (later made responsive in v0.4).

## v0.2 — Branding & Metadata
- **Format badge now reflects the actual file extension** of the loaded
  track (MP3, FLAC, M4A, etc.) instead of a hardcoded "ALAC" label.
- **Cover art support added**: a `COVER.JPG` or `COVER.PNG` sitting in
  the selected folder is detected and displayed automatically.
- Renamed and restyled the header to **"Timster Audio Works - Spool"**
  with a thin grey outline.
- Removed the separate "Choose files" picker in favor of **folder
  selection only** — this sidesteps a real browser limitation (a
  single-file picker has no access to that file's containing folder, so
  it could never reliably find nearby cover art) and is what makes
  automatic cover-art and sub-folder detection possible at all.

## v0.1 — Initial Release
- Core player built: folder/file selection, play / pause / skip
  controls, and a session play counter.
- Playback targeted ALAC (.m4a) files, with system volume used for
  output level (no in-app volume control).
- Minimal dark, amber-accented interface.
