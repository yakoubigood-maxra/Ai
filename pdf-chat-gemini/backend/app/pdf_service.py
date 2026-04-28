import re
from pathlib import Path

import fitz


def clean_text(text: str) -> str:
    text = text.replace("\x00", " ")
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def extract_pdf_pages(pdf_path: Path) -> list[dict]:
    """Extract text per page and preserve page numbers for citation."""
    pages: list[dict] = []
    with fitz.open(pdf_path) as doc:
        for index, page in enumerate(doc):
            raw = page.get_text("text")
            cleaned = clean_text(raw)
            if cleaned:
                pages.append({"page_number": index + 1, "text": cleaned})
    return pages
