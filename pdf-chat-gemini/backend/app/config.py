from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "PDF Chat with Gemini API"
    api_prefix: str = ""

    gemini_api_key: str

    max_file_size_mb: int = 15
    upload_dir: Path = Path("data/uploads")
    chroma_dir: Path = Path("data/chroma")
    sqlite_path: Path = Path("data/app.db")

    embedding_model: str = "models/text-embedding-004"
    generation_model: str = "gemini-1.5-flash"
    top_k_chunks: int = 5

    cors_origins: list[str] = ["http://localhost:3000"]

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


settings = Settings()

# Ensure local runtime directories exist.
settings.upload_dir.mkdir(parents=True, exist_ok=True)
settings.chroma_dir.mkdir(parents=True, exist_ok=True)
settings.sqlite_path.parent.mkdir(parents=True, exist_ok=True)
