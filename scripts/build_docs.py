"""Turn the revision-sheet PDFs into page images for the app.

Usage: python3 scripts/build_docs.py <path to the S5 course folder>

Requires PyMuPDF (pip install pymupdf). Writes docs/<id>/<n>.jpg, docs/pages.js and docs/files.json.
Every line of MASK_FILE (kept in the course folder, out of this public repository)
is blanked out of the pages before they are rendered.
"""

import json
import shutil
import sys
import time
from pathlib import Path

import fitz

FICHES = "Résumés/Fiches de révision - {}.pdf"

# id -> (PDF relative to the S5 folder, first page, last page); None = whole file
SOURCES = {
    "sta-cm1": ("Statistiques/" + FICHES.format("Statistiques"), 1, 2),
    "sta-td1": ("Statistiques/" + FICHES.format("Statistiques"), 3, 4),
    "sta-cm2": ("Statistiques/" + FICHES.format("Statistiques"), 5, 8),
    "sta-td2": ("Statistiques/" + FICHES.format("Statistiques"), 9, 10),
    "sta-cm3": ("Statistiques/" + FICHES.format("Statistiques"), 11, 12),
    "sta-cm4": ("Statistiques/" + FICHES.format("Statistiques"), 13, 14),
    "sta-cm5": ("Statistiques/" + FICHES.format("Statistiques"), 15, 16),
    "sta-dossier": ("Statistiques/Résumés/Fiche dossier - Statistiques.pdf", None, None),
    "cli-cm1": ("Clinique A/" + FICHES.format("Clinique A"), 1, 4),
    "cli-td1": ("Clinique A/" + FICHES.format("Clinique A"), 5, 7),
    "cli-cm2": ("Clinique A/" + FICHES.format("Clinique A"), 9, 13),
    "cli-cm3": ("Clinique A/" + FICHES.format("Clinique A"), 15, 18),
    "cli-oral": ("Clinique A/" + FICHES.format("Clinique A"), 33, 34),
    "cli-textes": ("Clinique A/" + FICHES.format("Clinique A"), 35, 36),
    "neu-cm1": ("Neurosciences 5/" + FICHES.format("Neurosciences 5"), 1, 2),
    "neu-cm2": ("Neurosciences 5/" + FICHES.format("Neurosciences 5"), 3, 4),
    "neu-vid1": ("Neurosciences 5/" + FICHES.format("Neurosciences 5"), 5, 6),
    "neu-vid2": ("Neurosciences 5/" + FICHES.format("Neurosciences 5"), 7, 8),
    "mep-cm1": ("MEP/" + FICHES.format("MEP"), 1, 4),
    "mep-cm2": ("MEP/" + FICHES.format("MEP"), 5, 6),
    "mep-cm3": ("MEP/" + FICHES.format("MEP"), 7, 8),
    "mep-cm4": ("MEP/" + FICHES.format("MEP"), 9, 10),
    "mep-partie2": ("MEP/" + FICHES.format("MEP"), 11, 12),
    "soc-ch1": ("Sociale A/" + FICHES.format("Sociale A"), 1, 4),
    "soc-ch2": ("Sociale A/" + FICHES.format("Sociale A"), 5, 8),
    "soc-td1": ("Sociale A/" + FICHES.format("Sociale A"), 9, 10),
    "soc-cm3": ("Sociale A/" + FICHES.format("Sociale A"), 11, 12),
    "ppo-cm1": ("Sociale PPO/" + FICHES.format("Sociale PPO"), 1, 4),
    "ppo-cm2": ("Sociale PPO/" + FICHES.format("Sociale PPO"), 5, 8),
    "ppo-cm3": ("Sociale PPO/" + FICHES.format("Sociale PPO"), 9, 12),
    "ppo-td11": ("Sociale PPO/" + FICHES.format("Sociale PPO"), 13, 14),
    # the lexique page (4) is the teacher's own list, so it stays out of this public repository
    "ang-td1": ("Anglais/" + FICHES.format("Anglais"), 1, 3),
    "ang-cm12": ("Anglais/" + FICHES.format("Anglais"), 5, 6),
    "ang-cm34": ("Anglais/" + FICHES.format("Anglais"), 7, 8),
    "ang-cm5": ("Anglais/" + FICHES.format("Anglais"), 9, 10),
    # copy with the students' and supervisor's names redacted
    "ter-diapo": ("Examens et planning/_source/app-sans-noms/TER - diaporama de l'oral 12-12 (sans noms).pdf", None, None),
}

MASK_FILE = "Examens et planning/_source/app-sans-noms/a-masquer.txt"

TARGET_WIDTH = 1600
JPEG_QUALITY = 72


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
    for doc_id, (relative, first, last) in SOURCES.items():
        pdf = fitz.open(s5 / relative)
        first = first or 1
        last = last or pdf.page_count
        folder = out / doc_id
        folder.mkdir(parents=True)
        for number, index in enumerate(range(first - 1, last), start=1):
            page = pdf[index]
            for term in masked:
                for area in page.search_for(term):
                    page.add_redact_annot(area, fill=False)
            page.apply_redactions(images=fitz.PDF_REDACT_IMAGE_NONE, graphics=fitz.PDF_REDACT_LINE_ART_NONE)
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
    # every image the service worker keeps on the tablet for offline reading
    files = [f"docs/{doc_id}/{n}.jpg?v={version}" for doc_id, info in pages.items() for n in range(1, info["count"] + 1)]
    (out / "files.json").write_text(json.dumps(files, indent=0) + "\n", encoding="utf-8")
    print(f"{len(pages)} documents, {sum(p['count'] for p in pages.values())} pages")


if __name__ == "__main__":
    main()
