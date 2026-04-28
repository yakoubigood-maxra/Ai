from __future__ import annotations

import sqlite3
import uuid
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterable

from pydantic import BaseModel, Field


class FileRecord(BaseModel):
    id: str
    filename: str
    status: str
    created_at: str
    total_pages: int
    total_chunks: int


class UploadResponse(BaseModel):
    file_id: str
    filename: str
    total_pages: int
    total_chunks: int
    pipeline_status: list[str]


class AskRequest(BaseModel):
    file_id: str = Field(min_length=1)
    question: str = Field(min_length=3, max_length=2500)


class AskResponse(BaseModel):
    answer: str
    citations: list[str]
    pages: list[int]
    chunks_used: int


@dataclass
class ChunkRecord:
    chunk_id: str
    file_id: str
    page_number: int
    text: str


class SQLiteRepository:
    """
    Light DB layer for MVP.
    Designed so we can replace this class with PostgreSQL later without
    changing the API/service layer contracts.
    """

    def __init__(self, db_path: Path):
        self.db_path = db_path
        self._init_db()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_db(self) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS files (
                    id TEXT PRIMARY KEY,
                    filename TEXT NOT NULL,
                    status TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    total_pages INTEGER NOT NULL DEFAULT 0,
                    total_chunks INTEGER NOT NULL DEFAULT 0
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS chunks (
                    chunk_id TEXT PRIMARY KEY,
                    file_id TEXT NOT NULL,
                    page_number INTEGER NOT NULL,
                    text TEXT NOT NULL,
                    FOREIGN KEY (file_id) REFERENCES files(id)
                )
                """
            )

    def create_file(self, filename: str, status: str = "processing") -> str:
        file_id = str(uuid.uuid4())
        created_at = datetime.now(timezone.utc).isoformat()
        with self._connect() as conn:
            conn.execute(
                "INSERT INTO files (id, filename, status, created_at) VALUES (?, ?, ?, ?)",
                (file_id, filename, status, created_at),
            )
        return file_id

    def update_file_status(self, file_id: str, status: str, total_pages: int = 0, total_chunks: int = 0) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                UPDATE files
                SET status = ?, total_pages = ?, total_chunks = ?
                WHERE id = ?
                """,
                (status, total_pages, total_chunks, file_id),
            )

    def insert_chunks(self, chunks: Iterable[ChunkRecord]) -> None:
        rows = [(c.chunk_id, c.file_id, c.page_number, c.text) for c in chunks]
        with self._connect() as conn:
            conn.executemany(
                "INSERT INTO chunks (chunk_id, file_id, page_number, text) VALUES (?, ?, ?, ?)",
                rows,
            )

    def list_files(self) -> list[FileRecord]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT id, filename, status, created_at, total_pages, total_chunks FROM files ORDER BY created_at DESC"
            ).fetchall()
        return [FileRecord(**dict(r)) for r in rows]

    def get_file(self, file_id: str) -> FileRecord | None:
        with self._connect() as conn:
            row = conn.execute(
                "SELECT id, filename, status, created_at, total_pages, total_chunks FROM files WHERE id = ?",
                (file_id,),
            ).fetchone()
        return FileRecord(**dict(row)) if row else None
