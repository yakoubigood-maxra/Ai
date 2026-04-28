from __future__ import annotations

import uuid
from typing import Any


def _word_windows(words: list[str], chunk_size_words: int, overlap_words: int) -> list[tuple[int, int]]:
    windows: list[tuple[int, int]] = []
    start = 0
    while start < len(words):
        end = min(start + chunk_size_words, len(words))
        windows.append((start, end))
        if end == len(words):
            break
        start = max(0, end - overlap_words)
    return windows


def chunk_pages(
    file_id: str,
    pages: list[dict[str, Any]],
    chunk_size_words: int = 600,
    overlap_words: int = 120,
) -> list[dict[str, Any]]:
    """
    Create semantically sized chunks (~800 tokens equivalent)
    using an overlapping sliding window.
    """
    chunks: list[dict[str, Any]] = []

    for page in pages:
        words = page["text"].split()
        for win_start, win_end in _word_windows(words, chunk_size_words, overlap_words):
            text = " ".join(words[win_start:win_end]).strip()
            if not text:
                continue
            chunks.append(
                {
                    "chunk_id": str(uuid.uuid4()),
                    "file_id": file_id,
                    "page_number": int(page["page_number"]),
                    "text": text,
                }
            )
    return chunks
