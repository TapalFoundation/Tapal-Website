# Tapal Website

Public open-source Next.js 16.5.3 showcase website for Tapal (`TapalFoundation/Tapal-Website`, Apache-2.0, brand and feature showcase only). This repository currently contains only
an initial architecture baseline: route groups, legal placeholders, health
surface, strict TypeScript/ESLint gates, server-only environment validation, and
a typed boundary for the private Tapal Server API.

## Development

Canonical showcase origins (overridable via `NEXT_PUBLIC_SITE_URL`):
- Dev preview: `https://dev.tapal.innvt.in` (`noindex, nofollow` enabled automatically for `dev.*` hosts).
- Production: `https://tapal.innvt.in` (permanent Innvt canonical URL).

```bash
npm ci
npm run check
npm run test
npm run dev
```

Copy `.env.example` to a local ignored environment file and configure the API
base URL before calling server-backed routes. It must be an origin (scheme,
host and optional port), without credentials, path, query or fragment; the typed
adapter appends `/api/version`. Its `http://localhost:8080` value
matches Server's Docker Compose port and the explicit direct-run command in the
Server README; plain `dotnet run` without that URL setting may use another port.
The current public routes do not require the API to be running. The version
adapter is not called by any current Website route; its checked-in contract does
not establish a production Server integration. `npm run test` (also run by
`npm run check`) exercises the environment URL/TLS validation, mocked
`/api/version` adapter, `/api/health` self-liveness route, and static
response-header builder in memory; it does not prove live Server connectivity or
deployed ingress/CDN behavior.
`GET /api/health` is a request-time, non-cached Website self-liveness check.
Its `healthy` response means this Website process answered the request; it does
not prove Tapal Server connectivity, API correctness, storage readiness, or the
readiness of any future Server-backed page. Do not use it as a whole-system
readiness signal.

## Response policy

`next.config.ts` applies a primarily self-origin static Content Security Policy
to Website responses and sends a one-year HSTS header outside development. The static-page
policy follows the pinned Next.js 16.5.3 guidance and currently permits inline
scripts/styles; a stricter nonce policy would require request-time rendering of
all pages. HSTS intentionally omits `includeSubDomains` and `preload` until the
whole domain inventory and HTTPS ingress are approved; it applies to every
production-mode host this instance serves, including staging hosts. Verify the final CSP,
HSTS, cache and TLS behavior at the deployed ingress/CDN before release.

## Server Contract

`contracts/tapal-server.openapi.json` is the promoted API contract from the
private Server repository (`Tapal.Api | v1`), currently declaring
`/api/version`, `/api/v1/assistant/text-transform/capabilities`, and
`/api/v1/assistant/text-transform`. `npm run generate:api` creates the checked-in
TypeScript declarations in `src/generated`; `npm run check:api` regenerates
into a temporary directory outside the Website repository and compares bytes
without changing the checked-in contract or declarations. It fails when the
generated client surface is stale, but permits consistent uncommitted changes
to both the contract and declarations. Contract promotion is intentionally an
explicit cross-repository operation so a Server change cannot silently alter
the Website at build time. Generated TypeScript declarations do not validate
network data at runtime. `src/lib/api/tapal-server.ts` currently exposes only
the dormant `/api/version` adapter (not called by any current Website route),
which accepts only a successful JSON response with the expected Tapal Server
identity, required non-empty fields and a parseable timestamp. It rejects
redirects, caps the response at 16 KiB and times out after five seconds; bad
content fails with a stable error rather than being cast to a trusted model.
The Website health route remains independent of this optional Server request.

`npm run check:architecture` parses `src` modules and their imports. Server
environment and generated contract types may enter only through
`src/lib/api/tapal-server.ts`;
all direct network fetches belong in that server-only adapter and must use an
explicit `cache: "no-store"` fetch policy and reject redirects. Update the typed adapter and its guard
when adding a Server endpoint. This is a syntactic architecture check, not a
security sandbox for arbitrary dynamic code.

## Structure

- `src/app/(marketing)`: public product routes.
- `src/app/(legal)`: legal and policy routes.
- `src/app/api`: Website-owned route handlers only.
- `src/components`: shared presentation components.
- `src/lib/api`: private Server access boundary.
- `src/lib/env`: validated server-only configuration.
- `contracts`: promoted, versioned Server OpenAPI documents.
- `src/generated`: generated API declarations; never edit these by hand.

This Website repository is public open-source (Apache-2.0, showcase-only) and
maintains an independent Git history from the public App (`TapalFoundation/Tapal`)
and strictly private Server (`TapalFoundation/Tapal-Server`) and Tools
(`TapalFoundation/Tapal-Tools`) repositories.
