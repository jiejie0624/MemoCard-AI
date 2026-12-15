# MemoCard AI

**Turn course materials into cited answers, flashcards, and a revision rhythm that sticks.**

MemoCard AI is a full-stack, AI-assisted learning workspace for university students. Upload lecture notes, slides or PDFs, ask questions grounded in those materials, turn useful answers into flashcards, and let the SM-2 spaced-repetition scheduler tell you what to review today.

<p>
  <a href="https://memocard-ai-web.onrender.com"><img alt="Live Demo" src="https://img.shields.io/badge/Live%20Demo-memocard--ai--web.onrender.com-2878e3?style=for-the-badge&logo=render&logoColor=white"></a>
  <a href="https://memocard-ai-api.onrender.com/docs"><img alt="API Docs" src="https://img.shields.io/badge/API%20Docs-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white"></a>
</p>
<p>
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-0.162-009688?style=flat-square&logo=fastapi&logoColor=white">
  <img alt="Python" src="https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-Neon-4169E1?style=flat-square&logo=postgresql&logoColor=white">
  <img alt="pgvector" src="https://img.shields.io/badge/pgvector-384d%20HNSW-336791?style=flat-square&logo=postgresql&logoColor=white">
  <img alt="DeepSeek" src="https://img.shields.io/badge/LLM-DeepSeek-4D6BFE?style=flat-square">
  <img alt="Render" src="https://img.shields.io/badge/Deploy-Render-46E3B7?style=flat-square&logo=render&logoColor=black">
</p>

---

## Table of Contents

- [Why MemoCard AI](#why-memocard-ai)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Spaced Repetition (SM-2)](#spaced-repetition-sm-2)
- [Deployment](#deployment)
- [Testing](#testing)
- [Known Limitations & Roadmap](#known-limitations--roadmap)
- [Documentation](#documentation)

---

## Why MemoCard AI

General-purpose chatbots give you a one-off answer and forget it. MemoCard AI closes the full study loop:

1. **Upload** your study materials.
2. **Ask** questions and get answers grounded in your own documents, with citations you can check.
3. **Convert** useful answers into flashcards with one click.
4. **Review** with active recall: write an answer, let AI grade it, then schedule the next review with SM-2.
5. **Stay consistent** with a revision calendar and learning analytics.

---

## Features

| Module | What it does |
|---|---|
| **Accounts & profiles** | Register, sign in/out, HttpOnly session cookies, profile name and timezone management. |
| **Study materials** | Upload PDF, TXT and PPTX files (up to 15 MiB), track processing status, download or delete them. |
| **Document processing** | Text extraction with page/slide numbers, deterministic chunking, local embeddings stored in PostgreSQL via `pgvector`. |
| **Grounded AI chat** | RAG over your own documents with DeepSeek; answers stream in as they are generated, cite their sources (`[S1]`, `[S2]`, …) and show an expandable citation list. Chat sessions can be scoped to selected documents. |
| **Formatted answers** | A dependency-free markdown renderer turns AI answers into headings, bold key terms, lists, tables, code blocks / text diagrams, and citation chips. |
| **Flashcard generation** | Generate up to 5 Q&A flashcards from an AI answer, edit the drafts, then save. Cards stay linked to their source documents. |
| **Flashcard management** | Browse cards grouped by document, edit, delete single cards or whole groups, with duplicate protection. |
| **Active-recall review** | Write your answer → AI judges it and lists key points you missed → compare your answer with the reference → choose the rating → SM-2 schedules the next review. Includes a progress bar, keyboard shortcuts and a practice mode that does not touch the schedule. |
| **Revision calendar** | See overdue and upcoming reviews, grouped by day and document; jump straight into a specific day's cards. |
| **Learning analytics** | Accuracy, mastery, streak and a seven-day forecast of upcoming reviews. |
| **Bilingual UI** | Full English / 简体中文 interface with a one-click language toggle. |
| **Responsive design** | Works on desktop and mobile browsers; no UI framework or component library. |

---

## Architecture

```mermaid
flowchart LR
    subgraph Client["Browser"]
        SPA["React 19 + Vite SPA<br/>bilingual UI · markdown answers"]
    end

    subgraph Server["FastAPI service (Render)"]
        API["REST API /api/*<br/>auth · documents · chat · flashcards · review · calendar · analytics"]
        EMB["Local embeddings<br/>BAAI/bge-small-en-v1.5 · 384d"]
        RAG["RAG pipeline<br/>retrieve → prompt → cite"]
        SM2["SM-2 scheduler"]
    end

    subgraph Data["Managed services"]
        PG[("Neon PostgreSQL<br/>+ pgvector (HNSW)")]
        BLOB[("Vercel Blob<br/>private document storage")]
        DS["DeepSeek API<br/>chat completions"]
    end

    SPA -->|"JSON + session cookie"| API
    API --> PG
    API --> BLOB
    API --> EMB
    API --> RAG
    RAG --> DS
    API --> SM2
    SM2 --> PG
```

### Document → searchable knowledge

```
Upload (PDF / TXT / PPTX)
  → text extraction with page or slide numbers
  → deterministic chunking (~600 units, 80-unit overlap)
  → local embeddings (384 dimensions, generated inside the API)
  → stored beside the chunk row in PostgreSQL (pgvector, HNSW cosine index)
  → status becomes "ready"
```

### Question → cited answer

```mermaid
sequenceDiagram
    participant U as Student
    participant W as React app
    participant A as FastAPI
    participant P as Neon + pgvector
    participant D as DeepSeek

    U->>W: Ask a question
    W->>A: POST /api/chat/sessions/{id}/messages
    A->>A: Embed the question locally
    A->>P: Top-6 nearest chunks (user-scoped, ready documents only)
    P-->>A: Chunks + document name + page/slide
    A->>D: System prompt + recent history + excerpts
    D-->>A: Structured answer with [S1] citations
    A->>P: Save question, answer and valid citations
    A-->>W: Full transcript
    W-->>U: Formatted answer + citation list + "Generate flashcards"
```

### Design diagrams

| Use case diagram | Entity–relationship diagram |
|---|---|
| ![Use case diagram](docs/figures/figure-4-1-use-case.png) | ![ERD](docs/figures/figure-4-2-erd.png) |

More design details live in [`docs/database-design.md`](docs/database-design.md) and [`docs/mvp-detailed-plan.md`](docs/mvp-detailed-plan.md).

---

## Tech Stack

| Layer | Technology | Notes |
|---|---|---|
| Frontend | React 19, Vite 8 | Plain CSS with design tokens; no UI, icon, chart or animation libraries. |
| Backend | Python 3.12, FastAPI, Uvicorn | Layered into `auth`, `documents`, `processing`, `chat`, `flashcards`, `review`, `calendar`, `analytics`, `dashboard`, `storage`. |
| Relational DB | PostgreSQL (Neon) | UUID primary keys, `timestamptz`, strict ownership filters. |
| Vector search | `pgvector` | `vector(384)` embeddings with an HNSW cosine index. |
| Embeddings | `BAAI/bge-small-en-v1.5` via FastEmbed | Runs locally in the API; no document text leaves the server for embedding. |
| LLM | DeepSeek Chat Completions | Used for grounded answers, answer checking and flashcard drafting. |
| File storage | Vercel Blob (private) | Required because the Render free filesystem is ephemeral. |
| Auth | Argon2id password hashing, opaque session tokens | Session tokens are stored hashed; cookies are HttpOnly. |
| Hosting | Render (static site + web service), Neon, Vercel Blob | Blueprint in [`render.yaml`](render.yaml). |

---

## Project Structure

```text
Memocard AI/
├── backend/app/
│   ├── auth/          # registration, login, sessions, profile
│   ├── documents/     # upload, download, processing lifecycle
│   ├── processing/    # extraction, chunking, embeddings
│   ├── chat/          # RAG pipeline, DeepSeek provider, chat history
│   ├── flashcards/    # draft generation, CRUD, AI answer check
│   ├── review/        # SM-2 algorithm and review recording
│   ├── calendar/      # scheduled reviews by day
│   ├── analytics/     # accuracy, mastery, forecast
│   ├── dashboard/     # home summary
│   ├── storage/       # Vercel Blob adapter
│   └── main.py        # FastAPI app, CORS, routers
├── src/
│   ├── chat/          # chat page, API helper, markdown renderer
│   ├── documents/     # materials page
│   ├── flashcards/    # flashcard library
│   ├── review/        # review session page
│   ├── calendar/      # revision calendar
│   ├── analytics/     # learning statistics
│   ├── App.jsx        # app shell, auth, dashboard, navigation
│   ├── i18n.jsx       # English / Chinese strings
│   ├── api.js         # API base URL helper
│   └── styles.css     # design tokens and all styling
├── database/migrations/   # 001 … 007, applied once in order
├── tests/                 # 59 backend unit and API tests
├── docs/                  # design docs, runbook, report figures
├── render.yaml            # Render blueprint (web + api)
└── .env.example           # every supported environment variable
```

---

## Getting Started

### Prerequisites

- **Node.js** 20.19+ or 22.12+ (Vite 8)
- **Python** 3.12 (3.11 also works)
- A **Neon PostgreSQL** database (with the `pgvector` extension available)
- A **DeepSeek API key**
- A **Vercel Blob** read/write token (private store)

### 1. Clone the repository

```bash
git clone https://github.com/jiejie0624/MemoCard-AI.git
cd MemoCard-AI
```

### 2. Prepare the database

Apply the migration files in `database/migrations/` **once each, in numeric order** using the Neon SQL Editor or a direct (non-pooled) connection:

```
001_initial_schema.sql
002_auth_sessions.sql
003_flashcard_review_timezone.sql
004_document_upload_lifecycle.sql
005_document_chunking_state.sql
006_document_chunk_embeddings.sql
007_chat_session_document_scope.sql
```

There is no migration ledger, so do not re-run files blindly. See [`docs/deployment-runbook.md`](docs/deployment-runbook.md) for the checklist.

### 3. Run the backend

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
source .venv/bin/activate
pip install -r requirements.txt
```

Create `.env` from `.env.example` and fill in `DATABASE_URL`, `DEEPSEEK_API_KEY` and `BLOB_READ_WRITE_TOKEN`. Uvicorn does not load `.env` on its own, so export the variables first:

```bash
# Git Bash / macOS / Linux
set -a; source .env; set +a
python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

The first request that needs embeddings downloads the ~63 MB `bge-small-en-v1.5` model.

### 4. Run the frontend

```bash
npm install
npm run dev
```

Open **http://localhost:5173**. Vite proxies `/api/*` to `http://127.0.0.1:8000` so the browser keeps same-origin requests and the HttpOnly session cookie works locally.

### 5. Build for production

```bash
npm run build
```

---

## Environment Variables

| Variable | Used by | Purpose |
|---|---|---|
| `DATABASE_URL` | API | Neon **pooled** PostgreSQL connection URL (`?sslmode=require`). |
| `DEEPSEEK_API_KEY` | API | Server-side DeepSeek key. Never expose to the browser. |
| `DEEPSEEK_MODEL` | API | Model name, defaults to `deepseek-flash`. |
| `BLOB_READ_WRITE_TOKEN` | API | Private Vercel Blob token for uploaded documents. |
| `APP_ENV` | API | Set to `development` for plain-HTTP local cookies; `production` elsewhere. |
| `COOKIE_SAMESITE` | API | `lax` for local development, `none` for cross-origin Render hosting. |
| `FRONTEND_ORIGINS` | API | Comma-separated exact frontend origins allowed for credentialed CORS. |
| `VITE_API_BASE_URL` | Frontend build | Origin of the deployed API, baked in at build time (empty locally). |

---

## API Reference

All routes are prefixed with `/api`. Authentication uses the `memocard_session` HttpOnly cookie.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register` · `POST /auth/login` · `POST /auth/logout` · `GET /auth/me` · `PATCH /auth/me` |
| Documents | `GET /documents` · `POST /documents` · `GET /documents/{id}/file` · `POST /documents/{id}/process` · `DELETE /documents/{id}` |
| Chat | `POST /chat/sessions` · `GET /chat/sessions` · `DELETE /chat/sessions/{id}` · `GET /chat/sessions/{id}/messages` · `POST /chat/sessions/{id}/messages` · `POST /chat/sessions/{id}/messages/stream` (server-sent events) |
| Flashcards | `POST /flashcards/generate` · `GET /flashcards` · `POST /flashcards` · `PATCH /flashcards/{id}` · `DELETE /flashcards/{id}` · `POST /flashcards/{id}/answer-check` |
| Review | `POST /flashcards/{id}/reviews` |
| Calendar | `GET /revisions?from=&to=` · `GET /revisions/day?date=` |
| Dashboard | `GET /dashboard/summary` |
| Analytics | `GET /analytics/summary` |

Interactive API docs are served by FastAPI at `/docs` on the API host.

---

## Spaced Repetition (SM-2)

- Each flashcard stores `repetition_count`, `ease_factor`, `interval_days` and `next_review_at`.
- Grades use the classic 0–5 SM-2 scale; the review UI maps an AI-checked answer to **4 (correct)** or **2 (incorrect)**, while the underlying algorithm supports any 0–5 quality.
- A failed recall resets the repetition sequence and schedules the card for the next day; successful recalls grow the interval by the ease factor (minimum EF 1.30).
- Every review submission carries an **idempotency key**, so a retried request never double-counts a review.
- Due dates are computed in the student's own timezone.
- "Practise again" walks the deck without changing any schedule.

---

## Deployment

The repository ships a Render Blueprint ([`render.yaml`](render.yaml)) with two services:

| Service | Type | Role |
|---|---|---|
| `memocard-ai-web` | Static site | `npm ci && npm run build`, publishes `dist/`; needs `VITE_API_BASE_URL`. |
| `memocard-ai-api` | Python web service | `uvicorn backend.app.main:app`; owns all secrets and talks to Neon, DeepSeek and Vercel Blob. |

Hosted notes:

- The static site and API are different origins, so the API sets `COOKIE_SAMESITE=none`, uses Secure cookies and restricts credentialed CORS to `FRONTEND_ORIGINS`.
- Changing `VITE_API_BASE_URL` requires a rebuild of the static site.
- Render's free tier sleeps after 15 minutes of inactivity and has a 512 MB memory limit — the embedding model was chosen specifically to fit that budget.
- Full checklist: [`docs/deployment-runbook.md`](docs/deployment-runbook.md).

---

## Testing

```bash
# Backend: 59 unit and API tests
python -m unittest discover -s tests

# Frontend production build
npm run build
```

The backend suite covers authentication, document lifecycle, extraction/chunking, embeddings, chat/RAG API, flashcards, SM-2 transitions, review API, calendar and analytics.

---

## Known Limitations & Roadmap

- **English-only embedding model.** `bge-small-en-v1.5` was selected so the model fits Render's 512 MB free instance. Chinese questions over Chinese materials retrieve weakly; a multilingual model or hybrid (BM25 + vector) retrieval is the next step.
- **Legacy `.ppt` is not supported.** Only `.pptx` presentations are parsed; PDF and TXT are also accepted. Uploads are capped at 15 MiB.
- **Free-tier cold starts.** The API may take several seconds to wake after inactivity.
- **Cross-site cookies.** Strict third-party-cookie settings in some browsers can block the hosted cookie flow; serving both halves from one site avoids this.

---

## Documentation

| Document | Contents |
|---|---|
| [`docs/HANDOFF.md`](docs/HANDOFF.md) | Current project status, decisions and constraints |
| [`docs/mvp-detailed-plan.md`](docs/mvp-detailed-plan.md) | Module-by-module MVP plan |
| [`docs/database-design.md`](docs/database-design.md) | Schema, ownership rules, vector storage |
| [`docs/authentication-api.md`](docs/authentication-api.md) | Auth contract and cookie behaviour |
| [`docs/frontend-design.md`](docs/frontend-design.md) | Design tokens and UI conventions |
| [`docs/deployment-runbook.md`](docs/deployment-runbook.md) | Render, Neon and Vercel Blob setup |

---

## Acknowledgements

- [FastAPI](https://fastapi.tiangolo.com/), [React](https://react.dev/), [Vite](https://vite.dev/) and [PostgreSQL](https://www.postgresql.org/) / [pgvector](https://github.com/pgvector/pgvector)
- [FastEmbed](https://github.com/qdrant/fastembed) for local `bge-small-en-v1.5` embeddings
- [DeepSeek](https://www.deepseek.com/) for chat completions
- [Render](https://render.com/), [Neon](https://neon.com/) and [Vercel Blob](https://vercel.com/docs/vercel-blob)

---

<p align="center"><em>Built as an academic final-year project — study smarter, remember longer.</em></p>
