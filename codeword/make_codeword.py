#!/usr/bin/env python3
"""Generate a daily Codeword puzzle.

Usage: python3 make_codeword.py [--date YYYY-MM-DD] [--out DIR]

Writes five files to DIR (default ./out):
  codeword-DATE.html        interactive page (from template.html)
  codeword-DATE-print.html  printable sheet, puzzle on page 1, solution on page 2
  codeword-DATE-email.html  the puzzle as an email body (pass --url for the play link)
  codeword-DATE-solution-email.html  the solution as a separate email body
  codeword-DATE.pdf         the printable sheet rendered by headless Chromium

The same date always produces the same puzzle.
"""
import argparse, datetime, html, json, os, random, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
N = 13
ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

# Everyday words only, so every answer is fair. Rare letters (J Q X Z V K) are
# deliberately well covered so every grid can use all 26 letters.
WORDS = sorted(set("""
JAZZ QUIZ ZEBRA OXYGEN JUMBO QUAKE VEXED WALTZ JOKER BLAZE FROZEN KNIGHT SQUAWK JIGSAW QUARTZ
ZIPPER BANJO JOURNEY QUEEN QUILT VIXEN EXOTIC JACKET JUNGLE PUZZLE WIZARD QUIVER SPHINX BOXER
FJORD KAYAK MAJOR ENJOY OBJECT PROJECT SUBJECT EQUIP SQUID LIQUID OPAQUE UNIQUE JUICE JELLY
JEWEL JOKE JUMP JUST JOIN JOLLY JUDGE JURY RAJAH PAJAMAS INJURY MAJESTY JAVELIN JOGGER
QUICK QUIET QUOTE QUEST QUEUE QUOTA QUAINT QUALITY QUARTER SQUARE SQUASH SQUEAK EQUAL AQUA
SEQUEL TORQUE PLAQUE CLIQUE BANQUET LIQUOR SQUIRREL
ZONE ZERO ZINC ZOOM DOZEN FUZZY DIZZY FIZZ BUZZ HAZEL GAZE MAZE PRIZE SIZE GLAZE BRONZE
BLIZZARD GIZMO WIZARD LIZARD OZONE COZY CRAZY LAZY HAZY BREEZE FREEZE SNEEZE SQUEEZE ZIGZAG
TOPAZ PLAZA PIZZA ZEST ZEAL SEIZE BAZAAR HORIZON AMAZE DAZZLE PUZZLED
GLOVE VELVET VOYAGE WAVE VIVID PIXEL AXE OXEN TAXI WAX FOX BOX MIX SIX FLAX SYNTAX
VASE VEST VAN VINE VOTE VOICE VALVE VISIT VIOLET VAPOUR SEVEN SEVERE NOVEL OVEN COVER
CLEVER LEVER RAVEN HAVEN DIVER RIVER SILVER SHIVER LIVELY VIVID GRAVY NAVY IVORY OLIVE
EXIT EXAM EXTRA EXPERT EXCUSE EXHALE EXPAND EXPLORE TEXT NEXT VEXED BOXING MAXIMUM SAXOPHONE
WAXY FOXGLOVE JUKEBOX TOXIC TUXEDO OXIDE
KITE KNOT KNEE KNOCK KETTLE KITTEN KNEEL KIOSK KAYAK KHAKI KIWI KELP KERNEL KEYBOARD
ANCHOR ORBIT CANDLE MARBLE PLANET STONE TIGER LEMON MELON ONION PIANO RADIO SALAD
GARDEN WINDOW MIRROR COPPER GOLDEN CASTLE DRAGON FOREST ISLAND MEADOW HARBOR
VALLEY CANYON DESERT TUNDRA GLACIER COMET ROCKET ENGINE MOTOR WHEEL TRAIN TRUCK HONEY
BREAD CHEESE BUTTER SUGAR PEPPER GINGER NUTMEG CLOVE THYME BASIL MINT SAGE GRAPE
MANGO PEACH PLUM CHERRY BERRY APPLE LIME FIG DATE NUT SEED ROOT LEAF STEM BARK
CLOUD STORM THUNDER RAIN SNOW FROST GUST HAIL MIST FOG SUN MOON STAR SKY
ACORN BADGER BEAVER CAMEL DONKEY EAGLE FALCON GOOSE HERON IGUANA JACKAL KOALA LLAMA
MONKEY NEWT OTTER PARROT RABBIT SALMON TURTLE WALRUS YAK LYNX MOOSE HYENA SHARK
WHALE PENGUIN OSTRICH PELICAN LOBSTER OYSTER CRAB SNAIL SLOTH VIPER COBRA FERRET
GUITAR VIOLIN CELLO FLUTE HARP DRUM TUBA BUGLE CHORD RHYTHM MELODY TEMPO VERSE LYRIC
CHAIR TABLE SOFA BENCH STOOL SHELF DRAWER CARPET PILLOW BLANKET LANTERN TEAPOT
HAMMER WRENCH CHISEL SHOVEL LADDER BUCKET BASKET BOTTLE JAR CUP BOWL PLATE FORK KNIFE SPOON
MAGIC RIDDLE MYSTERY SECRET CIPHER SIGNAL CODE WORD LETTER NUMBER CLUE ANSWER
HELMET SHIELD SWORD ARROW BOW KINGDOM PALACE THRONE CROWN EMERALD
RUBY PEARL AMBER OPAL JADE CRYSTAL SATIN WOOL LINEN COTTON
PHOTO GRAPH SPHERE DOLPHIN TROPHY ELEPHANT ALPHABET GHOST WHISTLE WHISPER HUMBLE THIMBLE
BICYCLE CANOE YACHT BRIDGE TUNNEL STREET AVENUE MARKET OFFICE SCHOOL LIBRARY MUSEUM
WINTER SUMMER AUTUMN SPRING MORNING EVENING MIDNIGHT HOLIDAY BIRTHDAY PICNIC
""".split()))


def build(rnd):
    g = [[None] * N for _ in range(N)]
    placed, used = [], set()

    def fits(w, r, c, d):
        dr, dc = (0, 1) if d == "A" else (1, 0)
        er, ec = r + dr * (len(w) - 1), c + dc * (len(w) - 1)
        if r < 0 or c < 0 or er >= N or ec >= N:
            return -1
        for rr, cc in ((r - dr, c - dc), (er + dr, ec + dc)):
            if 0 <= rr < N and 0 <= cc < N and g[rr][cc]:
                return -1
        cross = 0
        for i, ch in enumerate(w):
            rr, cc = r + dr * i, c + dc * i
            if g[rr][cc]:
                if g[rr][cc] != ch:
                    return -1
                cross += 1
            else:
                for s in (-1, 1):
                    pr, pc = rr + dc * s, cc + dr * s
                    if 0 <= pr < N and 0 <= pc < N and g[pr][pc]:
                        return -1
        return -1 if cross == len(w) else cross

    def put(w, r, c, d):
        dr, dc = (0, 1) if d == "A" else (1, 0)
        for i, ch in enumerate(w):
            g[r + dr * i][c + dc * i] = ch
        placed.append((w, r, c, d))
        used.add(w)

    first = rnd.choice([w for w in WORDS if len(w) >= 7])
    put(first, N // 2, (N - len(first)) // 2, "A")
    while True:
        missing = set(ALPHABET) - {ch for row in g for ch in row if ch}
        pool = WORDS[:]
        rnd.shuffle(pool)
        cands = []
        for w in pool:
            if w in used:
                continue
            for d in "AD":
                dr, dc = (0, 1) if d == "A" else (1, 0)
                for r in range(N):
                    for c in range(N):
                        if not g[r][c]:
                            continue
                        for i, ch in enumerate(w):
                            if ch != g[r][c]:
                                continue
                            sr, sc = r - dr * i, c - dc * i
                            x = fits(w, sr, sc, d)
                            if x > 0:
                                score = x * 3 + len(set(w) & missing) * 5 + len(w) * 0.5 + rnd.random()
                                cands.append((score, w, sr, sc, d))
            if len(cands) > 60:
                break
        if not cands:
            break
        cands.sort(reverse=True)
        put(*cands[0][1:])
    grid = ["".join(ch or "." for ch in row) for row in g]
    return grid, placed


def make(date):
    rnd = random.Random(f"codeword-{date.isoformat()}")
    best = None
    for _ in range(400):
        grid, placed = build(rnd)
        letters = set("".join(grid)) - {"."}
        fill = sum(ch != "." for row in grid for ch in row)
        key = (len(letters), fill)
        if best is None or key > best[0]:
            best = (key, grid, placed)
        if len(letters) == 26 and fill >= 95:
            break
    (nletters, fill), grid, placed = best
    if nletters != 26:
        sys.exit(f"could not fit all 26 letters for {date} (best {nletters})")
    letters = list(ALPHABET)
    rnd.shuffle(letters)
    key = {ch: i + 1 for i, ch in enumerate(letters)}
    # Three starter letters, drawn from mid-frequency letters so they help without giving it away.
    counts = {ch: "".join(grid).count(ch) for ch in ALPHABET}
    ranked = sorted(ALPHABET, key=lambda ch: counts[ch])
    given = sorted(rnd.sample(ranked[6:20], 3), key=lambda ch: key[ch])
    return grid, key, given, sorted(w[0] for w in placed)


def check_grid(grid, words):
    runs = [x for row in grid for x in row.split(".") if len(x) > 1]
    runs += [x for c in range(N) for x in "".join(r[c] for r in grid).split(".") if len(x) > 1]
    bad = [x for x in runs if x not in words]
    if bad:
        sys.exit(f"grid formed non-words: {bad}")


def given_text(given):
    return "Three are given to start: {}, {} and {}.".format(*given)


def interactive_html(date, grid, key, given):
    s = open(os.path.join(HERE, "template.html")).read()
    return (s.replace("__DATE_LONG__", html.escape(date.strftime("%-d %b %Y")))
             .replace("__GIVEN_TEXT__", given_text(given))
             .replace("__GRID__", json.dumps(grid))
             .replace("__KEY__", json.dumps(key))
             .replace("__GIVEN__", json.dumps(given))
             .replace("__DATE__", date.isoformat()))


def grid_table(grid, key, show):
    rows = []
    for row in grid:
        tds = []
        for ch in row:
            if ch == ".":
                tds.append('<td class="b"></td>')
            else:
                letter = ch if (show is True or ch in show) else ""
                cls = ' class="g"' if show is not True and ch in show else ""
                tds.append(f'<td{cls}><span class="n">{key[ch]}</span><span class="l">{letter}</span></td>')
        rows.append("<tr>" + "".join(tds) + "</tr>")
    return '<table class="grid">' + "".join(rows) + "</table>"


def key_table(key, show):
    inv = {n: ch for ch, n in key.items()}
    out = []
    for half in (range(1, 14), range(14, 27)):
        out.append("<tr>" + "".join(f'<th>{n}</th>' for n in half) + "</tr>")
        out.append("<tr>" + "".join(
            f'<td{" class=g" if show is not True and inv[n] in show else ""}>'
            f'{inv[n] if show is True or inv[n] in show else ""}</td>' for n in half) + "</tr>")
    return '<table class="key">' + "".join(out) + "</table>"


PRINT_CSS = """
@page { size: 210mm 279mm; margin: 12mm 14mm; } /* fits both A4 and US Letter without scaling */
* { box-sizing: border-box; }
body { margin: 0; font-family: "Atkinson Hyperlegible", Arial, sans-serif; color: #111; }
.page { height: 254mm; display: flex; flex-direction: column; gap: 5mm; page-break-after: always; }
.page:last-child { page-break-after: auto; }
header { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 0.6mm solid #111; padding-bottom: 2mm; }
h1 { font-family: "Chivo", Arial, sans-serif; font-weight: 900; font-size: 22pt; margin: 0; letter-spacing: -0.02em; }
.date { font-family: "JetBrains Mono", monospace; font-size: 10pt; }
p { margin: 0; font-size: 10pt; line-height: 1.4; }
table { border-collapse: collapse; }
.grid { --c: 12.2mm; margin: 0 auto; table-layout: fixed; }
.grid td { width: var(--c); height: var(--c); min-width: var(--c); padding: 0; line-height: 1; border: 0.3mm solid #111; position: relative; text-align: center; vertical-align: middle; }
.grid td.b { background: #111; }
.grid td.g { background: #e4e4e4; }
.grid .n { position: absolute; top: 0.4mm; left: 0.7mm; font-family: "JetBrains Mono", monospace; font-size: 6.5pt; }
.grid .l { font-family: "Chivo", Arial, sans-serif; font-weight: 800; font-size: 15pt; }
.key { width: 100%; table-layout: fixed; }
.key th { font-family: "JetBrains Mono", monospace; font-weight: 500; font-size: 7.5pt; border: 0.3mm solid #111; border-bottom: 0; padding: 0.5mm 0; }
.key td { border: 0.3mm solid #111; border-top: 0.15mm dotted #888; height: 9mm; text-align: center; font-family: "Chivo", Arial, sans-serif; font-weight: 800; font-size: 13pt; }
.key td.g { background: #e4e4e4; }
.key tr:nth-child(3) th { border-top: 0.3mm solid #111; }
.alpha { display: flex; justify-content: space-between; font-family: "Chivo", Arial, sans-serif; font-weight: 800; font-size: 13pt; letter-spacing: 0.04em; }
.label { font-family: "JetBrains Mono", monospace; font-size: 7.5pt; letter-spacing: 0.12em; text-transform: uppercase; color: #444; margin-bottom: 1.5mm; }
.sol .grid { --c: 8.4mm; }
.sol .grid .l { font-size: 10pt; }
.sol .grid .n { font-size: 5pt; }
.words { columns: 4; font-size: 9pt; font-family: "JetBrains Mono", monospace; line-height: 1.5; }
"""


def print_html(date, grid, key, given, words):
    long = date.strftime("%A %-d %B %Y")
    fonts = ('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Chivo:wght@800;900'
             '&family=Atkinson+Hyperlegible&family=JetBrains+Mono:wght@500&display=swap">')
    return f"""<!doctype html><html><head><meta charset="utf-8"><title>Codeword {date.isoformat()}</title>{fonts}
<style>{PRINT_CSS}</style></head><body>
<section class="page">
  <header><h1>Codeword</h1><span class="date">{long}</span></header>
  <p>Every number stands for a different letter, and all 26 letters appear in the grid. {given_text(given)}
  Fill each letter into every square with the same number, and use the key to keep track. Cross off letters below as you place them.</p>
  {grid_table(grid, key, set(given))}
  <div><div class="label">Key</div>{key_table(key, set(given))}</div>
  <div class="alpha">{"".join(f"<span>{c}</span>" for c in ALPHABET)}</div>
</section>
<section class="page sol">
  <header><h1>Solution</h1><span class="date">{long}</span></header>
  {grid_table(grid, key, True)}
  <div><div class="label">Key</div>{key_table(key, True)}</div>
  <div><div class="label">Words in the grid</div><div class="words">{"<br>".join(words)}</div></div>
</section>
</body></html>"""


def email_html(date, grid, key, given, words, url, solution=False):
    """Printable puzzle for an email body. Gmail drops <style> blocks, so this uses only
    old-style table attributes (border, bgcolor, width, height), which every mail client keeps."""
    def cells(show, size):
        # Sizes go on the first row (column widths) and first column (row heights) only, to keep it small.
        rows = []
        for r, row in enumerate(grid):
            tds = []
            for c, ch in enumerate(row):
                dim = (f' width="{size}"' if r == 0 else "") + (f' height="{size}"' if c == 0 else "")
                if ch == ".":
                    tds.append(f'<td{dim} bgcolor="#111111"></td>')
                else:
                    letter = ch if (show is True or ch in show) else ""
                    bg = ' bgcolor="#dddddd"' if show is not True and ch in show else ""
                    tds.append(f'<td{dim}{bg}><font size="1">{key[ch]}</font><br><b>{letter}</b></td>')
            rows.append('<tr valign="top">' + "".join(tds) + "</tr>")
        return ('<table border="1" cellspacing="0" cellpadding="1" bordercolor="#111111" '
                'style="border-collapse:collapse">' + "".join(rows) + "</table>")
    inv = {n: ch for ch, n in key.items()}

    def keyrows():
        out = []
        for half in (range(1, 14), range(14, 27)):
            out.append("<tr>" + "".join(f'<td width="30" align="center"><font size="1">{n}</font></td>' for n in half) + "</tr>")
            out.append("<tr>" + "".join(
                f'<td height="26" align="center"{" bgcolor=#dddddd" if inv[n] in given else ""}>'
                f'<b>{inv[n] if inv[n] in given else "&nbsp;"}</b></td>' for n in half) + "</tr>")
        return ('<table border="1" cellspacing="0" cellpadding="1" bordercolor="#111111" '
                'style="border-collapse:collapse">' + "".join(out) + "</table>")
    long = date.strftime("%A %-d %B %Y")
    if solution:
        return f"""<div style="font-family:Arial,sans-serif;color:#111111;max-width:600px">
<h2 style="margin:0">Codeword solution</h2><p><b>{long}</b></p>
{cells(True, 30)}
<p><b>Words in the grid:</b> {", ".join(words)}</p>
</div>"""
    return f"""<div style="font-family:Arial,sans-serif;color:#111111;max-width:600px">
<h2 style="margin:0">Codeword</h2><p><b>{long}</b></p>
<p>Every number stands for a different letter, and all 26 letters appear in the grid. {given_text(given)}
Fill each letter into every square with the same number. Print this email to solve on paper, or <a href="{url}">play it online</a>.
The solution comes in a separate email.</p>
<p><i>Printing tip: turn on "Background graphics" in the print settings so the black squares print.</i></p>
{cells(set(given), 30)}
<p><b>Key</b></p>{keyrows()}
<p><b>Letters:</b> {" ".join(ALPHABET)}</p>
</div>"""


def find_chromium():
    for c in ("/opt/pw-browsers/chromium", shutil.which("chromium"), shutil.which("chromium-browser"),
              shutil.which("google-chrome")):
        if c and os.path.exists(c):
            return c
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--date", default=datetime.date.today().isoformat())
    ap.add_argument("--out", default=os.path.join(HERE, "out"))
    ap.add_argument("--url", default="", help="artifact link to put in the email version")
    a = ap.parse_args()
    date = datetime.date.fromisoformat(a.date)
    os.makedirs(a.out, exist_ok=True)
    grid, key, given, words = make(date)
    check_grid(grid, set(WORDS))
    base = os.path.join(a.out, f"codeword-{date.isoformat()}")
    open(base + ".html", "w").write(interactive_html(date, grid, key, given))
    open(base + "-print.html", "w").write(print_html(date, grid, key, given, words))
    open(base + "-email.html", "w").write(email_html(date, grid, key, given, words, a.url or "#"))
    open(base + "-solution-email.html", "w").write(email_html(date, grid, key, given, words, a.url, solution=True))
    chrome = find_chromium()
    if not chrome:
        sys.exit("no Chromium found; the printable HTML was written but no PDF")
    subprocess.run([chrome, "--headless", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer",
                    "--virtual-time-budget=5000", f"--print-to-pdf={base}.pdf",
                    "file://" + os.path.abspath(base + "-print.html")],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(json.dumps({"date": date.isoformat(), "given": given, "words": len(words),
                      "files": [base + ".html", base + "-print.html", base + "-email.html", base + "-solution-email.html", base + ".pdf"]}))


if __name__ == "__main__":
    main()
