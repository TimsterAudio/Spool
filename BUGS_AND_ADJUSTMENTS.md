# Spool — Bugs & Adjustments
Timster's Audio Works · started at v1.5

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
- [ ] A4. FLAC files now show their tag titles/artist/album, and
  embedded art when the folder has no cover image (v1.4.1 fix).
- [x] A5. **OK (2026-10-05, Mint + Brave).** VU window (gauge icon) still opens, scales, closes, and
  hides/restores the LED meters as in v1.4.

**Retro look — layout**
- [x] A6. **OK (2026-10-05, Mint + Brave).** Cassette icon switches to Retro mid-track with no
  interruption to playback, and back again.
- [ ] A7. At the launcher's default size, Retro **fits the window
  with no page scrollbar** — with LED meters and with VU dials. (The
  launcher's title bar takes some height; the deck is designed to fit
  exactly.)
- [x] A8. **Checked (2026-10-05, Mint + Brave): problems. The cover doesn't scale with the window (C6), and the playlist doesn't follow the playing track (B1).** Cover art is square and sharp; a long playlist scrolls on its
  own while the rest stays put.
- [ ] A9. Help and Options panels open and close sensibly in Retro (the
  page scrolls while they're open; nothing gets squashed).
- [ ] A10. A narrow window (drag it below ~760px wide) stacks into one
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
- [ ] A21. Close and relaunch: look, deck meter type (LED/VU) and
  counter mode are all remembered.

---

## B. Known and suspected issues, possible adjustments

Found during the v1.5 build. None of these is confirmed as a problem
in real use yet, apart from B1, which is reproducible.

| ID | Area | Issue / question | Status |
|---|---|---|---|
| B1 | Playlist (both looks) | **The playlist doesn't follow the playing track.** When playback moves past the visible rows (auto-advance, or NEXT), the highlighted track scrolls out of view and stays there. Reproduced headless in Retro at 800×770 and 1366×657; Standard has no code for it either, but its taller list hides it longer. Likely fix: scroll the active row into view (nearest edge) on each track change, but not while the user has recently scrolled the list themselves. **Seen in practice (A8, 2026-10-05):** once the bottom visible track has played, the list doesn't scroll on. | Confirmed (in practice) |
| B2 | Header | Only 7px to spare at 800px wide with a track playing (eight icons at 4px spacing). Different font rendering on another OS or browser could still wrap it to two lines. If A2 fails: shrink icon spacing further, trim the badge padding, or let the cassette icon live in Options. **A2 checked OK on Mint + Brave**; still worth a look on other OS/browser combinations. | Works (Mint + Brave) |
| B3 | Retro + older browsers | The Help/Options-open layout uses CSS `:has()` (Chrome/Edge 105+, Firefox 121+, Safari 15.4+). In older browsers, opening a panel in Retro would squeeze the cover/playlist section down to nothing. Low risk on current browsers. | Unconfirmed |
| B4 | Retro display | **Elapsed time appears twice** — on the tape counter and left of the position bar. Possible adjustments: hide the left readout in Retro, or make it show something else (e.g. track number). | Adjust? |
| B5 | Retro, no cover | With no cover art at all, the playlist takes the full width and the cover corner disappears — may look unbalanced. Possible adjustment: a placeholder (e.g. a cassette graphic) in the cover spot. | Adjust? |
| B6 | Retro keys | Key labels are 8.5px — may be hard to read on a real display, especially Classic's black keys. **Readable in practice (A13).** | Works (Mint + Brave) |
| B7 | Retro + Classic, Firefox | The brushed-aluminium deck darkens the position bar's track only in Chromium browsers; Firefox shows its own default track colour there. | Goes away with C1 |
| B8 | Tape counter | Caps at 99:59 — a track over 100 minutes (long mixes, audiobooks) sits at 99:59 for the rest of it. Possible adjustment: switch to h:mm:ss with a fifth drum when needed. | Adjust? |
| B9 | Retro PLAY key | Pressing PLAY while playing does nothing (deliberate, deck-style) — could feel unresponsive. Possible adjustment: a brief press-and-return animation. | Adjust? |
| B10 | Inline VU, 800px | The inline dials are ~238px wide at the default size, so the scale numbers are small (~10px). Check legibility at A17. **Legible in practice (A17).** | Works (Mint + Brave) |
| B11 | Retro, Light mode | The display window is deliberately dark in Light mode (a pale one washed out in the mockups). Confirm it reads as intended rather than out of place. **Looks right in practice (A19).** | Works (Mint + Brave) |

---

## C. Found in practice

Add new findings here. The more specific the better — what you did,
what you saw, what you expected, and the setup. ("Still broken" alone
is hard to act on; "the PAUSE key lamp stays lit after NEXT" isn't.)

| ID | Date | Setup (OS · browser · look · theme · window size) | What happened | Expected | Status |
|---|---|---|---|---|---|
| C1 | 2026-10-05 | Linux Mint · Brave · Retro · Classic colours on | Classic colours turns the whole Retro deck brushed silver with black keys — looks tacky. | Classic should only change the **meter colours** (LED meters green below −3 dB, VU dials' vintage cream face), as it does in Standard. The rest of the player, Retro deck included, keeps following the selected colour theme and Dark/Light. Means removing the Classic deck/keys/display overrides from the Retro stylesheet block (and with them B7); the docs describing the aluminium deck (Help, User Guide s.18, feature summary, changelog) need updating to match. | Open |
| C2 | 2026-10-05 | Linux Mint · Brave · real, very hot masters | Even at the highest 0 VU reference (−8 dBFS) the needles run in the red on very loud masters. | Add a **−6 dBFS** reference option alongside −20 … −8 (Options → 0 VU reference), with the Help/Options note and User Guide s.14/17 updated. At −6, a full-scale sine reads +6 VU, beyond the +3 end stop, so peaks will still pin the needle; that's how a real VU meter behaves on a signal that hot. | Open |
| C3 | 2026-10-05 | Linux Mint · Brave · Retro | START, PREV and NEXT don't move when clicked. Only PLAY and PAUSE ever look pressed, because they latch. | START / PREV / NEXT should **press in while clicked and spring back on release**, like momentary keys on a deck. Today there's no `:active` styling anywhere in the app. Seen again in A13. Fix: give the Retro keys a pressed state on `:active` (same press-in as the latched keys, without the lamp), so PLAY and PAUSE also visibly go down at the moment of the click. Confirmed: Retro keys. (Standard's transport has its own entry, C4.) | Open |
| C4 | 2026-10-05 | Linux Mint · Brave · Standard | Standard's transport icons (back to start, previous, play/pause, next) give no feedback when clicked. They only change colour on hover. | **Subtle press feedback** while clicked: e.g. the icon shrinks slightly (~92%) and takes the accent colour, springing back on release, with a very short transition. Deliberately understated, to keep Standard's plain look. This is an intended change to Standard, but it only shows during a click, so the Standard regression check (static screenshots) isn't affected. Disabled buttons should show no feedback. | Open |
| C5 | 2026-10-05 | Linux Mint · Brave · Retro | Tape counter: going from x:59 to the next minute, the tens-of-seconds drum **jumps from 5 to 0 without rolling**. The same happens counting down in REMAIN mode, where it jumps from 0 to 5. Every other digit rolls. | All four drums roll at every change, including the tens-of-seconds drum's 5→0 (and 0→5 counting down). Cause: this was a known design shortcut, not an oversight. That drum uses the same 0–9 strip as the others, so 5→0 isn't a single step and it snaps. Fix: give the tens-of-seconds drum its own strip, 0–5 plus a trailing 0, so 5→0 rolls forward one cell and 0→5 rolls back, the same trick the other drums use for 9→0. | Confirmed |
| C6 | 2026-10-05 | Linux Mint · Brave · Retro | Cover art doesn't scale up or down as the window is resized, until the window gets narrow enough for the single-column layout. (Standard scales properly, as it always has.) | The cover scales smoothly with the window and stays square. Measured headless: Retro sizes the cover only by the height left above the deck. Widening the window doesn't change it (423px at both 1000 and 1200 wide); only a taller window does. Narrowing hits a width cap (58%) while the height stays fixed, so the cover stops being square. At the default 800×800 it's **406 wide × 423 tall, slightly cropped**. Standard's cover measures identically before and after v1.5. Fix: size it as the smaller of the available height and a share of the width, so it shrinks evenly and stays square (CSS container query units on the top section). Note: a cover that also *grows* with width alone would need the top section to get taller, which the window height doesn't allow. With the window's height fixed, the largest cover is height-limited. | Confirmed |
| C7 | | | | | |
