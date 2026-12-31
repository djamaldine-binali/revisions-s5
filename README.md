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

A task with a `learn` label is a first pass on new material: the app shows it again as a short recall 1, 3 and 7 days later (3 random questions of the task's first quiz link, so put the one with options before a written one); a recall that falls on an exam or rest day moves to the next working day, and recalls stop at the subject's exam (the exam day that lists it in `subjects`).

## Sending a message
Put a text and a new `id` in `message.json`, then merge to `main`. The app reads the file when it opens, when it comes back to the front and every minute; it shows the message once, never in the middle of a question. The file is public.

With `askProgress` instead of `text`, the message has a button that sends her progress (ticked sessions, answers, stars) to the `revision-progress` function of the Supabase project of programme-12-semaines. Nothing is sent before she taps it.

`gifts` offers stars: add `{ "id": "2027-01-05", "title": "…", "reason": "…" }` to the list and leave the earlier ones, so a star sent while the app is closed still arrives. Gift stars open the `REWARDS` of `data.js`, counted since the first one: the reward stays hidden until then, and until it has a `name`. Its `photo` (cut out, in `rewards/`, also listed in the `SHELL` of `sw.js`) takes the place of the big star. Its ticket is claimed in real life. As long as an unlocked reward is unused, a pill next to the recall bell reminds her of it.

## Admin page

`admin.html` is for the person who gives the rewards: messages and gift stars, rewards and their photos, used tickets, devices, notifications. Its address is public but the database refuses everything to anyone who is not signed in with the admin account (`app_metadata.role = "admin"`). Tables and functions are in `supabase/` (project « Révisions »): `supabase db push --remote` and `supabase functions deploy device use-ticket --use-api` update it, `scripts/push-keys.mjs` made the keys of the notifications.

## Quizzes

`quizzes.js` holds one short exam per revision session, in the format of that subject's exam (`multi`, `single`, `english`, `truefalse`, `written`, see `FORMATS`). `written: [...]` adds one question to answer on paper at the end. `memo: true` marks a quiz that only helps to remember the course, for the subjects whose exam is an essay or a case. `#quiz/<id>` opens a part, `#quiz/<subject>` all the parts of a subject, `#quiz/<id>/3` three random questions. `#quiz/a-revoir` (or `#quiz/a-revoir-<subject>`) holds every question still to review (missed, or flagged with the « À revoir » button under the correction, then not yet answered right twice; a right answer in a retry straight after the quiz does not count), plus five basic ones from the same courses: those marked `base: true`, or any question of a `memo` quiz. A question is learnt after two right answers: right once, it is « à confirmer » and comes back before the learnt ones. Options are shuffled: in a `why`, name them as « C et D : … », only the letters before a colon follow.

Lessons to handle live in `labos/`, one file each (their shared parts are in `scenes.js` and `text.js`), listed in `labos/index.js`, opened with `#labo/<id>` and linked with `lab("id")` in `data.js` (its number and name come from `labName`). Each step describes its graph or table (`scene`), the gesture asked (`ask`), what « Montre-moi » does instead (`show`) and one or more `beats` of text shown afterwards; `labo.js` runs the steps and `labos/figure.js` draws and animates. A new file also goes in the `SHELL` list of `sw.js`. A lesson ends with its definitions, then its mini-exam, `#quiz/<lab id>`: the questions of the course's quiz marked with `lab: "<lab id>"`, so their answers count everywhere.

`exams.js` holds one mock exam (or more) per real exam, in its exact format and opened with the same `#quiz/<id>` links. An exam has `parts`, each drawing questions from its own list or from quizzes (`from`); without `parts`, it is the quiz of the same id, or the subject's full quiz. A written question can have a `context`, `steps`, a `plan` and a `model` answer, shown once the student has checked her paper.

`programme.js` holds « Ce qui tombe » (what each exam covers, key dates, the to-do list) and `trame.js` the TER oral script, split by speaker. What the user ticks (sessions done, to-do items, night mode) stays in the browser's `localStorage`.

The « Relier cet appareil » card of the Étoiles tab asks for access to the server. The device shows a code, the same as in the « Appareils » card of `admin.html`; once accepted there, it receives the stars, words and rewards of the server, and its tickets get a « Utiliser » button. Without a link, the app only reads `message.json` and the `REWARDS` of `data.js`.

The « Sauvegarde » card of the Étoiles tab writes the progress (sessions, to-do items, quiz answers, stars, gifts and rewards) to a JSON file and restores it. Anything new worth keeping goes in `saveBackup`, `isBackup` and `restoreBackup`.

## Regenerate the sheet images

```sh
pip install pymupdf
python3 scripts/build_docs.py "<path to the S5 course folder>"
```

The script rebuilds `docs/` from the source PDFs listed in `SOURCES` and writes `docs/pages.js` (page counts, ratios and a version stamp that busts caches).

## Deploy

GitHub Pages serves the `main` branch from the repository root. Every push to `main` is live a minute later.

## Credits

The subject drawings in `blots/` are plates I to VIII of Hermann Rorschach's *Psychodiagnostik* (1921), in the public domain, from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Normalized_Rorschach_blot_01.jpg), simplified and turned into ink masks.

No third-party font: titles use the system serif (New York on iPad), text the system sans-serif.
