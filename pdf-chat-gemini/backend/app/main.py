from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from .chunking_service import chunk_pages
from .config import settings
from .gemini_service import GeminiService
from .models import AskRequest, ChunkRecord, UploadResponse
from .models import SQLiteRepository
from .pdf_service import extract_pdf_pages
from .qa_service import QAService
from .vector_store import VectorStore

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

repo = SQLiteRepository(settings.sqlite_path)
vector_store = VectorStore()
gemini = GeminiService()
qa_service = QAService(gemini=gemini, vector_store=vector_store)


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/files")
def list_files() -> list[dict]:
    return [f.model_dump() for f in repo.list_files()]


@app.post("/upload-pdf", response_model=UploadResponse)
async def upload_pdf(file: UploadFile = File(...)) -> UploadResponse:
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")

    payload = await file.read()
    size_mb = len(payload) / (1024 * 1024)
    if size_mb > settings.max_file_size_mb:
        raise HTTPException(status_code=400, detail=f"File too large. Max size is {settings.max_file_size_mb} MB.")

    pipeline_status = ["Uploading"]
    file_id = repo.create_file(filename=file.filename or "uploaded.pdf")

    safe_name = f"{file_id}.pdf"
    saved_path = settings.upload_dir / safe_name
    saved_path.write_bytes(payload)

    try:
        pipeline_status.append("Extracting text")
        pages = extract_pdf_pages(Path(saved_path))
        if not pages:
            raise HTTPException(status_code=400, detail="No readable text was extracted from this PDF.")

        pipeline_status.append("Chunking document")
        chunks = chunk_pages(file_id=file_id, pages=pages)
        if not chunks:
            raise HTTPException(status_code=400, detail="Could not create chunks from PDF text.")

        pipeline_status.append("Creating embeddings")
        embeddings = gemini.embed_texts([c["text"] for c in chunks])

        vector_store.add_chunks(chunks=chunks, embeddings=embeddings)
        repo.insert_chunks(
            [
                ChunkRecord(
                    chunk_id=c["chunk_id"],
                    file_id=file_id,
                    page_number=c["page_number"],
                    text=c["text"],
                )
                for c in chunks
            ]
        )

        repo.update_file_status(file_id=file_id, status="ready", total_pages=len(pages), total_chunks=len(chunks))
        pipeline_status.append("Ready for chat")

        return UploadResponse(
            file_id=file_id,
            filename=file.filename or "uploaded.pdf",
            total_pages=len(pages),
            total_chunks=len(chunks),
            pipeline_status=pipeline_status,
        )
    except HTTPException:
        repo.update_file_status(file_id=file_id, status="failed")
        raise
    except Exception as exc:
        repo.update_file_status(file_id=file_id, status="failed")
        raise HTTPException(status_code=500, detail=f"Failed to process PDF: {exc}") from exc


@app.post("/ask")
def ask_pdf(payload: AskRequest):
    file_obj = repo.get_file(payload.file_id)
    if not file_obj:
        raise HTTPException(status_code=404, detail="File not found.")
    if file_obj.status != "ready":
        raise HTTPException(status_code=400, detail="File is not ready for chat yet.")

    try:
        return qa_service.ask(file_id=payload.file_id, question=payload.question)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Q&A failed: {exc}") from exc
