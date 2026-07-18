# Tapal Website

Private Next.js web surface for Tapal. This repository currently contains only
the production architecture baseline: route groups, legal placeholders, health
surface, strict TypeScript/ESLint gates, server-only environment validation, and
a typed boundary for the private Tapal Server API.

## Development

```bash
npm ci
npm run check
npm run dev
```

Copy `.env.example` to a local ignored environment file and configure the API
base URL before calling server-backed routes. The current public routes do not
require the API to be running.

## Server Contract

`contracts/tapal-server.openapi.json` is the promoted API contract from the
private Server repository. `npm run generate:api` creates the checked-in
TypeScript declarations in `src/generated`; `npm run check:api` fails when the
generated client surface is stale. Contract promotion is intentionally an
explicit cross-repository operation so a Server change cannot silently alter
the Website at build time.

## Structure

- `src/app/(marketing)`: public product routes.
- `src/app/(legal)`: legal and policy routes.
- `src/app/api`: Website-owned route handlers only.
- `src/components`: shared presentation components.
- `src/lib/api`: private Server access boundary.
- `src/lib/env`: validated server-only configuration.
- `contracts`: promoted, versioned Server OpenAPI documents.
- `src/generated`: generated API declarations; never edit these by hand.

The Website remains private and has an independent Git history from the public
App and private Server repositories.
