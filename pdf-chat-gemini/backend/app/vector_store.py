from __future__ import annotations

from typing import Any

import chromadb
from chromadb.api.models.Collection import Collection

from .config import settings


class VectorStore:
    def __init__(self) -> None:
        self.client = chromadb.PersistentClient(path=str(settings.chroma_dir))
        self.collection: Collection = self.client.get_or_create_collection(
            name="pdf_chunks",
            metadata={"hnsw:space": "cosine"},
        )

    def add_chunks(self, chunks: list[dict[str, Any]], embeddings: list[list[float]]) -> None:
        ids = [c["chunk_id"] for c in chunks]
        docs = [c["text"] for c in chunks]
        metadatas = [
            {
                "file_id": c["file_id"],
                "page_number": int(c["page_number"]),
                "chunk_text": c["text"],
            }
            for c in chunks
        ]
        self.collection.add(ids=ids, documents=docs, embeddings=embeddings, metadatas=metadatas)

    def search(self, file_id: str, query_embedding: list[float], top_k: int = 5) -> list[dict[str, Any]]:
        result = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k,
            where={"file_id": file_id},
            include=["metadatas", "documents", "distances"],
        )

        items: list[dict[str, Any]] = []
        metas = result.get("metadatas", [[]])[0]
        docs = result.get("documents", [[]])[0]
        distances = result.get("distances", [[]])[0]

        for i, meta in enumerate(metas):
            if not meta:
                continue
            items.append(
                {
                    "page_number": int(meta["page_number"]),
                    "chunk_text": docs[i],
                    "distance": distances[i] if i < len(distances) else None,
                }
            )
        return items
