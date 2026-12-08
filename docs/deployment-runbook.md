# MemoCard AI Deployment Runbook

This runbook describes deployment preparation. It does not apply database migrations,
create Render services or a Vercel Blob store, configure secrets, or publish a deployment.

## Current deployment layout

Both application services run on Render, in one project:

| Service | Type | Serves |
|---|---|---|
| `memocard-ai-web` | Static site (`runtime: static`) | The Vite build of the React app, from Render's global CDN |
| `memocard-ai-api` | Web service, Python, Free plan | FastAPI (`backend.app.main:app`) |

Supporting services:

- **Neon PostgreSQL** holds relational data and, through `pgvector`, the 384-dimension
  document embeddings. No separate vector database is deployed.
- **Vercel Blob** (private) holds the uploaded study documents. The API keeps the Blob
  token even though it does not run on Vercel: Render's free filesystem is ephemeral, so
  files cannot be written to the instance's disk.

Other details:

- `render.yaml` is the Blueprint for both Render services. The static site was first
  created in the dashboard, so keep the Blueprint and the dashboard in sync when either
  changes.
- The frontend calls `/api/*` at `VITE_API_BASE_URL`, which is baked in at build time.
  Changing the API origin requires a new static-site build.
- The static site and the API are **different origins**, so credentialed browser requests
  are allowed only for the exact `FRONTEND_ORIGINS` and auth cookies use
  `COOKIE_SAMESITE=none` and remain Secure.
- `.python-version` pins the API interpreter to Python 3.12.

## Render static site settings

1. Set the project root to the repository root.
2. Confirm the build command is `npm ci && npm run build` and the publish directory is
   `dist` (see `render.yaml`).
3. Set `VITE_API_BASE_URL` to the deployed API origin, without a trailing slash, for both
   Preview and Production builds as needed. Rebuild after changing it.
4. Add a rewrite to `/index.html` only if client-side routing is introduced; the current
   app switches views in memory, so no rewrite is needed.

## Render API settings

1. Create a Web Service from this repository using the checked-in `render.yaml` blueprint,
   or pick up the existing `memocard-ai-api` service.
2. Set `DATABASE_URL` to Neon's pooled connection URL, `DEEPSEEK_API_KEY` to the server
   secret, and `BLOB_READ_WRITE_TOKEN` to the private Blob read/write token.
3. Set `FRONTEND_ORIGINS` to the exact static-site Preview and Production origins that
   should be allowed, comma-separated. Do not use `*` with credentialed cookies.
4. Render Free web services sleep after 15 minutes of inactivity and have limited memory.
   The local embedding model may exceed that memory; verify a small synthetic TXT upload
   before relying on document processing. The free filesystem is ephemeral, so all
   uploaded files must continue to use Blob storage.
5. Cross-site cookies require `COOKIE_SAMESITE=none`, HTTPS, and credentialed CORS. Some
   browsers may block third-party cookies; if so, serve the frontend and API from the same
   site (custom domain or reverse proxy) before production use.

## Neon database setup

1. Select a dedicated development branch or verify the target database is empty. Do not
   assume migrations are absent just because the application is not connected yet.
2. Inspect the target schema before applying anything. These migrations have no migration
   ledger; several statements are not safe to repeat.
3. Apply each file once, in numeric order, using Neon's SQL Editor or a direct (not pooled)
   administrative connection:
   `001_initial_schema.sql` → `002_auth_sessions.sql` →
   `003_flashcard_review_timezone.sql` → `004_document_upload_lifecycle.sql` →
   `005_document_chunking_state.sql` → `006_document_chunk_embeddings.sql` →
   `007_chat_session_document_scope.sql`.
4. Confirm `users.timezone`, `flashcard_reviews.idempotency_key`, document lifecycle
   states, `document_chunks.embedding vector(384)`, the HNSW index, and
   `chat_session_documents` exist before connecting the app.
5. Put only the pooled connection URL in the API service's `DATABASE_URL`; reserve a direct
   URL for schema migration and administrative work. Never put either URL in Git or chat.

## Preview smoke test

Use only a dedicated test account and a small synthetic TXT document:

1. `GET /api/auth/me` returns `401` before sign-in.
2. Register, refresh the page, then sign out and sign in again; the session cookie is
   HttpOnly, SameSite=None, and Secure in the hosted environment.
3. Upload the synthetic TXT, process it, and confirm the document becomes `ready` only
   after its PostgreSQL chunks and vectors are stored.
4. Ask a question grounded in that text; check its citation and that an unrelated user
   cannot retrieve the document or conversation.
5. Generate a flashcard draft, edit it, confirm it, then review it and check the next due
   date, dashboard counts, and calendar entry.
6. Check the API service logs for timeout, memory, or model-download failures. The
   embedding model is downloaded when first needed, and the Free plan's 512 MB is the
   binding constraint.

Do not run this smoke test against a production account or upload real course materials
until the Preview flow has passed.

## Local parity checks

The project's local Vite proxy targets a separate FastAPI process on port 8000, so local
development keeps API requests same-origin. Hosted deployments instead rely on
`VITE_API_BASE_URL` plus `FRONTEND_ORIGINS`. When checking the hosted behaviour, verify
the cookie flag in the browser: a same-site cookie there means `COOKIE_SAMESITE` or
`FRONTEND_ORIGINS` is misconfigured.

## Official references

- [Render static sites](https://render.com/docs/static-sites)
- [Render Blueprint specification](https://render.com/docs/blueprint-spec)
- [Neon connection pooling](https://neon.com/docs/connect/connection-pooling)
- [Neon pgvector](https://neon.com/docs/extensions/pgvector)
- [DeepSeek Chat Completions API](https://api-docs.deepseek.com/api/create-chat-completion/)
- [Vercel private Blob storage](https://vercel.com/docs/vercel-blob/private-storage)
