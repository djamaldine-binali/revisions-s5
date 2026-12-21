# Révisions S5

Static PWA (HTML, CSS, ES modules, no build), deployed on GitHub Pages from `main`.

## Commands
- Local server: `python3 -m http.server 8765` (modules and service worker need http).
- Sheet images: `python3 scripts/build_docs.py "<S5 folder>"` (PyMuPDF), rewrites `docs/`.

## Rules
- The repository is public: never commit a student's, classmate's or supervisor's name, nor any document downloaded from AMeTICE. Teacher material is only linked to on AMeTICE.
- TER documents with names go through the redacted copies in `Examens et planning/_source/app-sans-noms/` of the course folder; check the text for names before regenerating.
- Mock exams and mini-exams follow the past papers of the last three years (else the most recent one): same structure, same way of asking, same grading. A past paper that matches this year's course exactly is copied in full, even though the repository is public (the user's choice, 21/12/2026); otherwise the question is written from the course content in the same way. Each answer gives its source (slide, CM).
- The plan lives only in `data.js`; dates are `YYYY-MM-DD` keys in local time, never millisecond arithmetic.
- Interface in French with "tu"; code and commits in English.
- `sw.js` is network first on purpose: a new plan must show up as soon as the tablet is online.
