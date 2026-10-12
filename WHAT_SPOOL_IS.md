# What Spool Is — And What It Deliberately Isn't
Timster's Audio Works · v1.5.3

This document exists so nobody has to guess. Spool has a specific,
deliberately narrow job, and most of what it *doesn't* do is a choice,
not an oversight — usually because doing it would mean either leaving
the browser sandbox Spool lives in, or quietly becoming a different,
bigger kind of app than the one it set out to be. Where a line is
drawn, this says so plainly, and says why.

---

## What Spool is

**A local audio player that runs entirely inside one browser tab.**
Point it at a folder of audio files; it builds a playlist and plays
it. That's the whole premise. Everything else in Spool is in service
of doing that one job well, not expanding what the job is.

Specifically, Spool:

- **Plays what your browser can play.** MP3, AAC, FLAC, and WAV
  everywhere; ALAC and AIFF in Safari; OGG everywhere except Safari.
  Spool doesn't decode anything itself — it hands files to the
  browser's own decoders and works with whatever comes back. This is
  a hard boundary, not a gap to be filled: a format your browser can't
  decode, Spool can't play, full stop.
- **Plays gapless where the file format and metadata allow it**, and
  tells you honestly when it can't — FLAC/WAV/AIFF sample-accurately
  by nature, MP3/M4A via the encoder's own embedded gapless tags when
  present.
- **Plays bit-perfect when your files allow it** — every track decodes
  at its own native rate, and playback locks to whichever track plays
  first in a session, so a playlist that stays on one sample rate
  throughout plays back genuinely unmodified end-to-end. A small badge
  shows each file's own sample rate and bit depth as a plain fact about
  that file — it doesn't try to grade or report on the playback
  pipeline itself, just tell you what the file is.
- **Reads what's already in your files** — tags for title/artist/
  album, embedded and folder-level cover art — rather than asking you
  to enter or organize anything. It does not write to, rename, move,
  or modify your files or folders in any way, ever.
- **Remembers a handful of preferences** (Dark/Light, colour theme,
  sub-folder inclusion, level meter colours, peak hold time, the VU
  meter settings, and the Standard/Retro look with its own settings) via ordinary browser storage on your own
  machine — not sent anywhere, not synced anywhere.
- **Can optionally log its own activity** — off by default, opt-in,
  explained in full below, because it's the one place Spool's
  behaviour changes most from "a page that does nothing beyond what's
  on screen right now."
- **Looks the way you want it to**, cosmetically — seven colour themes
  plus Dark/Light, purely a paint job with no functional difference
  between any of them.

## What Spool deliberately is not

- **Not a streaming service.** No accounts, no online library, no
  catalogue beyond the files already on your disk. If it's not in the
  folder you pointed Spool at, Spool doesn't know it exists.
- **Not a music library manager.** No database of your whole
  collection, no cross-folder search, no "all albums by this artist"
  view spanning multiple folders you haven't opened together. Spool's
  world is the one folder (and its sub-folders) you currently have
  loaded — nothing more persistent or comprehensive than that.
- **Not a tag editor.** Spool reads tags; it never writes them. If a
  file's metadata is wrong, fixing it means using a real tagging tool
  on the file itself — Spool has no opinion-changing controls of its
  own to offer here, on purpose.
- **Not a file browser.** There's no folder tree, no way to browse
  into sub-folders individually, no file-management operations of any
  kind. You point Spool at one folder; it flattens everything playable
  underneath into one list. A genuine tree-browsing view was raised
  directly during this project and set aside deliberately — not
  because it's hard to build, but because it changes what kind of app
  Spool is, from "point at a folder, get a playlist" toward "a file
  browser that happens to play audio." That's a real design fork, not
  a small addition, and it hasn't been taken.
- **Not cloud-connected, in any direction.** Nothing is uploaded,
  nothing is downloaded, nothing is synced. The one narrow exception —
  album art fetched from an online source — has been discussed and
  designed but not built, and if it ever is, it will be opt-in,
  clearly separated from local art detection, and disclosed plainly
  the moment it's turned on, not a silent fallback baked into existing
  behaviour.
- **Doesn't collect analytics, telemetry, or usage data of any kind,
  for anyone but you.** The one feature that records anything at all —
  the activity log — writes to a file *you* choose, on *your* disk,
  readable in a text editor, exportable, and clearable, entirely
  outside Spool's or Timster's Audio Works' reach. Nothing about your
  listening ever reaches us; it doesn't leave your machine at all.
- **Doesn't require an account, a login, or an internet connection**
  to do anything it does. Once the page is loaded, it works fully
  offline.
- **Doesn't auto-update.** Spool is a single HTML file. A new version
  is a new file you choose to download and use — nothing updates
  itself in the background, nothing phones home to check for updates
  at all.
- **Doesn't support CUE sheets** (a single audio file split into
  multiple logical tracks via an accompanying index file) **yet.**
  This is a real, sizeable feature that didn't make this release on
  purpose — Spool's whole playback model currently assumes one file
  equals one track, and doing this properly means teaching the
  gapless engine, the playlist, seeking, and buffer handling all to
  understand "several tracks sharing one decode," not just parsing a
  text file. It's being treated as its own dedicated piece of work,
  not something to squeeze in around the edges.
- **Doesn't transcode, convert, or re-encode anything.** Whatever
  format a file is in is the format it stays in and plays in.
- **Doesn't remember or reopen your last folder automatically.** This
  one was actually built, tried, and deliberately pulled back out — not
  a case of never having attempted it. It didn't behave reliably in
  practice, and being limited to Chrome/Edge only made that
  unreliability worse for anyone on a different browser. Every folder
  you play, you choose, every time — simpler, and something that
  actually works the same way for everyone regardless of browser.

## Why the lines sit where they do

Almost everything above traces back to one decision made at the very
start of this project and never revisited: **Spool runs entirely in a
browser tab — no install, no server, no account, nothing sent
anywhere.** That's not a technical detail, it's the actual product:
you download a folder of files, double-click a launcher, and it works,
with nothing to trust beyond your own browser and your own disk.

That decision has a real cost, and this project has been consistent
about naming it rather than working around it quietly:

- **Browsers deliberately don't let a webpage remember or access your
  files without you confirming it, every time, freshly.** This is a
  security boundary working as intended, not a limitation Spool ran
  into by accident — it's the exact same protection that stops a
  malicious page from reading your hard drive. It's also why "remember
  my folder" and "write a log file" are the two hardest, most heavily
  caveated features in this whole build, rather than simple settings.
- **That capability (File System Access) is Chrome/Edge only, and
  that's not "not yet."** Firefox and Safari have both formally
  declined to implement it, on stated security/fingerprinting
  grounds — the same category of permanent fact as a codec a browser
  chooses not to support. Where this matters, Spool says so exactly
  where you'd hit it, rather than the feature just quietly not
  working.
- **A real, once-per-session click is often unavoidable**, and Spool
  doesn't pretend otherwise. Regaining permission to a remembered
  folder needs a genuine user click by browser design — there's no
  way to script around that, and claiming otherwise would just be
  wrong.
- **Where a feature can't be made to work everywhere, or can't be made
  to work without some friction, Spool documents the honest version
  rather than a smoothed-over one.** The format-support table and the
  Brave-specific messaging (naming the browser and the exact fix only
  once an attempt has actually failed, rather than assuming based on
  browser identity alone) are the same instinct applied in different
  places: say what actually happens, including the unflattering parts,
  rather than what would sound better.

None of this is a complaint about the browser-only choice — it's
exactly what makes Spool as simple to get running as it is. A native
app or a wrapped desktop build wouldn't hit any of these walls; it
also wouldn't be "download a folder, double-click, done." Every line
drawn above is the cost of that simplicity, paid deliberately and
disclosed plainly, not a corner cut.

## In one sentence

Spool plays your local music, faithfully and quietly, using only what
your browser already gives it — and everything it doesn't do is
either genuinely out of a browser's reach, or a different app
entirely.
