SPOOL — a simple local audio player
Timster's Audio Works

HOW TO RUN IT
--------------
Keep every file in this folder together, then double-click the launcher
for your operating system:

  macOS:    "Launch on Mac.command"
  Windows:  "Launch on Windows.bat"
  Linux:    "Launch on Linux.sh"

Each launcher opens spool.html in a minimal, chrome-less window — no
address bar, tabs, bookmarks bar, or toolbar. Just the player. No
installation, no server, no setup beyond the one-time security prompt
below.

FIRST-RUN SECURITY PROMPTS
---------------------------
Because these launcher scripts aren't signed by a registered developer,
your OS will likely flag them the first time:

  macOS:   Right-click (or Control-click) the .command file and choose
           "Open" — this bypasses Gatekeeper's warning. A plain double-
           click on an unsigned script is blocked the first time.
  Windows: SmartScreen may show "Windows protected your PC." Click
           "More info" then "Run anyway."
  Linux:   The .sh file is marked executable already, but some unzip
           tools drop that — if double-clicking does nothing, run:
           chmod +x "Launch on Linux.sh"

This is a one-time step per machine.

FOLDER SELECTION PROMPT
--------------------------
When you click "Choose folder" inside Spool, your browser will show its
own confirmation dialog asking whether to allow the page to "upload"
that folder's files. This is a standard browser security prompt, not
something Spool can turn off — from the browser's point of view, a page
reading every file in a folder looks the same as a page collecting them
to upload, so it always asks first, regardless of the site. Spool never
actually uploads anything anywhere; everything stays local to your
browser. You'll see this dialog once per folder you select — click
"Upload" (or your browser's equivalent wording) to continue.

WHAT THIS ACTUALLY IS
------------------------
The launcher tells a Chromium-based browser (Chrome, Edge, or Brave) to
open spool.html in its built-in "app mode" — a real, separate window
with no browser chrome, every time, with no install step required.

The tradeoffs:
  - It requires Chrome, Edge, or Brave to be installed (as a regular
    install, Flatpak, or Snap). Firefox and Safari don't support an
    equivalent flag, so the launcher falls back to opening the page in
    a normal browser tab if none of those are found.
  - It's not a real native app — no proper Dock/Taskbar icon of its
    own, no code signing, no auto-updates. It's a script that tells
    your existing browser to render the page without its usual chrome.

FILES IN THIS FOLDER
----------------------
spool.html                 The player itself
manifest.json, icon-*.png  Metadata the browser reads for the tab/window
                             title and icon — not required for the
                             launchers to work, just harmless to keep
Launch on Mac.command       macOS launcher (chrome-less window)
Launch on Windows.bat       Windows launcher (chrome-less window)
Launch on Linux.sh          Linux launcher (chrome-less window)
Spool User Manual.html      The illustrated user manual — start here
Spool User Manual.pdf       The same manual, for printing
User Guide.txt              The manual as plain text, without pictures
FEATURE_SUMMARY.md          Everything Spool does, at a glance
WHAT_SPOOL_IS.md            What Spool is, what it deliberately isn't, and why
CHANGELOG.md                Version history
BUGS_AND_ADJUSTMENTS.md     Testing checklist, known issues, findings, plans
HANDOFF_BRIEF.md            Notes for whoever develops Spool next
tools/                      Development-only test scripts (not needed to
                             run Spool — see tools/README.md)
spool-activity-log.jsonl    An empty example of the optional activity log

WINDOW SIZE
------------
The launchers ask for an 800×800 window, but your browser may remember
the size and position from last time instead. If Spool ever opens
taller than your screen or under a taskbar/panel, it shrinks itself to
fit, once, as it starts.
