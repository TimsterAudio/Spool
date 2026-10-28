# Spool — Bugs & Adjustments
Timster's Audio Works · started at v1.5 · current as of v1.6

**Status at v1.6 (2026-10-28):** wrap-up release. All section A checks
run; every item found in practice is fixed or accepted as a platform
limitation; no major concerns outstanding after further testing on
Linux Mint + Brave and Windows. Parked for the future: section D.

A working list of what needs checking in practice, what's suspected,
and what's been found. Much of v1.4 and v1.5 has only been verified in
a headless browser (see `HANDOFF_BRIEF.md`, "Testing status") — real
use on real hardware is what this list is for.

**Statuses:** `Open` (reported, not looked at) · `Confirmed`
(reproduced) · `Unconfirmed` (suspected from the build, not yet seen
in practice) · `Adjust?` (works, but might be better another way —
needs a decision) · `Fixed vX.Y` · `Works` (checked in practice, no
problem) · `Won't fix` (with the reason).

When something's fixed, keep the entry and mark it — the history is
useful, and the CHANGELOG entry can point back here.

---

## A. Checks to do in practice (v1.5, plus v1.4's VU meters)

Tick what works; anything that doesn't goes into section C with the
details. Suggested setup: the launcher at its default size on Linux
Mint + Brave, with a real music folder (ideally some FLAC with tags
and embedded art, some MP3, an album with no cover).

**Install and launch**
- [x] A1. **OK (2026-10-05, Mint + Brave).** Unzip, double-click `Launch on Linux.sh` — it runs without
  needing `chmod +x` first (fixed after v1.5; some unzip tools may
  still drop the permission).
- [x] A2. **OK (2026-10-05, Mint + Brave).** **Header on one line** at the default window size with a
  track playing — all eight icons beside the title and both badges.
  (Headless margin is only 7px: 687 of 694px. See B2.)

**Standard look**
- [x] A3. **OK (2026-10-05, Mint + Brave).** Looks and behaves as it did before v1.5, apart from the new
  cassette icon and slightly tighter icon spacing.
- [x] A4. **OK (2026-10-06, Mint + Brave), using the test folder from `tools/fixtures/tagged/`: FLAC tags and embedded art both show. The MP3 in that folder has tags but no embedded art, so no cover for it is correct.** FLAC files now show their tag titles/artist/album, and
  embedded art when the folder has no cover image (v1.4.1 fix).
- [x] A5. **OK (2026-10-05, Mint + Brave).** VU window (gauge icon) still opens, scales, closes, and
  hides/restores the LED meters as in v1.4.

**Retro look — layout**
- [x] A6. **OK (2026-10-05, Mint + Brave).** Cassette icon switches to Retro mid-track with no
  interruption to playback, and back again.
- [x] A7. **Checked (2026-10-06, Mint + Brave): the default window size needs rethinking to allow for taskbars/panels. That's C7.** At the launcher's default size, Retro **fits the window
  with no page scrollbar** — with LED meters and with VU dials. (The
  launcher's title bar takes some height; the deck is designed to fit
  exactly.)
- [x] A8. **Checked (2026-10-05, Mint + Brave): problems. The cover doesn't scale with the window (C6), and the playlist doesn't follow the playing track (B1).** Cover art is square and sharp; a long playlist scrolls on its
  own while the rest stays put.
- [x] A9. **OK (2026-10-06, Mint + Brave).** Help and Options panels open and close sensibly in Retro (the
  page scrolls while they're open; nothing gets squashed).
- [x] A10. **OK (2026-10-06, Mint + Brave).** A narrow window (drag it below ~760px wide) stacks into one
  column and looks reasonable.

**Retro look — controls**
- [x] A11. **OK (2026-10-05, Mint + Brave).** PLAY starts and stays pressed in with its lamp lit; pressing
  it again while playing does nothing.
- [x] A12. **OK (2026-10-05, Mint + Brave).** PAUSE pauses and stays pressed in; pressing it again
  resumes; PLAY also resumes from pause.
- [x] A13. **Checked (2026-10-05, Mint + Brave): keys work and labels are readable, but they don't move when clicked. That's C3.** START / PREV / NEXT work; keys feel clickable (press
  movement, hover), labels are readable (see B6).
- [x] A14. **OK (2026-10-05, Mint + Brave).** Space bar and the **hardware media keys** still play/pause
  in Retro, and the PLAY/PAUSE keys follow along.

**Retro look — counter and meters**
- [x] A15. **Checked (2026-10-05, Mint + Brave): mostly OK, but the tens-of-seconds drum jumps without rolling at each minute boundary. That's C5.** The tape counter matches the time; digits **roll smoothly**
  as seconds tick over (not jerky, no backwards spins); a seek or new
  track jumps straight to the new time.
- [x] A16. **OK (2026-10-05, Mint + Brave).** ELAPSED / REMAIN switch works and is remembered.
- [x] A17. **OK (2026-10-05, Mint + Brave).** Gauge icon swaps LED meters ↔ VU dials in the deck; needles
  move smoothly; PEAK lights come on at loud peaks and clear on click.
- [x] A18. **OK (2026-10-05, Mint + Brave).** Options → "Retro look: open VU meters in a separate window"
  makes the gauge icon use the window instead (and switching it while
  the meters are showing moves them across).

**Retro look — colours and memory**
- [x] A19. **OK (2026-10-05, Mint + Brave).** Dark and Light mode both look right on a real display (light
  mode has a dark display window by design — see B11).
- [x] A20. Classic colours: brushed-aluminium deck, black keys, amber
  lamps — looks good rather than flat or noisy on a real screen.
  **Checked — not liked; see C1.** Later the same day: "seems OK" on a second look. C1 (Classic changes only the meter colours) still stands as the requested change.
- [x] A21. **OK (2026-10-06, Mint + Brave).** Close and relaunch: look, deck meter type (LED/VU) and
  counter mode are all remembered.

---

## B. Known and suspected issues, possible adjustments

Found during the v1.5 build. None of these is confirmed as a problem
in real use yet, apart from B1, which is reproducible.

| ID | Area | Issue / question | Status |
|---|---|---|---|
| B1 | Playlist (both looks) | **The playlist doesn't follow the playing track.** When playback moves past the visible rows (auto-advance, or NEXT), the highlighted track scrolls out of view and stays there. Reproduced headless in Retro at 800×770 and 1366×657; Standard has no code for it either, but its taller list hides it longer. Likely fix: scroll the active row into view (nearest edge) on each track change, but not while the user has recently scrolled the list themselves. **Seen in practice (A8, 2026-10-05):** once the bottom visible track has played, the list doesn't scroll on. | **Fixed v1.5.1** |
| B2 | Header | Only 7px to spare at 800px wide with a track playing (eight icons at 4px spacing). Different font rendering on another OS or browser could still wrap it to two lines. If A2 fails: shrink icon spacing further, trim the badge padding, or let the cassette icon live in Options. **A2 checked OK on Mint + Brave**; still worth a look on other OS/browser combinations. | Works (Mint + Brave) |
| B3 | Retro + older browsers | The Help/Options-open layout uses CSS `:has()` (Chrome/Edge 105+, Firefox 121+, Safari 15.4+). In older browsers, opening a panel in Retro would squeeze the cover/playlist section down to nothing. Low risk on current browsers. | Unconfirmed |
| B4 | Retro display | **Elapsed time appears twice** — on the tape counter and left of the position bar. Possible adjustments: hide the left readout in Retro, or make it show something else (e.g. track number). | Adjust? |
| B5 | Retro, no cover | With no cover art at all, the playlist takes the full width and the cover corner disappears — may look unbalanced. Possible adjustment: a placeholder (e.g. a cassette graphic) in the cover spot. | Adjust? |
| B6 | Retro keys | Key labels are 8.5px — may be hard to read on a real display, especially Classic's black keys. **Readable in practice (A13).** | Works (Mint + Brave) |
| B7 | Retro + Classic, Firefox | The brushed-aluminium deck darkens the position bar's track only in Chromium browsers; Firefox shows its own default track colour there. | Gone with C1 (v1.5.1) |
| B8 | Tape counter | Caps at 99:59 — a track over 100 minutes (long mixes, audiobooks) sits at 99:59 for the rest of it. Possible adjustment: switch to h:mm:ss with a fifth drum when needed. | Adjust? |
| B9 | Retro PLAY key | Pressing PLAY while playing does nothing (deliberate, deck-style) — could feel unresponsive. Possible adjustment: a brief press-and-return animation. | **Fixed v1.5.1** (via C3) |
| B10 | Inline VU, 800px | The inline dials are ~238px wide at the default size, so the scale numbers are small (~10px). Check legibility at A17. **Legible in practice (A17).** | Works (Mint + Brave) |
| B11 | Retro, Light mode | The display window is deliberately dark in Light mode (a pale one washed out in the mockups). Confirm it reads as intended rather than out of place. **Looks right in practice (A19).** | Reversed in v1.5.3 — see C9 |

---

## C. Found in practice

Add new findings here. The more specific the better — what you did,
what you saw, what you expected, and the setup. ("Still broken" alone
is hard to act on; "the PAUSE key lamp stays lit after NEXT" isn't.)

| ID | Date | Setup (OS · browser · look · theme · window size) | What happened | Expected | Status |
|---|---|---|---|---|---|
| C1 | 2026-10-05 | Linux Mint · Brave · Retro · Classic colours on | Classic colours turns the whole Retro deck brushed silver with black keys — looks tacky. | Classic should only change the **meter colours** (LED meters green below −3 dB, VU dials' vintage cream face), as it does in Standard. The rest of the player, Retro deck included, keeps following the selected colour theme and Dark/Light. Means removing the Classic deck/keys/display overrides from the Retro stylesheet block (and with them B7); the docs describing the aluminium deck (Help, User Guide s.18, feature summary, changelog) need updating to match. | **Fixed v1.5.1** |
| C2 | 2026-10-05 | Linux Mint · Brave · real, very hot masters | Even at the highest 0 VU reference (−8 dBFS) the needles run in the red on very loud masters. | Add a **−6 dBFS** reference option alongside −20 … −8 (Options → 0 VU reference), with the Help/Options note and User Guide s.14/17 updated. At −6, a full-scale sine reads +6 VU, beyond the +3 end stop, so peaks will still pin the needle; that's how a real VU meter behaves on a signal that hot. | **Fixed v1.5.1** |
| C3 | 2026-10-05 | Linux Mint · Brave · Retro | START, PREV and NEXT don't move when clicked. Only PLAY and PAUSE ever look pressed, because they latch. | START / PREV / NEXT should **press in while clicked and spring back on release**, like momentary keys on a deck. Today there's no `:active` styling anywhere in the app. Seen again in A13. Fix: give the Retro keys a pressed state on `:active` (same press-in as the latched keys, without the lamp), so PLAY and PAUSE also visibly go down at the moment of the click. Confirmed: Retro keys. (Standard's transport has its own entry, C4.) | **Fixed v1.5.1** |
| C4 | 2026-10-05 | Linux Mint · Brave · Standard | Standard's transport icons (back to start, previous, play/pause, next) give no feedback when clicked. They only change colour on hover. | **Subtle press feedback** while clicked: e.g. the icon shrinks slightly (~92%) and takes the accent colour, springing back on release, with a very short transition. Deliberately understated, to keep Standard's plain look. This is an intended change to Standard, but it only shows during a click, so the Standard regression check (static screenshots) isn't affected. Disabled buttons should show no feedback. | **Fixed v1.5.1** |
| C5 | 2026-10-05 | Linux Mint · Brave · Retro | Tape counter: going from x:59 to the next minute, the tens-of-seconds drum **jumps from 5 to 0 without rolling**. The same happens counting down in REMAIN mode, where it jumps from 0 to 5. Every other digit rolls. | All four drums roll at every change, including the tens-of-seconds drum's 5→0 (and 0→5 counting down). Cause: this was a known design shortcut, not an oversight. That drum uses the same 0–9 strip as the others, so 5→0 isn't a single step and it snaps. Fix: give the tens-of-seconds drum its own strip, 0–5 plus a trailing 0, so 5→0 rolls forward one cell and 0→5 rolls back, the same trick the other drums use for 9→0. | **Fixed v1.5.1** |
| C6 | 2026-10-05 | Linux Mint · Brave · Retro | Cover art doesn't scale up or down as the window is resized, until the window gets narrow enough for the single-column layout. (Standard scales properly, as it always has.) | The cover scales smoothly with the window and stays square. Measured headless: Retro sizes the cover only by the height left above the deck. Widening the window doesn't change it (423px at both 1000 and 1200 wide); only a taller window does. Narrowing hits a width cap (58%) while the height stays fixed, so the cover stops being square. At the default 800×800 it's **406 wide × 423 tall, slightly cropped**. Standard's cover measures identically before and after v1.5. Fix: size it as the smaller of the available height and a share of the width, so it shrinks evenly and stays square (CSS container query units on the top section). Note: a cover that also *grows* with width alone would need the top section to get taller, which the window height doesn't allow. With the window's height fixed, the largest cover is height-limited. | **Fixed v1.5.1** |
| C7 | 2026-10-06 | Linux Mint · Brave · 1080p laptop (launcher default window). Windows desktop at 1440p is fine. | On the 1080p laptop, the default 800×800 window reaches the top of the screen and goes under the panel, so it always needs resizing. | The default window fits on screen with the panel/taskbar showing, on a 1080p laptop as well as larger screens. **Display scaling is 100%**, so scaling isn't the cause: an 800-high window plus a ~30px title bar should fit a 1080p screen under a ~40px panel with ~200px to spare. Likely suspects instead: Brave restoring a remembered (larger) app-window size rather than using `--window-size`, or the window being placed low enough that its bottom goes under the panel. Needs the real numbers: in the Spool window, Ctrl+Shift+I → Console → `[outerWidth, outerHeight, screenY, screen.availHeight]`. **Measured (2026-10-06): `[945, 1008, 32, 1040]`.** The window opened at 945×1008, not the launcher's 800×800, and fills the usable height exactly (top 32 + 1008 = 1040 = bottom of the usable area). So **Brave isn't using `--window-size`**: Chromium-based browsers restore an app window's remembered size and position, which overrides the flag. Changing the launchers' size wouldn't help, which rules out (a) and probably (b). A fixed size in the launchers can't suit every screen and scaling. Options: (a) a smaller default height, ~720–760 (Retro is built to fill whatever height it gets, min 600px; Standard scrolls as it always has); (b) launchers read the usable screen height and size the window to fit; (c) Spool itself shrinks the window on first open if it's taller than the screen's usable area, if the browser allows it for app windows (to verify). **Tested (2026-10-06): `resizeTo(800, 800); moveTo(screenX, 40)` from the console resized and moved the window as expected**, so Brave allows it for app windows. **Fix, option (c):** when Spool opens, if the window is taller than the usable screen height or hangs off the bottom/top of it (using `screen.availTop`/`availHeight`), shrink it to fit and move it fully on-screen, with a small margin. Only at startup, never fighting a resize the user makes afterwards. Harmless in an ordinary tab, where the browser ignores these calls. Leave the launchers' `--window-size` as the first-run default. | **Fixed v1.5.1** |
| C8 | 2026-10-06 | Linux Mint · Brave · Retro, LED meters | The tape counter's mechanical drums don't match the LED meters. | A segmented LED or vacuum fluorescent counter alongside the LED meters (drums stay with the VU dials), about 25% smaller than first mocked so it sits level with the ELAPSED/REMAIN switch; colour choice in Options. | **Done v1.5.2** |
| C9 | 2026-10-06 | Linux Mint · Brave · Retro · Light mode | The tape counter's window (and the display tile around it) stays dark in Light mode. | Display window and counter follow the selected theme in Light mode. (Reverses the v1.5 choice behind B11.) | **Fixed v1.5.3** |
| C10 | 2026-10-07 | Linux Mint · Brave · VU window (Picture-in-Picture) | The VU pop-out's title bar shows "File /home/…/spool.html" instead of a name. | Remove the title, or show "VU Meters". **Not possible from the page:** browsers always show the opener's address in a Picture-in-Picture window's frame (and pop-ups get an address bar), a security rule so a page can't disguise an always-on-top window. Spool already sets the document title ("Spool — VU meters"); the browser doesn't display it there. | Won't fix (browser limitation) |
| C11 | 2026-10-07 | Linux Mint · Brave · VU window + main window | The VU pop-out's title bar is dark (drawn by Brave); the main window's is light (drawn by Mint's window manager), so they don't match. | Matching title bars. Can't be changed from the page; two user-side routes: (1) Brave → Settings → Appearance → turn off "Use system title bar and borders", so Brave draws both frames itself; (2) a dark Mint window-border theme. If (1) works, the v1.4 theme-coloured title bar (`theme-color` following the colour theme; dropped then only because Mint drew the bar) is worth reviving. **Tested (2026-10-07):** route (1) made no visible difference on Mint + Brave. Accepted as a platform limitation, no change. (The theme-coloured title bar stays dropped.) | Won't fix (platform limitation, accepted) |
| C12 | | | | | |

---

## D. Planned features (to do)

New features agreed in principle but not built. Each entry records
what was decided, plus what's still open. Spool was wrapped up at
v1.6 with these parked — they're the starting point if work resumes.

### D1. Parametric EQ — `Parked` (raised 2026-10-06)

**Decided so far:**
- **3–5 bands**: low shelf, peaking band(s), high shelf.
- **Frequency, gain and Q on every band, shelves included.** Shelf Q
  sets how sharp the corner is, including the small bump/dip near the
  corner frequency at higher values.
- **Auto preamp**: when bands are boosted, the overall level drops by
  the largest boost, so the EQ doesn't clip on its own. **Manual
  preamp override** is a nice-to-have.
- **Presets**: a handful of saveable user presets (name, save,
  recall, delete), remembered between sessions. Possibly a few
  built-in starting points too (Flat, etc.).
- **Bit-perfect**: accepted that EQ on means the audio is processed —
  fine, as long as it's stated plainly. With EQ **off**, the filters
  must be taken out of the signal path entirely (not left in at 0 dB),
  so bit-perfect playback is exactly as before. `WHAT_SPOOL_IS.md`,
  Help and the User Guide to say so.

**How it fits (from the first look):**
- One EQ on the master bus, between the master gain and the output, so
  **gapless is unaffected** (every track goes through the same EQ).
- Level meters (LED and VU) tap **after** the EQ, so they show what's
  actually heard — including any clipping a boost causes.
- Parameter changes glide (no clicks while adjusting during playback).

**Technical note — shelf Q:** the browser's built-in filter nodes
(`BiquadFilterNode`) **ignore Q on shelf filters**, so Q on the
shelves needs Spool's own filter code: either an `AudioWorklet`
running the standard ("RBJ cookbook") biquad equations, which keeps
smooth live adjustment, or `IIRFilterNode`s rebuilt on each change,
which is simpler but needs care to avoid clicks. The worklet route
looks right; it can be embedded in `spool.html` itself, so no extra
files and no build step. **To verify first:** that an AudioWorklet
loads from a page opened straight from disk (`file://`) in Chrome,
Edge, Brave and Firefox. If one of them refuses, fall back to
`IIRFilterNode` there.

**Still open:**
- Exact band count — fixed at 5, or 3 to 5 switchable?
- Where the controls live: a header icon (would be the ninth — header
  spacing needs another look at 800px), a section in Options, and/or
  a deck-style EQ face in the Retro look (knobs or sliders).
- A frequency-response curve while adjusting? (Strongly suggested —
  hard to use a parametric EQ blind.)
- A bypass button for quick A/B comparison.
- Ranges: gain ±12 dB? Q range? Frequency 20 Hz–20 kHz on every band,
  or limited per band?

**Rough size:** a release of its own — the audio side is small; the
controls, response curve, presets UI and docs are most of the work.
**Status (v1.6):** parked. Spool was wrapped up at v1.6 with no major
concerns outstanding; D1 is the natural first item if development
resumes.