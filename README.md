# Révisions S5

Small installable web app (PWA) with a day-by-day revision plan for a third-year psychology semester. Each session links to the matching revision sheet (shown as page images) or to the course page on AMeTICE.

No build step: plain HTML, CSS and ES modules.

## Run locally

```sh
python3 -m http.server 8765
```

Then open http://localhost:8765. ES modules and the service worker do not work from `file://`.

## Update the plan

Everything the planning shows lives in `data.js` (`PLAN`, one entry per day). Links are either `doc("id", "label")` for a sheet of `DOCS`, or an AMeTICE link built with `mod()` / `section()`.

## Regenerate the sheet images

```sh
pip install pymupdf
python3 scripts/build_docs.py "<path to the S5 course folder>"
```

The script rebuilds `docs/` from the source PDFs listed in `SOURCES` and writes `docs/pages.js` (page counts, ratios and a version stamp that busts caches).

## Deploy

GitHub Pages serves the `main` branch from the repository root. Every push to `main` is live a minute later.

## Credits

Font: Patrick Hand by Patrick Wagesreiter, SIL Open Font License 1.1 (`fonts/OFL-patrick-hand.txt`).
