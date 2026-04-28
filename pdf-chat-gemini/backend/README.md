# Backend (FastAPI)

## 1) Add your Gemini API key

Create `backend/.env` from the example and put your **real key** there:

```bash
cd backend
cp .env.example .env
```

Then edit `.env`:

```env
GEMINI_API_KEY=your_real_gemini_api_key
```

> Do not hardcode keys in Python files. The app reads it from environment variable `GEMINI_API_KEY`.

## 2) Run locally

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## 3) Test Gemini connection directly

```bash
cd backend
python test_gemini.py
```

The script:
- reads `GEMINI_API_KEY` from `.env`
- tests embeddings (`models/text-embedding-004`)
- tests generation (`gemini-1.5-flash`)
- prints `Gemini API is working` when successful

## API routes

- `GET /health`
- `GET /files`
- `POST /upload-pdf` (form-data file)
- `POST /ask`

## Example API requests

```bash
curl http://localhost:8000/health
```

```bash
curl -X POST http://localhost:8000/upload-pdf \
  -F "file=@/path/to/my.pdf"
```

```bash
curl -X POST http://localhost:8000/ask \
  -H "Content-Type: application/json" \
  -d '{"file_id":"<id>","question":"What is the main conclusion?"}'
```

## RAG pipeline notes

1. Upload PDF and validate size/type.
2. Extract page-level text using PyMuPDF.
3. Chunk text with overlap for retrieval stability.
4. Create Gemini embeddings and store vectors in ChromaDB with page metadata.
5. Embed question, retrieve top-k chunks filtered by `file_id`.
6. Generate final answer with strict grounding instruction and include page citations.
