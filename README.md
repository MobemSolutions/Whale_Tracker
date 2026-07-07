# Whale Tracker

Real-time dashboard that watches the Ethereum mainnet and flags large ("whale")
transactions as they happen. A Node/Express backend streams new blocks via
Alchemy, filters transactions above a configurable ETH threshold, and pushes
them to every connected client over a WebSocket (Socket.IO). The React
frontend renders a live, color-coded feed.

## Stack

- **Backend:** Express, Socket.IO, Alchemy SDK (TypeScript)
- **Frontend:** React, Vite (TypeScript)
- **Infra:** Docker Compose (Postgres + Redis are provisioned for future
  persistence but the backend doesn't write to them yet — everything today is
  in-memory and driven live off the chain)

## Quick Start

### 1. Get a free Alchemy API key

Whale detection needs an Ethereum RPC/WebSocket provider. Create a free key at
[dashboard.alchemy.com](https://dashboard.alchemy.com/) — the app still boots
and serves the frontend without one, it just won't detect any whales.

### 2. Configure environment variables

```bash
# Backend
cd backend
cp .env.example .env
# paste your key into ALCHEMY_API_KEY

# Frontend
cd ../frontend
cp .env.example .env.local
# defaults work for local dev
```

### 3. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 4. Run it

**Without Docker:**
```bash
# Terminal 1
cd backend
npm run dev

# Terminal 2
cd frontend
npm run dev
```

**With Docker:**
```bash
cp .env.example .env
# paste your key into ALCHEMY_API_KEY
docker-compose up -d
```

### 5. Open it

- Frontend: http://localhost:5173
- Backend health check: http://localhost:3000/health

In dev mode, the dashboard's "Dev tools" panel has a button to broadcast a
fake whale transaction so you can see the feed working before a real one
comes in (`GET /api/test-whale` on the backend does the same thing).

## Whale severity tiers

Configurable via the frontend's `.env.local`: transactions are color-coded as
**Whale**, **Big Whale**, or **Mega Whale** based on their USD value
(`VITE_WHALE_THRESHOLD_USD`, `VITE_BIG_WHALE_THRESHOLD_USD`,
`VITE_MEGA_WHALE_THRESHOLD_USD`).

## Deploying for free (Vercel + Render)

The backend needs a process that stays alive 24/7 to listen for new blocks,
which rules out Vercel's serverless functions for it. Split the deploy:
**Vercel for the frontend**, **Render for the backend**.

### 1. Backend on Render

1. [render.com](https://render.com) → **New → Blueprint** → connect this repo.
   Render reads `render.yaml` at the repo root and configures the service
   automatically (Node, `backend/` as root, free plan, health check on
   `/health`).
2. When prompted for env vars, set:
   - `ALCHEMY_API_KEY` — your key from [dashboard.alchemy.com](https://dashboard.alchemy.com/)
   - `CORS_ORIGIN` — leave a placeholder for now (e.g. `http://localhost:5173`),
     you'll update it once the Vercel URL exists (step 3)
3. Deploy. Once live, copy the service URL Render gives you
   (`https://whale-tracker-backend-xxxx.onrender.com`) — you'll need it next.

   Free tier note: the service sleeps after ~15 min of inactivity; the first
   request after a nap takes 30-60s to wake it up.

### 2. Frontend on Vercel

1. [vercel.com](https://vercel.com) → **Add New → Project** → import this repo.
2. In the import screen, set **Root Directory** to `frontend`. Vercel
   auto-detects Vite — no other config needed.
3. Add an environment variable: `VITE_API_URL` = the Render URL from step 1.
4. Deploy. Vercel gives you a URL like `https://whale-tracker-xxxx.vercel.app`.

### 3. Close the loop

Go back to the Render service → Environment → set `CORS_ORIGIN` to the exact
Vercel URL from step 2 → save (triggers a redeploy). Without this, the
backend will reject the frontend's requests with a CORS error.
