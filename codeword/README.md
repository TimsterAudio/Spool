# Daily Codeword

`make_codeword.py` builds a 13×13 codeword puzzle that uses all 26 letters.
The puzzle is seeded by date, so the same date always gives the same puzzle.

```
python3 make_codeword.py --date 2026-10-12 --out out
```

It writes three files to `out/`:

- `codeword-DATE.html`: the playable page, built from `template.html`
- `codeword-DATE-print.html`: the printable sheet
- `codeword-DATE.pdf`: the printable sheet as a PDF, with the puzzle on page 1
  and the solution on page 2. The page size is 210 × 279 mm, so it prints on
  both A4 and US Letter without scaling.

Making the PDF needs Chromium. The script looks in `/opt/pw-browsers/chromium`
and then on the `PATH`.

## Daily email

A Claude Code Routine named "Daily Codeword" runs at 6:46am Sydney time every
day. It builds that day's puzzle, publishes it as an artifact with the PDF
attached, and emails the account owner the link. The Routine's own instructions
hold a copy of `make_codeword.py` and `template.html`, because a scheduled run
can't clone this repo. If you change either file, update the Routine too.
