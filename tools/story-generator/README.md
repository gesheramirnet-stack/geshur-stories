# Story generator (Geshur Amirnet daily stories)

Renders the two daily Instagram stories (1080x1920 JPG) in the brand style:
`dayNN-1.jpg` = question, `dayNN-2.jpg` = answer. Day numbers above 99 use three digits.

Pattern: odd days = word of the day (3 Hebrew meanings, one look-alike trap, example + Hebrew
translation, tip from Pokey); even days = sentence completion with 4 options (about 2 of every 7
are restatement questions). Vary the position of the correct answer. Never repeat anything in used.md.

## Usage
1. Write a batch file in `content/` (see `content/days15-28.json` for the schema; `**bold**` is supported
   in example_en, example_he, tip and why; `___` marks the blank in completion questions).
2. `node render.js content/<file>.json out` (needs Playwright + Chromium; fonts are bundled in `fonts/`).
3. Any line starting with `OVERFLOW` means text does not fit: shorten it and render again.
4. Look at every image, then copy `out/day*.jpg` to the repo root, update used.md, commit and push.

Note: this generator was rebuilt on 2026-12-18 to match days 1-14 (the original was never committed).
