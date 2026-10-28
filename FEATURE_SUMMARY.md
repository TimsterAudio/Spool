# Spool — Feature Summary
Timster's Audio Works · v1.6

Spool is a local, browser-based audio player. Point it at a folder, it
plays the files — gapless where it can manage it, bit-perfect where
the files and browser allow it. No install, no account, no server —
everything happens in the browser tab, and nothing is ever sent
anywhere.

This is the complete current feature set — everything below is built
and settled, carried through several rounds of tester feedback since
the v0.95 Release Candidate first went out, plus a longer chain of
patch releases since v1.0 shipped (most of them chasing hardware media
key support to a genuine, confirmed fix — see `HANDOFF_BRIEF.md`'s
"Testing status" for the full story, worth reading before touching
that area of the code again). For the story of how any individual
feature got to its current shape (including the ones that were tried
and then deliberately removed, like Resume from last close), see
`CHANGELOG.md`. For the reasoning behind where the lines are drawn —
what Spool won't do, and why — see `WHAT_SPOOL_IS.md`. For the
architecture and what a next contributor should know,
`HANDOFF_BRIEF.md`.

To run it: double-click the launcher for your OS ("Launch on
Mac.command" / "Launch on Windows.bat" / "Launch on Linux.sh"). First
run may show a one-time OS security prompt — see `README.txt`.

---

## Core playback

- **Gapless playback.** Tracks are scheduled back-to-back on a shared
  audio clock rather than played one at a time, so consecutive tracks
  transition with no gap Spool itself introduces. FLAC/WAV/AIFF are
  sample-accurate by nature; MP3 and M4A (AAC/ALAC) are additionally
  trimmed using the encoder's own embedded gapless metadata (LAME tag
  / iTunSMPB) when present.
- **Bit-perfect passthrough.** Each file decodes at its own native
  sample rate (no resampling on decode), and playback locks to
  whichever track plays *first* in a session. If every track in a
  playlist shares that rate, the whole session plays back unmodified
  end-to-end. **Changed in v0.96:** the on-screen readout of this was
  simplified down to just the playing file's own rate (see the new
  rate badge under Track info below) — no more output-rate comparison
  or an explicit "bit-perfect" flag in the UI. The underlying playback
  behaviour described above is completely unchanged; only how it's
  displayed was simplified.
- **Format support** depends entirely on your browser's own built-in
  decoders (Spool doesn't decode anything itself): MP3, AAC, FLAC, and
  WAV play everywhere; ALAC and AIFF are Safari-only; OGG plays
  everywhere except Safari. Full table is in the in-app Help panel
  ("?" icon).
- **Seeking, shuffle, previous/next, and jump-to-start-of-list**, plus
  keyboard shortcuts (Space = play/pause, Shift+→/← = next/previous —
  these need Spool's window focused, being ordinary keystrokes).
- **Hardware media keys** — a keyboard's dedicated Play/Pause/Next/
  Prev keys, laptop media function keys, Bluetooth headset buttons,
  and OS-level media controls (Windows media overlay, macOS Control
  Center, lock screens) all work, independent of window focus, and
  show proper title/artist/cover art via the browser's Media Session
  API. Supported in Chrome, Edge, Firefox, *and* Safari — unlike the
  Activity Log, this one isn't limited to Chromium browsers.
- **Level meters** — **rebuilt in v1.3.** Two segmented, LED-style
  peak meters (L/R) just above the scrubber, reading the actual output
  signal — every sample, not a sampled window. 20 segments on a dB
  scale (coarse steps from -50 to -12dBFS, one per dB from -10 to 0),
  lit whole, with unlit segments faintly visible, and a printed dB
  scale between the two bars. Instant rise, gradual fall (~220ms
  half-life). Colours: the theme's own colour below -3dBFS (or a fixed
  green with **Classic colours** on), then pale amber, amber,
  orange-red and red for -3/-2/-1/0 — those four fixed for every
  colour theme. Bars return to rest immediately on pause.
- **Peak LEDs** (new in v1.3) — four per channel (-3/-2/-1/0dBFS),
  above the L bar and below the R bar, lined up with the segments they
  repeat. Latch on for a configurable hold (0.5–10s, or until
  cleared), survive pause, and clear with a click. 0dBFS lights at
  true 16-bit full scale (32767/32768).
- **VU meters** (new in v1.4) — optional classic needle VU meters in
  their own window, opened from the gauge icon in the header: an
  always-on-top Picture-in-Picture window in Chrome/Edge, an ordinary
  pop-up elsewhere. Show average level (not peaks) with true VU
  ballistics — about 0.3s to reach a level, ~1% overshoot, fall 10%
  slower than rise. The dials scale with the window: two separate
  dials when it's wide, one dual-needle dial when it's compact. A
  PEAK light per channel at −1 dBFS shares the LED meters' hold
  setting. Faces follow the colour theme and Dark/Light, or a fixed
  vintage cream face with Classic colours on. Space/Shift+arrow
  shortcuts work from the VU window too. By default the LED meters
  are hidden (and that area collapses) while the VU window is open,
  coming back when it closes.

## Track info & cover art

- **Title, artist, and album** come from the file's own tags (ID3v2
  for MP3, the iTunes-style atom for M4A/AAC/ALAC, Vorbis comments for
  FLAC) when present, falling back to filename parsing otherwise. WAV,
  AIFF, and OGG are filename-only — not a bug, just out of scope so
  far. The track list shows a tag's title when there is one, or the
  plain filename when there isn't; only the now-playing view splits an
  untagged filename into separate artist/title lines.
- **Two small badges** sit next to the app title, top-left: the file
  format (FLAC/MP3/etc.), and — **new in v0.96** — a second badge with
  the playing file's own sample rate and bit depth (e.g. "24-bit · 96
  kHz", or just "44.1 kHz" for lossy formats with no meaningful bit
  depth). Replaces the old text line that used to sit under the track
  title and compared source/output rates; this one's just a plain fact
  about the file, styled to match the format badge beside it.
- **Cover art**: any COVER, FRONT, or ALBUM file (.jpg/.png, any
  capitalization) in a track's own folder, walking upward toward the
  folder you selected if that folder doesn't have one — so a parent
  folder of several albums shows each one's own cover as playback
  moves between them. Falls back to the track's own embedded artwork
  (from the same tags above) if no folder-level file exists anywhere
  up that chain. Never fetched from anywhere online.

## Layout

- On windows **760px and wider**, cover art and the transport controls
  sit in a left column with the track list running alongside on the
  right, instead of stacked top-to-bottom. Below that width, the
  original stacked layout renders instead, and resizing switches
  between the two automatically.
- **Retro look** (new in v1.5, optional — Standard stays the default
  and is unchanged) — a cassette-deck layout, switched from the
  cassette icon in the header and remembered between sessions. Cover
  art top-left (sized to the space, always square), playlist top-right
  scrolling on its own, and a full-width deck below: a display window
  with a **tape counter** (mm:ss, with an **ELAPSED / REMAIN**
  switch — rolling number drums alongside the VU dials, a segmented
  LED/VFD display alongside the LED meters, v1.5.2, in a choice of LED
  in the meter colour, blue-green VFD or red LED) and the
  artist/title/album, the meters
  either side of it, the position bar, and **piano-key transport** —
  START, PREV, PLAY, PAUSE, NEXT, each with a lamp. PLAY latches down
  while playing (pressing it again does nothing, as on a deck); PAUSE
  latches while paused and releases to resume. Space and media keys
  still toggle. The gauge icon swaps the deck's LED meters for
  **inline VU dials** (a flatter face than the VU window's) and back,
  remembered too. Fits the window exactly at 760px and wider (page
  never scrolls — at the launchers' 800×800 included); stacks and
  scrolls narrower. Follows colour theme and Dark/Light throughout —
  display window and tape counter included (light drums with dark
  digits, segments on a light panel, since v1.5.3); Classic colours changes only the
  meters, as in Standard (a brushed-aluminium Classic deck was tried in
  v1.5 and dropped in v1.5.1). Every key presses in while held (v1.5.1).
  Same elements as
  Standard, rearranged and restyled — playback, tags, Media Session
  and shortcuts are untouched.

## Header & transport

- Toolbar (left to right): Choose folder, Random play, Clear playlist,
  **VU meters** (gauge icon, new in v1.4), **Retro look** (cassette
  icon, new in v1.5), Dark/Light, **Options** (gear icon — see below),
  Help. Icon spacing went from 6px to 4px in v1.5 so all eight still
  fit on one line beside the title and badges at 800px wide.
- Icons sit at 30px — bigger than the very first build (26px), a bit
  smaller than an intermediate pass (34px) now that the row holds
  fewer of them (colour theme, sub-folders, and the activity log all
  moved into Options rather than staying as separate always-visible
  icons — see below).
- Transport row: back-to-start-of-list, previous, play/pause, next —
  plain icon buttons, no background circle behind play/pause. Each one
  shrinks slightly and takes the accent colour while it's being
  clicked (v1.5.1). Clear playlist empties the loaded folder and stops
  playback without touching any file on disk.
- **The playlist follows the playing track** (v1.5.1), in both looks:
  it scrolls just enough to keep the playing track in view, but leaves
  the list alone for a few seconds after you've scrolled it yourself.
- **The window fits the screen on launch** (v1.5.1): the browser may
  restore a remembered window size instead of the launchers' 800×800;
  if that's taller than the screen's usable area (or hangs under a
  taskbar/panel), Spool shrinks it back to 800 high and centres it,
  once, at startup.

## The Options panel

One panel (gear icon) holds the app's settings — colour theme,
sub-folders and the activity log used to be separate always-visible
header icons, and v1.3 added the level meter settings alongside them.
None of them are things most people touch every session, so they're
grouped in one place instead:

- **Colour theme** — amber (default), green, blue, red, purple, teal,
  or neutral (a desaturated grey option for anyone who finds even
  amber too far from plain/colourless). Each one tints the *whole*
  app — background, panels, borders, both text colours, the highlight
  touches — not just a single accent colour. Dark/Light mode stays
  fully independent: every colour has its own dark and light version,
  so picking green and switching Dark/Light gives you that colour's
  dark or light version, never a mix. The level meters' top
  four steps (-3 to 0dB) and peak LEDs stay fixed regardless of
  colour, on purpose. Palette
  values were generated by blending a fixed percentage of each colour
  into the original neutral grey (verified against the actual WCAG
  contrast formula before shipping, not eyeballed) rather than
  hand-picked. Remembered between sessions.
- **Level meters** (new in v1.3) — **Classic colours** (off by
  default: green below -3dB for every colour theme, like hardware
  meters; also switches the VU meters to the vintage cream face) and
  **Peak indicator hold** (0.5s, 1s, 2s default, 3s, 5s, 10s, or
  Until cleared). v1.4 added the VU window's two settings: **Hide LED
  meters while the VU window is open** (on by default) and **0 VU
  reference** (−20, −18 default, −14, −12, −10, −8, −6 dBFS — older,
  dynamic recordings read well at −18; loud modern masters need −10
  or −8; −6, added in v1.5.1, for the very hottest). v1.5 added **Retro look: open VU meters in a separate
  window** (off by default — in the Retro look the gauge icon normally
  shows the VU dials in the deck). All remembered between sessions.
- **Include sub-folders** — on by default; same instant-re-filter
  behaviour as always, now a checkbox here instead of its own header
  icon.
- **Activity log** — optional, off by default. Records three event
  types to a real file on disk as they happen: opening a folder (name
  + track count), a track starting to play (title/artist/album —
  manual selection or gapless auto-advance both count), and a track
  failing to play. Nothing else — no pauses, seeks, volume, or window
  resizing. **Chrome/Edge only** — Firefox and Safari have both
  explicitly declined to implement the browser capability this needs,
  permanently, not "not yet." **Brave** supports the underlying
  capability but often ships it switched off as one of its own privacy
  settings, independent of Chrome/Edge — Spool always tries the normal
  picker first regardless of browser, and only names Brave specifically
  (with the exact flag to fix it) if that attempt actually fails,
  rather than assuming based on browser identity. If logging is on but
  not currently able to write (most often needing a permission
  reconnect after Spool restarts), Options opens itself automatically
  at startup with the fix one click away, plus a small dot stays on
  the gear icon as a second reminder if that gets dismissed unread. On
  a successful reconnect, Options closes itself straight back to the
  player rather than sitting open on the now-fixed state (a brief
  regression during this pass had it staying open instead — caught and
  fixed before this build's version number moved on).
  Log file is `spool-activity-log.jsonl` (JSON Lines — one event per
  line, so a single bad write can't corrupt the whole file), with
  Export and Clear (confirmation-gated) in the same panel.

## Everything else

- **Dark / Light mode**, remembered between sessions, fully
  independent of colour theme.
- Runs as an installable-feeling "app window" via the launcher scripts
  (no real install, no code signing — see `README.txt` for exactly
  what that does and doesn't mean).
- **Illustrated user manual** (new in v1.6) — `Spool User Manual.html`
  (one self-contained file, works offline) and a printable
  `Spool User Manual.pdf`: every feature, with annotated screenshots of
  the real app, reference tables and troubleshooting. The in-app Help
  panel points to it. `User Guide.txt` remains as the plain-text
  version.

---

## Not in this build (please don't file these as bugs)

- **Online album art (e.g. iTunes lookup)** — discussed and designed,
  not built. Nothing Spool does ever reaches out to the internet for
  anything, in this build, under any setting.
- **Metadata tags for WAV, AIFF, or OGG** — filename parsing only.
- **Resume from last close** — was actually built and shipped in the
  v0.95 Release Candidate, then removed in v0.96 after it didn't
  behave reliably in practice (loading through to showing a folder's
  contents, then not actually starting playback) — worth flagging as
  a real removal, not something that was never attempted. Being
  Chrome/Edge only made the unreliability worse rather than better, so
  rather than debug it, it's gone entirely. Every folder you play, you
  choose, every time, the same as every version of Spool before v0.95.
- **A "default folder to open on start" or "scan for new files"
  setting** — considered and deliberately never built at all: raised
  directly as a real risk of slow loads or confusing errors if a
  pinned folder goes stale, with no clean way to fix that without
  either nagging or silently failing in a way that's hard to tell
  apart from a real bug.
- **FLAC/CUE (single-file multi-track albums)** — a real, sizeable
  feature, intentionally not part of this pass. Spool's whole playback
  model currently assumes one file = one track; a CUE'd FLAC needs the
  gapless engine, playlist, seeking, and buffer handling to understand
  "several virtual tracks sharing one decode," which none of them do
  yet. Deserves its own dedicated pass rather than being squeezed in.
- **A file/folder tree browser** — raised and deliberately not pursued
  as part of Spool's core interaction model. Discussed as more of an
  identity question than a feature one: Spool's shape so far is "point
  at a folder, get a flat playlist, play it," and a tree view nudges
  toward "a file browser with playback" — a different kind of app, not
  a small addition to this one.
- **Activity log in Firefox or Safari** — genuinely not coming to
  those browsers; both have declined to implement the browser
  capability it depends on.
- **Activity log in Brave, without visiting brave://flags first** —
  Brave's own default, not a Spool bug; explained in-panel with the
  exact flag once an attempt actually fails.

## Worth knowing before you rely on it daily

Nothing here is a known bug — these are just the places where Spool's
behaviour depends on something outside its own control, worth
understanding rather than being surprised by:

- **The VU window's title bar is the browser's, not Spool's.** In
  Chrome/Edge/Brave the always-on-top VU window shows the page's file
  address in its frame instead of a name, and its frame may not match
  the main window's (one drawn by the browser, the other by the
  desktop). Browsers require that for always-on-top windows, so no page
  can change it.
- **The activity log and its Options panel reconnect prompt are
  Chrome/Edge only**, permanently — not "not yet" for Firefox/Safari.
  Brave needs one flag flipped (`brave://flags/#file-system-access-api`)
  the first time; Options explains this itself if it comes up.
- **Folder access is never remembered between sessions.** Every launch
  starts empty; you choose a folder every time. (Resume from last
  close was tried, in v0.95, and removed in v0.96 for not being
  reliable enough — see `CHANGELOG.md` for the full story.)
- **The header wraps onto a second line at very narrow window widths**
  if there's not enough room for the title and all eight toolbar icons
  on one line — expected behaviour, not a layout bug, and resolves
  itself as the window widens.
- **Mobile (iOS/Android) is genuinely untested.** The folder-picker API
  Spool depends on only reached mobile browsers within roughly the
  last two years, so it may well work on an up-to-date phone — but
  nothing about background/lock-screen audio behaviour or touch
  ergonomics has ever been checked.
