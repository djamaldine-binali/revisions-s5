# Révisions S5

Small installable web app (PWA) with a day-by-day revision plan for a third-year psychology semester. Each session links to the matching revision sheet (shown as page images) or to the course page on AMeTICE.

No build step: plain HTML, CSS and ES modules.

## Run locally

```sh
python3 -m http.server 8765
```

Then open http://localhost:8765. ES modules and the service worker do not work from `file://`.

## Update the plan

Everything the planning shows lives in `data.js` (`PLAN`, one entry per day). Links are `doc("id", "label")` for a sheet of `DOCS`, `quiz("id", "label")` for a quiz, or an AMeTICE link built with `mod()` / `section()` / `course()`.

A task with a `learn` label is a first pass on new material: the app shows it again as a short recall 1, 3 and 7 days later (3 random questions of the task's quiz, or its sheet); a recall that falls on an exam or rest day moves to the next working day.

## Quizzes

`quizzes.js` holds one entry per part of a course, in the format of that subject's exam (`multi`, `single`, `english`, `truefalse`, `written`, see `FORMATS`). `#quiz/<id>` opens a part, `#quiz/<subject>` all the parts of a subject, `#quiz/<id>/3` three random questions.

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
