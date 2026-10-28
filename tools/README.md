# Spool — test tools

Development-only. **Nothing in here is needed to run Spool** — the app
is still the one `spool.html`, no build step. These scripts drive the
real `spool.html` in a headless Chromium, with real audio files loaded
through the real folder input, so changes can be checked by actually
running the app rather than only reading the code. (See "Testing
status" in `HANDOFF_BRIEF.md` for why that matters on this project.)

## What's here

| File | What it does |
|---|---|
| `make-test-audio.sh` | Generates the test audio into `fixtures/` (git-ignored): a 14-track tagged FLAC album with a cover, a tagged FLAC with embedded art plus a tagged MP3, and a −18 dBFS calibration tone. |
| `run-checks.js` | The main check run: tags, Standard regression against a baseline commit, Retro look behaviour, VU window and inline VU, calibration, and screenshots. Prints PASS/FAIL per check; exits non-zero on any failure. |
| `build-manual.js` | Builds the illustrated user manual: takes fresh screenshots of `spool.html` playing a generated demo album (numbered callouts drawn on), embeds them and Spool's fonts into `manual/manual.src.html`, and writes `Spool User Manual.html` (self-contained) and `Spool User Manual.pdf` to the repository root. `--no-shots` rebuilds from the last screenshots. |
| `frame-timing.js` | Frame intervals and per-second script/layout/style cost while playing, in Standard, Retro + LED and Retro + VU — a guard against another v1.3-style meter stall. |

Output (baseline copy, screenshots) goes to `out/`, also git-ignored.

## Setup (once)

Needs **Node.js** (18+), **ffmpeg** (with libmp3lame) and **Playwright**
with its Chromium:

```sh
npm install -g playwright
npx playwright install chromium
```

Run the scripts with Node able to find the global Playwright:

```sh
export NODE_PATH="$(npm root -g)"
```

(In a Claude Code cloud session, Playwright and Chromium are already
installed — only the `NODE_PATH` line is needed.)

## Running

From the repository root:

```sh
tools/make-test-audio.sh                          # once, or after deleting fixtures/
node tools/run-checks.js                          # Standard compared against HEAD
node tools/run-checks.js --baseline v1.4.1        # ...or against any commit/tag
node tools/run-checks.js --no-shots               # skip the screenshot pass
node tools/frame-timing.js 10                     # seconds of playback per mode
node tools/build-manual.js                        # rebuild the user manual (after any visible change)
```

**Choosing the baseline.** The Standard regression compares the
working copy of `spool.html` against the same file at `--baseline`
(default `HEAD`). Before committing, the default checks your
uncommitted changes. After committing, `HEAD` is the change itself,
so pass the previous release instead (e.g. `--baseline HEAD~1`, or a
tag). It requires everything below the header to be pixel-identical,
and the header the same height idle and with a track playing — so a
change that's *meant* to alter Standard will fail it, by design; check
the screenshots and decide.

## What it can't tell you

No real audio output, no real display, no real OS window behaviour,
and headless frame timing is only a guide. A green run means the app
behaves as designed in Chromium — real listening on real hardware is
still the final word.

## Adding checks

`run-checks.js` is plain Playwright. The helpers at the top
(`open(browser, url, [w, h], localStorageSeed)`, `load(page, folder)`,
`ok(condition, message)`) cover most needs: seed `localStorage` to
start in a given look/theme, load a fixture folder, drive the page,
assert. When a release adds a feature, add its checks here in the same
commit.
