# Cloudflare Pages deployment

The site is hosted for free on Cloudflare Pages as a static Vite build. The Spring
Boot backend is not run in production; the read-only content it seeds is snapshotted
into `frontend/src/api/snapshots/v1/` and bundled into the JavaScript output.

## How the static API works

- `npm run build:static` loads `.env.static` (`VITE_STATIC_DATA=true`), so
  `frontend/src/api/client.ts` reads the bundled snapshots from
  `frontend/src/api/snapshots/v1` instead of calling `/api/v1/<path>`. The
  standard `npm run build` keeps pointing at a live Spring Boot API for Compose
  and CI.
- `frontend/public/_redirects` sends every unknown route to `/index.html` so React
  Router deep links such as `/projects/creams` work on refresh.
- `frontend/public/_headers` adds basic security and cache headers.
- `frontend/scripts/snapshot-api.mjs` regenerates the JSON snapshots from the local
  dev backend.

## Regenerating the snapshots

When project, skill or experience content changes, start the local backend and run
the snapshot script before committing:

```powershell
# terminal 1 (backend, Java 21, port 8081)
cd backend
.\gradlew.bat bootRun

# terminal 2 (snapshot into frontend/src/api/snapshots/v1)
cd frontend
npm run snapshot:api
npm run test
npm run build:static
```

`STATUS_GITHUB_ENABLED=false` can be set before starting the backend to avoid live
GitHub polling while generating the snapshot. The status page labels the result as a
build-time snapshot (`revision: static-snapshot`).

## Cloudflare Pages project settings

- Repository: `FaisalHanafi98/Portfolio`
- Production branch: `main`
- Root directory: `frontend`
- Build command: `npm run build:static`
- Build output directory: `dist`
- Environment variable: `NODE_VERSION=20`

Then add `faisalhanafi.com` and `www.faisalhanafi.com` under the Pages project's
**Custom domains**. Cloudflare creates the DNS records and certificate automatically
once the domain is active on Cloudflare's nameservers.

## Known limits of the static host

- `POST /api/v1/analytics/events` is not available; the static build skips the
  tracker POST entirely so there are no failed network requests, and the
  `/analytics` page shows the zero-event snapshot.
- `/status` shows the snapshot captured at build time; live uptime, request latency
  and GitHub polling are inactive.
