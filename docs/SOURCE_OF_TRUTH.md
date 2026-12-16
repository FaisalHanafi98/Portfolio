# Portfolio — Source of Truth

This file is the entry point for repository documentation. If a document conflicts
with executable files, the executable files take precedence.

## Runtime

- Local backend profile: `dev` (H2 in-memory, port `8081`).
- Local backend start: `cd backend && ./gradlew bootRun` (PowerShell: `.\gradlew.bat bootRun`).
- Local health check: `http://localhost:8081/actuator/health`.
- Local API example: `http://localhost:8081/api/v1/projects`.
- Actuator and Prometheus endpoints stay private in production.

## Documentation map

| Document | Purpose |
|---|---|
| [README](../README.md) | Project overview, stack, endpoints and commands |
| [Cloudflare Pages](CLOUDFLARE_PAGES.md) | Static hosting setup and API snapshot regeneration |
| [Product requirements](PORTFOLIO_PRD.md) | Application behaviour and content contracts |
| [Roadmap](PORTFOLIO_ROADMAP.md) | Proposed future work |
| [Windows setup](WINDOWS_SETUP_GUIDE.md) | Local environment notes for Windows |

## Deployment

- Production is a static Vite build hosted on Cloudflare Pages (free plan).
- Read-only API data is snapshotted into `frontend/src/api/snapshots/v1` by
  `frontend/scripts/snapshot-api.mjs`; the static build (`npm run build:static`)
  bundles those `.json` snapshots into the JavaScript output.
- `frontend/public/_redirects` handles single-page-application deep links and
  `frontend/public/_headers` sets security and cache headers.
- GitHub CI (`.github/workflows/ci.yml`) verifies backend, frontend and
  container behaviour.
- The Nginx + Spring Boot Compose setup remains available for local or
  self-hosted use on port `8080` with the frontend on port `3000`.
- A dynamic VPS deployment is on hold; the public site does not depend on it.

## Local PostgreSQL rehearsal

Run `docker compose up --build -d` on a machine with a running Docker engine.
Compose uses the PostgreSQL-compatible `prod` profile on port 8080, with the
frontend on port 3000 proxying `/api/` to the backend. Standalone development
uses the `dev` profile on port 8081.

Verify `http://localhost:3000/api/v1/health`, `/api/v1/projects`, `/api/v1/status`,
`/api/v1/analytics/summary` and `/api/v1/projects/creams`. Open
`http://localhost:3000/projects/creams`, `/status` and `/analytics` to exercise
direct navigation. Stop with `docker compose down`.

## Verification

From `frontend/`:

```bash
npm ci
npm test            # content-state and analytics tracker tests
npm run lint
npm run build       # production build, including API snapshots
npm run test:e2e    # Playwright browser journeys (needs local backend)
```

For browser tests, start the backend with Java 21, then run
`npx --no-install playwright install chromium` and `npm run test:e2e`. Set
`PLAYWRIGHT_CHANNEL=chrome` to use installed Chrome, or
`PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000` to target the Compose stack.

Backend tests run with `cd backend && ./gradlew test`.
