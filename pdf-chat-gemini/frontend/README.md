# Frontend (Next.js + Tailwind)

## Run locally

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Notes
- Frontend never calls Gemini directly.
- All AI actions happen through FastAPI backend.
- UI includes upload pipeline state, file sidebar, chat, citations, and error handling.
