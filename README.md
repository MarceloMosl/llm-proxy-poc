# Onroute

Onroute is a small AI chat proof of concept with a Next.js frontend and an Express/TypeScript backend. The chat streams responses to the browser using server-sent events (SSE), and assistant messages are rendered as GitHub-flavored Markdown.

## Requirements

- Node.js 20.9 or later
- npm
- An OpenRouter API key for the current OpenAI-compatible provider

## Setup

Install dependencies in each app:

```bash
cd backend
npm install

cd ../frontend
npm install
```

Create `backend/.env`:

```env
OPENROUTER_API_KEY=your_openrouter_api_key
PORT=3000
```

The backend uses OpenRouter's OpenAI-compatible API and the `openrouter/free` model route.

Create `frontend/.env.local`:

```env
BACKEND_API_URL=http://localhost:3000/api/chat
```

`BACKEND_API_URL` is read by the Next.js server-side proxy; it is not exposed to the browser. If the backend runs on another host or port, set its full `/api/chat` URL here.

## Run locally

Start the backend and frontend in separate terminals:

```bash
cd backend
npm run dev
```

```bash
cd frontend
npm run dev -- --port 3001
```

Open [http://localhost:3001](http://localhost:3001). The frontend proxies chat requests to the backend, so the browser does not call the backend host directly.

## Chat API

`POST /api/chat` accepts a JSON request:

```json
{
  "prompt": "Explain server-sent events",
  "options": {}
}
```

The endpoint responds as an SSE stream. Text chunks use the `data` event with a JSON `delta` property; the final event contains `"done": true`. OpenRouter provider fallback is enabled, so it can route around an upstream provider that returns HTTP 429. If the client disconnects during generation, the backend aborts the upstream request.

To try the backend directly:

```bash
curl -N http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Explain server-sent events","options":{}}'
```

OpenRouter is the only supported provider.

## Useful commands

Run these from the appropriate app directory:

```bash
# backend: start in watch mode
npm run dev

# backend: TypeScript check
npm run build

# frontend: start development server
npm run dev

# frontend: production build
npm run build

# frontend: lint
npm run lint
```

## Project layout

```text
backend/
  src/
    providers/    Provider implementations
    service/      Chat request handling and SSE streaming
    index.ts      Express server
frontend/
  app/
    api/chat/     Same-origin proxy to the backend
    page.tsx      Chat interface
    globals.css   App styles
```
