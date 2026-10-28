# Spool — Handoff Brief
Timster's Audio Works · v1.6 · prepared for project handoff

This document is for whoever picks this project up next — including a
future Claude Code session with none of this project's conversation
history available to it. Everything else in this folder assumes some
context; this one doesn't. Read this first.

---

## What Spool is, in short

A local, browser-based audio player. One HTML file, no build step, no
server, no account. Point it at a folder, it plays the files —
gapless where it can, bit-perfect where the files and browser allow
it. Full positioning and the reasoning behind every deliberate
limitation lives in `WHAT_SPOOL_IS.md` — worth reading before changing
anything, since several things that look like gaps are lines drawn on
purpose.

## Where this project actually stands

**v1.6, feature-complete for its current scope — and a deliberate resting point.** Not "done
forever" — there's a real, deliberately deferred list below — but
everything currently in the app has been through multiple rounds of
real tester feedback since the v0.95 Release Candidate, with reported
issues fixed and verified rather than left open. Nothing is
mid-implementation or half-wired. The version number jumped from
v1.0.12 straight to v1.2 — a long chain of patch releases (mostly
chasing hardware media key support to ground, documented in full in
"Testing status" below) closed out at once, marking that specifically
as a resting point before a pause in active development. v1.2.1
followed immediately after: Space Grotesk and IBM Plex Mono were being
loaded from Google Fonts over the network, a real, live exception to
this project's own "no internet connection required" claim, spotted
during a routine review and fixed by embedding both fonts directly
(see the CHANGELOG's v1.2.1 entry) — worth knowing about specifically
because it's the kind of small, easy-to-miss inconsistency worth
re-checking for periodically, not just once.

v1.3 is the first feature pass after that pause: the level meters
rebuilt as segmented, dB-scaled LED ladders, with per-channel peak
LEDs (-3/-2/-1/0dBFS, configurable hold), a printed dB scale, a
four-step colour ramp and a "Classic colours" option. Notably, it's
also the first pass on this project built with a real browser in the
loop — each step was looked at between rounds — which is how a
periodic meter stall (garbage collection from per-frame allocations)
was caught and fixed before release. See the CHANGELOG's v1.3 entry.

v1.4 adds optional needle VU meters in a window of their own
(Picture-in-Picture in Chrome/Edge, a pop-up elsewhere), with an
Options setting — on by default — that hides the LED meters while it's
open, plus a selectable 0 VU reference. Two process changes came with
it: Spool is now in a **git repository**, and Spool can now be
**run inside the build environment** (headless Chromium) for
automated checks — see "Testing status." A theme-coloured window title
bar was tried during this pass and dropped (see the CHANGELOG).

v1.4.1 fixed FLAC tags and embedded art never being read (an extension
gate that left FLAC out — the parser itself was fine; found only by
running real files through the real app).

v1.5 adds an optional **Retro look** — a cassette-deck layout with a
tape counter, latching piano-key transport and VU dials inline in the
deck — switched from a new cassette icon in the header. **Standard
remains the default and is deliberately unchanged** (the one visible
difference is the extra header icon, with icon spacing tightened from
6px to 4px so the header still fits on one line at 800px). That's a
standing decision from the project owner, not an accident: Standard
is where Spool started and should stay consistent; Retro is opt-in.
The VU window stays available in both looks.

v1.5.1 is the first pass driven by `BUGS_AND_ADJUSTMENTS.md`: after
real-world testing of v1.5 on Linux Mint + Brave (all 21 checks in its
section A run), it fixes everything found — see the CHANGELOG. Working
pattern from here: testers report into that file, fixes go out in
batches, each verified with `tools/run-checks.js` (which now has a
check for every fix).

**v1.6 is the wrap-up release** (2026-10-28): further real-world use
turned up no major concerns, so the project was closed out with an
illustrated **user manual** (`Spool User Manual.html` and `.pdf`,
built by `tools/build-manual.js` from real screenshots) and no code
changes to the player. Like the v1.2 pause, it's a resting point, not
an ending: the parametric EQ (D1 in `BUGS_AND_ADJUSTMENTS.md`) is the
natural first item if development resumes. If the player changes,
rebuild the manual so its screenshots stay true.

## Architecture

One file: `spool.html`. ~5,200 lines — no separate CSS or JS files, no
bundler, no `node_modules`, no package.json. Open it in a browser and
it runs. That's a deliberate constraint, not a limitation to fix —
see `WHAT_SPOOL_IS.md` for why "no build step" is load-bearing to what
this project is.

Inside the one file:

- **`<style>` block, top of file.** CSS custom properties
  (`--bg`, `--panel`, `--accent`, etc.) drive both Dark/Light mode and
  the seven colour themes — every theme × mode combination is a set of
  pre-computed hex values on a `:root[data-theme][data-accent]`
  selector, not a runtime calculation. If you're touching colour
  themes, read the large comment block directly above the
  `:root[data-accent="green"]` rule — it explains the blend
  percentages used to generate every colour and why they were computed
  programmatically rather than picked by eye (this environment has
  never been able to render a visual preview — see "Testing status"
  below for why that shaped a lot of decisions like this one).
- **HTML markup**, single-column source order that reflows into two
  different layouts (stacked vs. side-by-side) purely via CSS Grid at
  a 760px breakpoint — no JS-driven layout switching *within the
  Standard look*. The Retro look (v1.5) is the one exception, and a
  contained one: `applyLook()` moves ten existing elements into the
  `#retroTop` / `#retroDeck` containers and back (placeholder comments
  mark each element's Standard home), so there's still one of every
  element and no listener or reference changes. All Retro styling
  lives in its own block at the end of the stylesheet under
  `:root[data-look="retro"]`; nothing above it was edited for Retro.
  If you change Standard's markup around the cover, playlist,
  now-playing, meters, scrubber, time row, transport or meta strip,
  check `RETRO_MOVES` still describes it.
- **`<script>` block**, one IIFE, everything scoped inside it. Roughly
  in this order: DOM element references → playback engine (Web Audio
  API, gapless scheduling) → gapless metadata parsing (LAME/iTunSMPB
  tags, format-specific) → source format detection (sample rate/bit
  depth read from file headers) → track metadata (ID3v2/MP4/FLAC tag
  parsing, artist/title/album/embedded art) → cover art resolution
  (folder-level, walking upward, with embedded-art fallback) → level
  meters (Web Audio AnalyserNode; segment table `METER_SEGMENT_DB`,
  then the peak LED block — read the comment above
  `triggerPeakLeds` before adding anything to the meter's animation
  loop: per-frame allocation there caused a visible stall once
  already) → VU meter window (`vu` state object; read the long
  comment at the top of that section first — it covers the
  measurement convention, needle physics, why it runs on the VU
  window's own frames, and how closing is detected; v1.5 added a
  second host, `vu.mode === 'inline'`, drawing a flatter dial face
  into the Retro deck on the main window's frames) → Retro look
  (`applyLook`, `RETRO_MOVES`, the tape counter's drums — same
  no-per-frame-allocation rule as the meters — and `setDeckState`
  for the latching keys) → transport controls
  (`togglePlayPause()`/`showPlayState()`/`showPauseState()`, the
  shared functions both the on-screen buttons and everything below
  call into) → Media Session (OS-level "now playing" info and
  hardware media key support, layered directly on top of those same
  transport functions rather than duplicating their logic) → activity
  log (File System Access API, IndexedDB-backed) → UI wiring (buttons,
  panels, keyboard shortcuts) at the bottom.
- **`<audio id="keepAliveAudio">`**, near the very top of `<body>`: a
  hidden element looping a genuinely silent embedded WAV, never used
  for anything audible. Don't mistake it for dead code or try to
  remove it — it exists purely so Chromium's audio-focus system has a
  real `HTMLMediaElement` to classify the page by. A page built
  entirely on raw Web Audio API, with no media element anywhere (true
  of Spool, out of necessity — it's the only way to get gapless
  playback and bit-perfect passthrough), was confirmed via
  `brave://media-internals` to be classified as "Ambient" focus, a
  low-priority category that doesn't reliably receive hardware media
  key routing at all. Started as early as possible at several points
  — the "Choose folder" button's own click handler (before the native
  picker even opens, the strongest gesture available), `loadFileList()`
  as a redundant safety net, and the very first line of
  `startPlaybackAt()` (before that function's own decode `await`, for
  the case of restarting after the playlist has genuinely ended) —
  specifically so a session's very first hardware Play press has a
  correctly-classified session to land on too, not just the second
  press onward. Its play/pause state is then kept in lockstep with the
  real playback in `togglePlayPause()`, and paused wherever the
  playlist is cleared or genuinely ends. A related but separate fix,
  in `selectTrackForDisplay()`: `navigator.mediaSession.playbackState`
  reports `'paused'` as soon as a track is selected, not just once one
  has actually played — a session reporting `'none'` while this
  element was already genuinely playing turned out to be a second,
  independent reason a first hardware press could fail. See the
  CHANGELOG's v1.0.9 through v1.2 entries for the full diagnostic
  trail that led here (confirmed working as of v1.2), and the comment
  on the element itself in the HTML.
- Search for `// ---` divider comments to find the named sections —
  a handful of the larger subsystems (gapless engine, metadata
  parsing, activity log, Media Session) have a substantial explanatory
  comment block directly above them explaining the non-obvious *why*,
  not just what the code does. Read those before modifying the code
  they sit above.

No external dependencies of any kind — no CDN scripts, no fonts beyond
what's already embedded/system, nothing fetched at runtime except the
audio files and cover art the user's own folder provides.

## File manifest

- `spool.html` — the entire application.
- `README.txt` — launch instructions (the three OS-specific launcher
  scripts, what the "Upload" browser confirmation dialog is and why
  Spool can't suppress it).
- `Launch on Mac.command` / `Launch on Windows.bat` / `Launch on
  Linux.sh` — open `spool.html` in a chrome-less app-style window on
  whichever of Chrome/Edge/Brave is installed, falling back to the
  system default browser otherwise. Convenience only — the app runs
  identically if you just open `spool.html` directly.
- `icon-180.png` / `icon-192.png` / `icon-512.png`, `manifest.json` —
  PWA-style icon set and manifest, referenced by the launcher/app-mode
  experience.
- `User Guide.txt` — the full, novice-facing manual. 18 numbered
  sections. If you add a feature, this is the document most likely to
  need a new section — check `grep -n "section [0-9]" "User Guide.txt"`
  for cross-references before renumbering anything.
- `WHAT_SPOOL_IS.md` — positioning document: what Spool is, what it
  deliberately isn't, and why, tracing every boundary back to the
  "runs entirely in a browser tab" founding decision. Read this before
  proposing anything that would need Spool to stop being a single
  static HTML file.
- `FEATURE_SUMMARY.md` — complete current feature list, organized by
  area, plus what's explicitly not included and why. The fastest
  document to scan for "does Spool already do X."
- `CHANGELOG.md` — full version history from v0.1 to v1.6. Large, and
  worth searching rather than reading linearly — most design decisions
  in the codebase are explained in more depth in their original
  changelog entry than anywhere else, including features that were
  built and then deliberately removed (Resume from last close is the
  clearest example — read that entry before ever reconsidering
  building folder-persistence again, since the reasoning for pulling
  it back out is specific and still applies).
- `Spool User Manual.html` / `Spool User Manual.pdf` — the illustrated
  user manual (v1.6): every feature, with annotated screenshots of the
  real app, reference tables and troubleshooting. The HTML is one
  self-contained file (fonts and images embedded, works offline). Built
  by `tools/build-manual.js` from `tools/manual/manual.src.html` —
  edit the source and rebuild; don't hand-edit the output.
- `HANDOFF_BRIEF.md` — this file.
- `BUGS_AND_ADJUSTMENTS.md` — the working bug list: real-world checks
  still to do, known/suspected issues and possible adjustments from the
  builds, and findings from actual use. Check it before starting work,
  and keep it current (mark entries fixed rather than deleting them).
- `tools/` — development-only test tools (not needed to run Spool):
  a test-audio generator, `run-checks.js` (tags, the Standard
  regression check, Retro behaviour, VU calibration, screenshots, all
  in headless Chromium), `frame-timing.js`, and `build-manual.js`
  (the user manual). See `tools/README.md`.
  Run them before committing any change to `spool.html`.

## Testing status — read this before trusting anything blindly

Important, and easy to misread from the outside: this entire project
was built in a sandboxed environment with **no ability to render or
interact with the app visually, at any point.** Every verification
made throughout this project's development was one of:

- JavaScript syntax validation (parsing the script block to confirm
  it's not malformed).
- CSS brace-balance and structural checks.
- Cross-referencing every `getElementById`/`querySelector` call
  against actual HTML `id` attributes, to catch typos and stale
  references after renames.
- Extracting pure logic (tag parsers, colour-blend math, decay
  curves, contrast-ratio calculations) and unit-testing it in
  isolation with synthetic data in a plain Node.js environment,
  outside the browser entirely.

That's real, meaningful verification — it catches a large class of
genuine bugs — but it is categorically not the same as seeing the
thing render, clicking through it, or hearing audio actually play.
**No one and nothing associated with building this app has ever seen
it running**, until it reaches an actual tester's actual browser.

v1.3 shortened that loop rather than closing it: the build
environment still couldn't render anything, but the level meter work
went to the project owner's real browser after every round instead of
only at release, and real observations ("a slight pause every 10–20
seconds") came straight back. That's how the one real v1.3 bug was
found — nothing at the code level pointed to it.

**v1.4 changed this materially.** A headless Chromium turned out to
be available in the build environment, and Spool was run in it for
real: generated test tones loaded through the actual folder input,
playback started, the VU window opened (both Picture-in-Picture and
the pop-up fallback), and readings taken straight off the rendered
dials. That verified things code review never could — calibration
(a −18 dBFS tone reads exactly 0 VU), needle ballistics, the LED
meters hiding and returning in every order — and caught two real
bugs before release. Screenshots of the rendered output were checked
too. Still out of reach: real audio output, real displays, and how a
specific OS/browser handles windows (the title-bar experiment in v1.4
is the example — fine in principle, invisible on Mint + Brave). So
the rule below still holds, just with a much smaller unverified area:
real-world testing remains the final word, and v1.4's one real
finding (the reference range being too low for modern masters) came
from it.

v1.5 added one more habit worth keeping: a **Standard regression
check**. Because Standard must not change, the v1.5 build compared
Standard against the previous commit in the same headless browser —
same folder, same window sizes — and required everything below the
header to be pixel-identical, plus the header to stay one line with a
track playing (that second check is what caught the eighth icon
wrapping the header at 800px). Worth repeating for any change that
isn't meant to touch Standard.

The encouraging side of this: real testers, on real browsers, have
been using it since the v0.95 Release Candidate, and the bug reports
that came back were specific and fixable (a reversed icon, an
unreliable folder-persistence feature, a Brave detection false
positive) — not "nothing works." That's a genuine signal the app is
fundamentally sound. But it also means: **anything not specifically
reported by a tester should be treated as unverified in practice**,
regardless of how much code-level checking backs it.

The clearest illustration of exactly that risk, now a fully closed
story worth knowing in full: what looked like one keyboard shortcut
bug (v1.0's fix) turned out to need two more distinct rounds (v1.0.2,
then v1.0.3) before it was actually resolved, each one only reachable
because the *next* report was specific enough to reason from — a
focus-stealing input, then a synthetic click's trust status, then a
focused button double-firing against the global handler. None of
those three were reachable by re-reading the code harder; each needed
a real, specific symptom from an actual browser.

*While* chasing that, a completely separate, permanent gap came to
light — hardware media keys (a keyboard's physical Play/Pause/Next/
Prev, Bluetooth headset buttons, OS-level lock-screen and media-
overlay controls) had never worked at all, for structural reasons
unrelated to any of those three bugs, and was only caught because of
that same back-and-forth, not from anything resembling a code review.
Getting *that* working took nine further patch releases of its own
(v1.0.4 through v1.0.12) — not one bug but several independent ones
layered on top of each other, each surfaced by a specific, targeted
diagnostic rather than another round of guessing: console logging that
proved a browser-level routing decision, not page code, was the
blocker; `brave://media-internals`, checked directly in the browser,
revealing the actual mechanism (Chromium's audio-focus system
classifying a page with no `<audio>`/`<video>` element as low-priority
"Ambient," since Spool is built entirely on raw Web Audio API out of
necessity); and that same internals page later catching a second,
unrelated gap (a "Controllable" flag depending on
`navigator.mediaSession.playbackState` staying accurate even before a
track had ever actually played). The full nine-entry trail, and the
consolidated summary that closes it out, are in the CHANGELOG's v1.0.4
through v1.2 entries — worth reading in full before touching hardware
media key behaviour again, since each of those was a real, distinct
cause, not the same fix reattempted.

The pattern to take from both sagas: budget for a persistent report
taking more than one attempt, and treat each new specific of what a
tester actually observed — not just "still broken" — as the thing most
likely to move it forward. `brave://media-internals` (or the
equivalent in Chrome/Edge) in particular proved far more useful than
any amount of reasoning from source code or spec text alone, once the
question got specific enough to ask it something directly.

Mobile browser behaviour (see `FEATURE_SUMMARY.md`) is the most
obvious current gap — nobody has actually tried it.

If you're picking this up in an environment with real browser access
(a real desktop, a real Claude Code session with a browser tool, an
actual test device), that's a strictly better position than this
project has ever been built from. Use it.

## The deferred list

Discussed directly and deliberately not built. In roughly the order
they were raised. (Newer agreed-but-parked features — starting with a
**parametric EQ**, D1 — live in section D of
`BUGS_AND_ADJUSTMENTS.md` instead, with what's decided and what's
still open.)

- **FLAC/CUE support** (a single audio file split into multiple
  logical tracks via an index file). The largest deferred item.
  Spool's whole playback model assumes one file = one track; doing
  this properly means teaching the gapless engine, playlist, seeking,
  and buffer eviction all to understand "several virtual tracks
  sharing one decode." Comparable in size to the embedded-metadata
  work, possibly larger. Treat as its own dedicated project phase.
- **Adding a folder to the existing playlist** (rather than replacing
  it). Real but contained work — a few places currently assume a
  single coherent folder tree (cover-art indexing, sub-folder
  depth-filtering, the tag-scan generation counter) and would need
  care to support an accumulating multi-folder list instead.
- **A file/folder tree browser.** Raised and set aside as an identity
  question, not a technical one — Spool's shape is "point at a folder,
  get a flat playlist," and a tree view nudges toward "a file browser
  that plays audio," a different kind of app. If this comes up again,
  it deserves a real conversation about what Spool becomes, not a scope
  addition.
- **Online album art** (e.g. an iTunes lookup for tracks with no local
  cover). Fully designed, never built: opt-in, JSONP rather than
  `fetch()` (the iTunes Search API doesn't send CORS headers), clearly
  separated from local art detection. The design is sound; it's simply
  next in line whenever this project resumes.
- **An Options-panel-configurable level meter warning threshold.**
  Partly overtaken by v1.3: the meter now has a fixed four-step ramp
  at -3/-2/-1/0dBFS, a Classic colours option and configurable peak
  hold, but *where* the warning zone starts is still fixed. If
  revisited, `METER_SEGMENT_DB` and the `--meter-*` colours are the
  places to start. Not requested as urgent.
- **Resume from last close.** Not deferred — built, shipped, and
  removed. Listed here so it doesn't get proposed again without
  someone first reading the CHANGELOG entries for v0.95 (what it was)
  and v0.96 (why it came back out): unreliable in practice, and being
  Chrome/Edge-only made that worse rather than better.
- **M3U playlist support.** Discussed, not yet designed in detail —
  genuinely more approachable than most of this list, since it only
  affects which tracks end up in the list and what order they play in,
  not the playback engine itself: parse the text file, match each
  listed path against what's already loaded from the selected folder
  (relative paths via the same `webkitRelativePath` matching the
  sub-folder walking already uses), and reorder accordingly. Two real
  limits, not oversights: a browser-sandboxed page can never reach
  outside the folder the user explicitly selected, so an M3U
  referencing files scattered across unrelated folders elsewhere on
  disk can't be fully honoured, no matter how it's written; and
  absolute paths (the common case for playlists exported from other
  players) would need a filename-only fallback match, which can't
  disambiguate two same-named files living in different album folders.
  `#EXTINF` metadata hints are probably worth ignoring, consistent with
  embedded tags already outranking filenames elsewhere in Spool. The
  open question is UI, not code: Spool has no "pick a playlist" step
  today, so whether/how it offers or auto-loads an `.m3u` sitting in a
  chosen folder needs a real design decision before this gets built.
- **Firefox's missing "app mode."** Not a feature to build so much as
  a permanent platform gap, confirmed directly: Firefox had an
  equivalent (Site-Specific Browser mode) and Mozilla deliberately
  removed it in Firefox 86 (2021), citing low perceived benefit — not
  a missing flag, a discontinued one. If this is ever worth acting on:
  a dedicated Firefox profile launched just for Spool would at least
  give a consistent, remembered window size (chrome still visible,
  low effort, just a launcher script change); third-party tools like
  PWAsForFirefox can recreate the stripped-back window itself, but
  require the user to install something beyond Spool's own files,
  against the project's whole "nothing to install" model.
- **A non-web-view port** (Python, Rust, or similar), raised as a
  "how hard would this actually be" question. Assessed as a much
  bigger undertaking than "port" suggests — closer to a rebuild than a
  translation, since gapless/bit-perfect playback leans hard on Web
  Audio API primitives specifically, not something either language's
  audio libraries hand you for free. If ever seriously pursued, Tauri
  (a real native window around the OS's own web view — WebKit,
  WebView2 — not a bundled Chromium the way Electron works) looked
  like a far better-fitted middle ground than a full rewrite: nearly
  all of Spool's existing HTML/CSS/JS — the tag parser, the gapless
  engine, the theming, all of it — could move over close to unchanged,
  while gaining a real executable and sidestepping the Firefox
  app-mode problem above entirely, since it wouldn't be a browser at
  all. The real cost: producing the app would need a Rust build
  toolchain, a genuine departure from "one plain file, no build step"
  — something `WHAT_SPOOL_IS.md` currently treats as load-bearing to
  what this project is, not incidental, so this would be a real
  identity decision, not just a technical one.

## Recommended next steps

1. **Use the git repository** (in place as of v1.4) — one commit per
   change from here on, ideally one per attempt when chasing a bug.
   Everything before v1.4 exists only as the prose in `CHANGELOG.md`;
   the hardware media key saga (v1.0.4 through v1.2, "Testing status"
   above — nine patch releases, each isolating one real cause layered
   under the last) is the clearest case for why that matters: a clean
   `git diff` between attempts, and `git bisect` if a regression ever
   shows up in that territory again, would have made it far easier to
   follow. Releases are tagged from v1.5 on (`v1.5`, `v1.5.3`, …), so
   versions in these documents map to commits on `main` — keep tagging
   each release as it merges.
2. **Consider Claude Code (or equivalent) for continued development**,
   working directly against that repo. This project outgrew a chat
   interface's natural shape a while before this handoff — a single
   conversation carrying the full accumulated history of every past
   decision on every single turn is expensive and doesn't scale the
   way a git-native, file-based workflow does for sustained iterative
   work. Point a fresh session at this repo with this brief as
   starting context, rather than trying to replay this project's full
   conversation history into a new one.
3. **Keep real browser testing in the loop** for whatever comes next.
   Headless runs (see "Testing status") now cover a lot, cheaply —
   worth doing for any change — but real listening on real hardware
   is still what finds the problems that matter most.
4. **Read `WHAT_SPOOL_IS.md` before scoping new work.** Several
   reasonable-sounding features (a file browser, cloud sync, telemetry
   of any kind, auto-updates) are deliberately, permanently out of
   scope, not oversights — that document explains which, and why,
   in enough depth to make the same calls consistently going forward.
