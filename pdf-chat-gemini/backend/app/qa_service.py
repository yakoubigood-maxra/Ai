from __future__ import annotations

from .config import settings
from .gemini_service import GeminiService
from .models import AskResponse
from .vector_store import VectorStore


class QAService:
    def __init__(self, gemini: GeminiService, vector_store: VectorStore) -> None:
        self.gemini = gemini
        self.vector_store = vector_store

    def ask(self, file_id: str, question: str) -> AskResponse:
        query_embedding = self.gemini.embed_query(question)
        contexts = self.vector_store.search(file_id=file_id, query_embedding=query_embedding, top_k=settings.top_k_chunks)

        if not contexts:
            return AskResponse(
                answer="I could not find this information in the document.",
                citations=[],
                pages=[],
                chunks_used=0,
            )

        answer = self.gemini.generate_answer(question=question, contexts=contexts)
        pages = sorted({int(c["page_number"]) for c in contexts})
        citations = [f"page {p}" for p in pages]

        # Final guardrail: if model tries to answer from outside context.
        if "I could not find this information in the document." in answer:
            pages = []
            citations = []

        return AskResponse(
            answer=answer,
            citations=citations,
            pages=pages,
            chunks_used=len(contexts),
        )
