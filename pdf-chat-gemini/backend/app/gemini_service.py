from __future__ import annotations

from typing import Any

import google.generativeai as genai

from .config import settings


class GeminiService:
    def __init__(self) -> None:
        genai.configure(api_key=settings.gemini_api_key)
        self._generation_model = genai.GenerativeModel(settings.generation_model)

    def embed_texts(self, texts: list[str]) -> list[list[float]]:
        vectors: list[list[float]] = []
        for text in texts:
            result = genai.embed_content(model=settings.embedding_model, content=text)
            vectors.append(result["embedding"])
        return vectors

    def embed_query(self, text: str) -> list[float]:
        result = genai.embed_content(model=settings.embedding_model, content=text)
        return result["embedding"]

    def generate_answer(self, question: str, contexts: list[dict[str, Any]]) -> str:
        context_block = "\n\n".join(
            [f"[Page {c['page_number']}] {c['chunk_text']}" for c in contexts]
        )

        prompt = f"""
You are a PDF question-answering assistant.
Answer only using the provided context.
Do not use outside knowledge.
If the context is insufficient, say exactly: "I could not find this information in the document."
Be concise and accurate.
Always cite page numbers when possible.
Do not hallucinate.
If multiple chunks disagree, mention the uncertainty.

Question:
{question}

Context:
{context_block}
""".strip()

        response = self._generation_model.generate_content(prompt)
        return (response.text or "").strip() or "I could not find this information in the document."
