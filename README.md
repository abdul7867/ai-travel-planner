# AI Travel Planner

AI-powered travel planning monorepo with a TypeScript Express backend and a React + Vite frontend.

Repository: https://github.com/abdul7867/ai-travel-planner.git

## Current Release Status

This repository is not production-ready yet based on the latest verification run.

See full report: [docs/PRODUCTION_READINESS.md](docs/PRODUCTION_READINESS.md)
See deployment gate list: [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md)

## Monorepo Structure

```text
ai-travel-planner/
	backend/   Express API (TypeScript, Jest, MongoDB, Redis, AI providers)
	client/    React app (Vite, TypeScript, React Query, Zustand)
	addon/     Internal/reference material (excluded from readiness review)
```

## Tech Stack

- Backend: Node.js, Express, TypeScript, Mongoose, Redis, Jest
- Frontend: React 19, TypeScript, Vite, ESLint
- AI/ML: Hugging Face and OpenAI integrations
- Docs and API tooling: Swagger

## Quick Start

### 1) Clone

```bash
git clone https://github.com/abdul7867/ai-travel-planner.git
cd ai-travel-planner
```

### 2) Install dependencies

```bash
cd backend && npm install
cd ../client && npm install
```

### 3) Configure environment

Backend env template is in `backend/.env.example`.

At minimum, configure these in `backend/.env`:

- `NODE_ENV`
- `PORT`
- `MONGODB_URI`
- `JWT_SECRET`
- `REDIS_URL`
- `CORS_ORIGIN`
- `ITINERARY_PROVIDER`
- `EMBEDDING_PROVIDER`
- `HUGGINGFACE_API_TOKEN` or `OPENAI_API_KEY` (depending on provider choice)

### 4) Run development servers

Backend:

```bash
cd backend
npm run dev
```

Frontend:

```bash
cd client
npm run dev
```

## Verification Commands

Run these before pushing:

```bash
cd backend
npm run build
npm test

cd ../client
npm run build
npm run lint
```

## API Overview

Representative endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/trips`
- `POST /api/trips`
- `POST /api/search/my-trips`
- `POST /api/search/discover`
- `GET /health`

## Notes

- The `addon` directory was intentionally excluded from the production-readiness review.
- Current blockers and remediation steps are documented in [docs/PRODUCTION_READINESS.md](docs/PRODUCTION_READINESS.md).

## License

MIT
