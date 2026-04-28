"""Smoke test for Gemini API connectivity.

Usage:
  cd backend
  python test_gemini.py
"""

from __future__ import annotations

import os
import sys
from pathlib import Path

EMBEDDING_MODEL = "models/text-embedding-004"
GENERATION_MODEL = "gemini-1.5-flash"


def load_env_file(path: Path) -> None:
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


def main() -> int:
    load_env_file(Path(".env"))
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        print("ERROR: GEMINI_API_KEY is missing. Put it in backend/.env.")
        return 1

    try:
        import google.generativeai as genai
    except Exception as exc:
        print(f"ERROR: google-generativeai is not installed: {exc}")
        return 1

    genai.configure(api_key=api_key)

    try:
        emb = genai.embed_content(
            model=EMBEDDING_MODEL,
            content="Hello Gemini, this is an embedding smoke test.",
        )
        vector = emb.get("embedding", [])
        if not vector:
            print("ERROR: Embedding response did not return a vector.")
            return 1
        print(f"Embeddings test passed. Vector length: {len(vector)}")

        model = genai.GenerativeModel(GENERATION_MODEL)
        resp = model.generate_content("Reply with exactly: Gemini connectivity ok")
        text = (resp.text or "").strip()
        if not text:
            print("ERROR: generateContent returned empty text.")
            return 1
        print(f"generateContent test passed. Model reply: {text}")

        print("Gemini API is working")
        return 0
    except Exception as exc:
        print(f"ERROR: Gemini API call failed: {exc}")
        return 1


if __name__ == "__main__":
    sys.exit(main())
