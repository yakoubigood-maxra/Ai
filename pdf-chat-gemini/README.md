# PDF Chat with Gemini

Production-oriented MVP for grounded Q&A over uploaded PDF files.

## Stack
- Frontend: Next.js + TypeScript + Tailwind CSS
- Backend: FastAPI + Python
- PDF extraction: PyMuPDF
- Embeddings and answer generation: Gemini API
- Vector DB: ChromaDB
- Metadata: SQLite (replaceable with PostgreSQL later)

## Folder structure

```text
pdf-chat-gemini/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── pdf_service.py
│   │   ├── chunking_service.py
│   │   ├── gemini_service.py
│   │   ├── vector_store.py
│   │   ├── qa_service.py
│   │   └── models.py
│   ├── .env.example
│   ├── test_gemini.py
│   ├── requirements.txt
│   └── README.md
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── .env.example
│   ├── package.json
│   └── README.md
└── README.md
```

## Quick start

### 1) Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Open `backend/.env` and set your real key:

```env
GEMINI_API_KEY=your_real_gemini_api_key
```

Then run:

```bash
uvicorn app.main:app --reload --port 8000
```

Optional connectivity smoke test:

```bash
python test_gemini.py
```

### 2) Frontend

```bash
cd ../frontend
npm install
cp .env.example .env.local
npm run dev
```

## Security and validation implemented
- PDF-only uploads (MIME check)
- Max file size enforcement
- API key from backend env only (`GEMINI_API_KEY`)
- Graceful API error handling

## API summary
- `GET /health`
- `GET /files`
- `POST /upload-pdf`
- `POST /ask`
