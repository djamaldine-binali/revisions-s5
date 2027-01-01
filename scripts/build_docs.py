"""Turn the revision-sheet PDFs into page images for the app.

Usage: python3 scripts/build_docs.py <path to the S5 course folder>

Requires PyMuPDF (pip install pymupdf). Writes docs/<id>/<n>.jpg, docs/pages.js, docs/files.json
and docs/glossary.js (the glossary of each sheet in GLOSSARY_DOCS, and where its words sit on the pages).
Every line of MASK_FILE (kept in the course folder, out of this public repository)
is blanked out of the pages before they are rendered.
"""

import html
import json
import re
import shutil
import sys
import time
import unicodedata
from pathlib import Path

import fitz

FICHES = "Résumés/Fiches de révision - {}.pdf"

# id -> (PDF relative to the S5 folder, first page, last page); None = whole file
SOURCES = {
    "sta-cm1": ("Statistiques/" + FICHES.format("Statistiques"), 1, 14),
    "sta-cm2": ("Statistiques/" + FICHES.format("Statistiques"), 15, 30),
    "sta-cm3": ("Statistiques/" + FICHES.format("Statistiques"), 31, 44),
    "sta-cm4": ("Statistiques/" + FICHES.format("Statistiques"), 45, 55),
    "sta-cm5": ("Statistiques/" + FICHES.format("Statistiques"), 57, 71),
    "sta-dossier": ("Statistiques/Résumés/Fiche dossier - Statistiques.pdf", None, None),
    "cli-cm1": ("Clinique A/" + FICHES.format("Clinique A"), 1, 5),
    "cli-td1": ("Clinique A/" + FICHES.format("Clinique A"), 7, 10),
    "cli-cm2": ("Clinique A/" + FICHES.format("Clinique A"), 11, 16),
    "cli-cm3": ("Clinique A/" + FICHES.format("Clinique A"), 17, 23),
    "cli-textes": ("Clinique A/" + FICHES.format("Clinique A"), 39, 42),
    "neu-cm1": ("Neurosciences 5/" + FICHES.format("Neurosciences 5"), 1, 7),
    "neu-cm2": ("Neurosciences 5/" + FICHES.format("Neurosciences 5"), 9, 14),
    "neu-cm3": ("Neurosciences 5/" + FICHES.format("Neurosciences 5"), 15, 20),
    "neu-vid1": ("Neurosciences 5/" + FICHES.format("Neurosciences 5"), 21, 24),
    "neu-vid2": ("Neurosciences 5/" + FICHES.format("Neurosciences 5"), 25, 30),
    "mep-cm1": ("MEP/" + FICHES.format("MEP"), 1, 6),
    "mep-cm2": ("MEP/" + FICHES.format("MEP"), 7, 13),
    "mep-cm3": ("MEP/" + FICHES.format("MEP"), 15, 21),
    "mep-cm4": ("MEP/" + FICHES.format("MEP"), 23, 29),
    "mep-partie2": ("MEP/" + FICHES.format("MEP"), 31, 37),
    "soc-ch1": ("Sociale A/" + FICHES.format("Sociale A"), 1, 7),
    "soc-ch2": ("Sociale A/" + FICHES.format("Sociale A"), 9, 14),
    "soc-td1": ("Sociale A/" + FICHES.format("Sociale A"), 15, 16),
    "soc-cm3": ("Sociale A/" + FICHES.format("Sociale A"), 17, 22),
    "ppo-cm1": ("Sociale PPO/" + FICHES.format("Sociale PPO"), 1, 8),
    "ppo-cm2": ("Sociale PPO/" + FICHES.format("Sociale PPO"), 9, 14),
    "ppo-cm3": ("Sociale PPO/" + FICHES.format("Sociale PPO"), 15, 21),
    "ppo-td11": ("Sociale PPO/" + FICHES.format("Sociale PPO"), 23, 28),
    "ppo-mots": ("Sociale PPO/Résumés/Mots pour rédiger - Sociale PPO.pdf", None, None),
    # the lexique page (4) is the teacher's own list, so it stays out of this public repository
    "ang-td1": ("Anglais/" + FICHES.format("Anglais"), 1, 3),
    "ang-cm12": ("Anglais/" + FICHES.format("Anglais"), 5, 6),
    "ang-cm34": ("Anglais/" + FICHES.format("Anglais"), 7, 8),
    "ang-cm5": ("Anglais/" + FICHES.format("Anglais"), 9, 10),
    # copy with the students' and supervisor's names redacted
    "ter-diapo": ("Examens et planning/_source/app-sans-noms/TER - diaporama de l'oral 12-12 (sans noms).pdf", None, None),
}

MASK_FILE = "Examens et planning/_source/app-sans-noms/a-masquer.txt"

# Sheets rewritten with a full glossary: its words become tappable in the app
GLOSSARY_DOCS = {"cli-cm1", "cli-td1", "cli-cm2", "cli-cm3", "cli-textes", "soc-ch2", "neu-cm2", "neu-cm3", "ppo-cm1", "ppo-cm2", "neu-vid1", "neu-vid2", "soc-cm3", "ppo-cm3", "ppo-td11", "sta-cm1", "sta-cm2", "sta-cm3", "sta-cm4", "sta-cm5", "mep-cm1", "mep-cm2", "mep-cm3", "mep-cm4", "mep-partie2", "neu-cm1", "soc-ch1"}
# header and footer bands, left out so the running titles are not tappable
MARGIN = 0.035
ELISION = re.compile(r"^((l|d|qu|j|n|s|c|m|t)')+")

TARGET_WIDTH = 1600
JPEG_QUALITY = 72


def sheet_sections(pdf_path: Path) -> list[str]:
    """The <section class="sheet"> blocks of the sheet's HTML source, one per PDF page."""
    source = pdf_path.parent / "_source" / (pdf_path.stem + ".html")
    text = source.read_text(encoding="utf-8")
    return re.findall(r'^<section class="sheet[^>]*>.*?^</section>', text, flags=re.M | re.S)


def plain(fragment: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", fragment))).strip()


def glossary_entries(sections: list[str]) -> list[dict]:
    entries = []
    for section in sections:
        for block in re.findall(r'<div class="lexlist"[^>]*>(.*?)</div>', section, flags=re.S):
            for item in re.findall(r"<p>(.*?)</p>", block, flags=re.S):
                text = plain(item)
                title, _, definition = text.partition(" — ")
                # "Délire exclusif, ou mélancolie" is one entry with two words to find
                keys = [key.strip() for bold in re.findall(r"<b>(.*?)</b>", item, flags=re.S) for key in plain(bold).split(", ou ")]
                entries.append({"term": title, "text": definition, "keys": keys})
    return entries


def normalize(word: str) -> str:
    word = unicodedata.normalize("NFC", word).replace("’", "'").lower()
    return ELISION.sub("", word).strip("«»()[]{},.;:!?…\"“”'")


def variants(token: str) -> set[str]:
    forms = {token, token + "s", token + "x", token + "e", token + "es"}
    if token.endswith(("s", "x")):
        forms.add(token[:-1])
    # écart-type, écarts-types
    if "-" in token:
        forms.add(token.replace("-", "s-") + "s")
    # adjectives from a glossary word: phénoménologie, phénoménologique; normatif, normative; multidimensionnel, multidimensionnelle
    if token.endswith("ie"):
        forms.update({token[:-2] + "ique", token[:-2] + "iques"})
    if token.endswith("if"):
        forms.update({token[:-1] + "ve", token[:-1] + "ves"})
    if token.endswith("el"):
        forms.update({token + "le", token + "les"})
    return forms


def glossary_spots(page, entries: list[dict]) -> list[list[float]]:
    """Rectangles (as fractions of the page) of every glossary word on the page, with its entry index."""
    width, height = page.rect.width, page.rect.height
    words = []
    # the faux bold draws each word twice, slightly apart, sometimes without its l': keep one
    for w in page.get_text("words"):
        if w[1] <= height * MARGIN or w[3] >= height * (1 - MARGIN):
            continue
        # a lone « or l' carries no letter; the PDF may also split "l'émergence" in one copy and not the other
        if not normalize(w[4]):
            continue
        cx, cy = (w[0] + w[2]) / 2, (w[1] + w[3]) / 2
        reach = (w[3] - w[1]) / 3
        if any(normalize(k[4]) == normalize(w[4]) and abs((k[0] + k[2]) / 2 - cx) < reach and abs((k[1] + k[3]) / 2 - cy) < reach for k in words):
            continue
        words.append(w)
    norms = [normalize(w[4]) for w in words]
    keys = []
    for index, entry in enumerate(entries):
        for key in entry["keys"]:
            tokens = [normalize(part) for part in key.split() if normalize(part)]
            # short words like "Moi" only match with their capital, or "moins" would light up
            keys.append((tokens, index, key if len(key) <= 3 else None))
    keys.sort(key=lambda item: (-len(item[0]), -sum(map(len, item[0]))))
    used = set()
    spots = []
    for start in range(len(words)):
        for tokens, index, exact in keys:
            span = range(start, start + len(tokens))
            if span.stop > len(words) or any(i in used for i in span):
                continue
            if exact and ELISION.sub("", words[start][4].replace("’", "'")).strip("«»(),.;:!?") != exact:
                continue
            if all(norms[i] in variants(token) for i, token in zip(span, tokens)):
                used.update(span)
                lines = {}
                for i in span:
                    lines.setdefault((words[i][5], words[i][6]), []).append(words[i])
                for line in lines.values():
                    x0, y0 = min(w[0] for w in line), min(w[1] for w in line)
                    x1, y1 = max(w[2] for w in line), max(w[3] for w in line)
                    spots.append([round(x0 / width, 4), round(y0 / height, 4), round((x1 - x0) / width, 4), round((y1 - y0) / height, 4), index])
                break
    # bold words are drawn twice further apart: drop a spot that mostly covers one already kept
    kept = []
    for spot in spots:
        x, y, w, h, index = spot
        if not any(k[4] == index and min(x + w, k[0] + k[2]) - max(x, k[0]) > 0.5 * w and min(y + h, k[1] + k[3]) - max(y, k[1]) > 0.5 * h for k in kept):
            kept.append(spot)
    return kept


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    s5 = Path(sys.argv[1])
    out = Path(__file__).resolve().parent.parent / "docs"
    if out.exists():
        shutil.rmtree(out)

    mask_path = s5 / MASK_FILE
    masked = []
    if mask_path.exists():
        masked = [line.strip() for line in mask_path.read_text(encoding="utf-8").splitlines() if line.strip()]

    pages = {}
    glossary = {}
    for doc_id, (relative, first, last) in SOURCES.items():
        pdf = fitz.open(s5 / relative)
        first = first or 1
        last = last or pdf.page_count
        entries = []
        if doc_id in GLOSSARY_DOCS:
            sections = sheet_sections(s5 / relative)
            if len(sections) != pdf.page_count:
                sys.exit(f"{doc_id}: {len(sections)} sheets in the HTML source but {pdf.page_count} PDF pages")
            entries = glossary_entries(sections[first - 1:last])
            glossary[doc_id] = {"entries": [{"term": e["term"], "text": e["text"]} for e in entries], "pages": []}
        folder = out / doc_id
        folder.mkdir(parents=True)
        for number, index in enumerate(range(first - 1, last), start=1):
            page = pdf[index]
            for term in masked:
                for area in page.search_for(term):
                    page.add_redact_annot(area, fill=False)
            page.apply_redactions(images=fitz.PDF_REDACT_IMAGE_NONE, graphics=fitz.PDF_REDACT_LINE_ART_NONE)
            if entries:
                glossary[doc_id]["pages"].append(glossary_spots(page, entries))
            zoom = TARGET_WIDTH / page.rect.width
            pixmap = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom))
            (folder / f"{number}.jpg").write_bytes(pixmap.tobytes("jpeg", jpg_quality=JPEG_QUALITY))
        pages[doc_id] = {"count": last - first + 1, "ratio": round(page.rect.height / page.rect.width, 4)}

    # DOC_VERSION changes the image URLs, so a regenerated sheet is never served from an old cache
    version = int(time.time())
    (out / "pages.js").write_text(
        f"export const DOC_VERSION = {version};\n"
        "export const DOC_PAGES = " + json.dumps(pages, indent=2) + ";\n",
        encoding="utf-8",
    )
    (out / "glossary.js").write_text(
        "export const GLOSSARY = " + json.dumps(glossary, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )
    # every image the service worker keeps on the tablet for offline reading
    files = [f"docs/{doc_id}/{n}.jpg?v={version}" for doc_id, info in pages.items() for n in range(1, info["count"] + 1)]
    (out / "files.json").write_text(json.dumps(files, indent=0) + "\n", encoding="utf-8")
    print(f"{len(pages)} documents, {sum(p['count'] for p in pages.values())} pages")


if __name__ == "__main__":
    main()
