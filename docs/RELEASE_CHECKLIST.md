# Release Checklist

Use this checklist before tagging/releasing or deploying.

Scope: `backend` + `client` only. `addon` is excluded.

## 1. Code Quality Gates

- [ ] Backend compiles: `cd backend && npm run build`
- [ ] Backend tests pass: `cd backend && npm test`
- [ ] Frontend compiles: `cd client && npm run build`
- [ ] Frontend lint passes: `cd client && npm run lint`

## 2. Security Gates

- [ ] Backend audit has no high/critical: `cd backend && npm audit --audit-level=high`
- [ ] Frontend audit has no high/critical: `cd client && npm audit --audit-level=high`
- [ ] No secrets committed (`.env`, API keys, tokens)

## 3. Environment Readiness

- [ ] `backend/.env` configured from `backend/.env.example`
- [ ] Production-grade `JWT_SECRET` configured
- [ ] Production MongoDB and Redis endpoints configured
- [ ] `CORS_ORIGIN` points to deployed frontend URL
- [ ] Provider tokens configured for selected AI providers

## 4. Runtime / Ops

- [ ] Health endpoint verified (`GET /health`)
- [ ] Logging works and does not expose sensitive data
- [ ] Rate limiting and security headers enabled
- [ ] Background jobs/queues verified (if enabled)

## 5. Documentation / GitHub Hygiene

- [ ] Root README reflects current monorepo usage
- [ ] Production-readiness report updated with latest run data
- [ ] PR description includes test/audit output summary

## 6. Final Go / No-Go Rule

Release only when all checked items pass. Any failed gate means No-Go.