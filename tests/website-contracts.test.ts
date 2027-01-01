import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, it } from "node:test";
import { dynamic as healthDynamic, GET as getHealth } from "@/app/api/health/route";
import { getTapalServerVersion } from "@/lib/api/tapal-server";
import { readServerEnvironment } from "@/lib/env/server";
import {
  CANONICAL_PROD_SITE_URL,
  DEFAULT_DEV_SITE_URL,
  isPreviewHost,
  resolveRobotsPolicy,
  resolveSiteUrl,
} from "@/lib/site-url";
import nextConfig from "../next.config";

const originalApiBaseUrl = process.env.TAPAL_API_BASE_URL;
const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const originalNodeEnv = process.env.NODE_ENV;
const originalFetch = globalThis.fetch;

function setEnv(
  name: "TAPAL_API_BASE_URL" | "NEXT_PUBLIC_SITE_URL" | "NODE_ENV",
  value: string | undefined,
) {
  if (value === undefined) {
    Reflect.deleteProperty(process.env, name);
  } else {
    Reflect.set(process.env, name, value);
  }
}

function makeJsonResponse(
  body: string | Uint8Array | Uint8Array[] | null,
  init: { status?: number; contentType?: string | null } = {},
): Response {
  const status = init.status ?? 200;
  const headers = new Headers();
  if (init.contentType !== null) {
    headers.set("Content-Type", init.contentType ?? "application/json");
  }

  if (body === null) {
    return new Response(null, { status, headers });
  }

  const encoder = new TextEncoder();
  const chunks = Array.isArray(body)
    ? body
    : [typeof body === "string" ? encoder.encode(body) : body];

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(chunk);
      }
      controller.close();
    },
  });

  return new Response(stream, { status, headers });
}

afterEach(() => {
  setEnv("TAPAL_API_BASE_URL", originalApiBaseUrl);
  setEnv("NEXT_PUBLIC_SITE_URL", originalSiteUrl);
  setEnv("NODE_ENV", originalNodeEnv);
  globalThis.fetch = originalFetch;
});

describe("readServerEnvironment", () => {
  it("rejects missing or empty TAPAL_API_BASE_URL", () => {
    setEnv("TAPAL_API_BASE_URL", undefined);
    assert.throws(
      () => readServerEnvironment(),
      /TAPAL_API_BASE_URL is required for server API requests\./,
    );

    setEnv("TAPAL_API_BASE_URL", "");
    assert.throws(
      () => readServerEnvironment(),
      /TAPAL_API_BASE_URL is required for server API requests\./,
    );
  });

  it("rejects malformed URLs without leaking raw input", () => {
    setEnv("TAPAL_API_BASE_URL", "not a url SECRET_CANARY");
    assert.throws(
      () => readServerEnvironment(),
      (error: unknown) =>
        error instanceof Error &&
        error.message === "TAPAL_API_BASE_URL must be an absolute URL." &&
        !error.message.includes("SECRET_CANARY"),
    );
  });

  it("rejects credentials, non-root paths, queries, and fragments including bare delimiters", () => {
    setEnv("NODE_ENV", "production");
    const nonCanonical = [
      "https://user:pass@api.tapal.invalid",
      "https://user@api.tapal.invalid",
      "https://api.tapal.invalid/api",
      "https://api.tapal.invalid?x=1",
      "https://api.tapal.invalid?",
      "https://api.tapal.invalid#section",
      "https://api.tapal.invalid#",
    ];

    for (const candidate of nonCanonical) {
      setEnv("TAPAL_API_BASE_URL", candidate);
      assert.throws(
        () => readServerEnvironment(),
        /must be an origin without credentials, path, query, or fragment\./,
        `Expected rejection for ${candidate}`,
      );
    }
  });

  it("enforces HTTPS outside local development and restricts development HTTP to localhost", () => {
    setEnv("TAPAL_API_BASE_URL", "http://localhost:8080");
    for (const mode of ["production", "test", undefined] as const) {
      setEnv("NODE_ENV", mode);
      assert.throws(
        () => readServerEnvironment(),
        /must use HTTPS, or HTTP on localhost for local development\./,
      );
    }

    setEnv("NODE_ENV", "development");
    for (const disallowed of [
      "http://127.0.0.1:8080",
      "http://example.invalid:8080",
      "ftp://localhost:8080",
    ]) {
      setEnv("TAPAL_API_BASE_URL", disallowed);
      assert.throws(
        () => readServerEnvironment(),
        /must use HTTPS, or HTTP on localhost for local development\./,
        `Expected TLS guard rejection for ${disallowed}`,
      );
    }

    setEnv("TAPAL_API_BASE_URL", "http://localhost:8080");
    assert.equal(readServerEnvironment().tapalApiBaseUrl.origin, "http://localhost:8080");

    setEnv("NODE_ENV", "production");
    setEnv("TAPAL_API_BASE_URL", "https://api.tapal.invalid:8443/");
    assert.equal(readServerEnvironment().tapalApiBaseUrl.origin, "https://api.tapal.invalid:8443");
  });
});

describe("getTapalServerVersion", () => {
  it("fetches /api/version with no-store, error redirects, and strips unexpected fields", async () => {
    setEnv("NODE_ENV", "production");
    setEnv("TAPAL_API_BASE_URL", "https://api.tapal.invalid");

    let requestedUrl = "";
    let requestedInit: RequestInit | undefined;
    globalThis.fetch = async (input, init) => {
      requestedUrl = input instanceof URL ? input.href : String(input);
      requestedInit = init;
      return makeJsonResponse(
        JSON.stringify({
          service: "Tapal Server",
          version: "1.0.0",
          environment: "Production",
          generatedAtUtc: "2024-02-29T23:59:59.1234567+05:30",
          unexpectedField: "ignored",
        }),
        { contentType: "application/json; charset=utf-8" },
      );
    };

    const result = await getTapalServerVersion();
    assert.equal(requestedUrl, "https://api.tapal.invalid/api/version");
    assert.equal(requestedInit?.cache, "no-store");
    assert.equal(requestedInit?.redirect, "error");
    assert.deepEqual(requestedInit?.headers, { Accept: "application/json" });
    assert.ok(requestedInit?.signal instanceof AbortSignal);
    assert.deepEqual(result, {
      service: "Tapal Server",
      version: "1.0.0",
      environment: "Production",
      generatedAtUtc: "2024-02-29T23:59:59.1234567+05:30",
    });
  });

  it("validates Gregorian calendar dates including leap years, offsets, and 30-day months", async () => {
    setEnv("NODE_ENV", "development");
    setEnv("TAPAL_API_BASE_URL", "http://localhost:8080");

    const validTimestamps = [
      "2024-02-29T00:00:00Z",
      "2000-02-29T12:34:56Z",
      "2026-04-30T23:59:59+00:00",
      "2026-12-31T23:59:59.5-23:59",
    ];
    for (const generatedAtUtc of validTimestamps) {
      globalThis.fetch = async () =>
        makeJsonResponse(
          JSON.stringify({
            service: "Tapal Server",
            version: "1.0.0",
            environment: "Development",
            generatedAtUtc,
          }),
        );
      const result = await getTapalServerVersion();
      assert.equal(result.generatedAtUtc, generatedAtUtc);
    }

    const invalidTimestamps = [
      "2025-02-29T00:00:00Z",
      "1900-02-29T00:00:00Z",
      "2026-04-31T00:00:00Z",
      "2026-06-31T00:00:00Z",
      "2026-09-31T00:00:00Z",
      "2026-11-31T00:00:00Z",
      "2026-13-01T00:00:00Z",
      "2026-00-10T00:00:00Z",
      "2026-01-00T00:00:00Z",
      "2026-01-32T00:00:00Z",
      "2026-01-01T24:00:00Z",
      "2026-01-01T00:60:00Z",
      "2026-01-01T00:00:60Z",
      "2026-01-01T00:00:00+24:00",
      "2026-01-01T00:00:00+00:60",
      "2026-01-01t00:00:00z",
      "2026-01-01",
    ];
    for (const generatedAtUtc of invalidTimestamps) {
      globalThis.fetch = async () =>
        makeJsonResponse(
          JSON.stringify({
            service: "Tapal Server",
            version: "1.0.0",
            environment: "Development",
            generatedAtUtc,
          }),
        );
      await assert.rejects(
        () => getTapalServerVersion(),
        /invalid \/api\/version response\./,
        `Expected calendar/timestamp rejection for ${generatedAtUtc}`,
      );
    }
  });

  it("rejects non-OK statuses, non-JSON types, empty bodies, invalid schemas, and untrusted JSON leaks", async () => {
    setEnv("NODE_ENV", "development");
    setEnv("TAPAL_API_BASE_URL", "http://localhost:8080");

    globalThis.fetch = async () => makeJsonResponse("BACKEND_SECRET", { status: 503 });
    await assert.rejects(
      () => getTapalServerVersion(),
      (error: unknown) =>
        error instanceof Error &&
        error.message === "Tapal Server returned 503 for /api/version." &&
        !error.message.includes("BACKEND_SECRET"),
    );

    globalThis.fetch = async () =>
      makeJsonResponse("<html>nope</html>", { contentType: "text/html" });
    await assert.rejects(() => getTapalServerVersion(), /non-JSON \/api\/version response\./);

    globalThis.fetch = async () => makeJsonResponse(null);
    await assert.rejects(() => getTapalServerVersion(), /empty \/api\/version response\./);

    globalThis.fetch = async () =>
      makeJsonResponse(new Uint8Array([0xff, 0xfe, 0xfd]));
    await assert.rejects(() => getTapalServerVersion(), /malformed \/api\/version JSON\./);

    globalThis.fetch = async () => makeJsonResponse('{"broken": "RAW_BODY_CANARY"');
    await assert.rejects(
      () => getTapalServerVersion(),
      (error: unknown) =>
        error instanceof Error &&
        error.message === "Tapal Server returned malformed /api/version JSON." &&
        !error.message.includes("RAW_BODY_CANARY"),
    );

    const invalidPayloads: unknown[] = [
      null,
      [],
      { service: "Other", version: "1", environment: "Dev", generatedAtUtc: "2026-01-01T00:00:00Z" },
      { service: "Tapal Server", version: "   ", environment: "Dev", generatedAtUtc: "2026-01-01T00:00:00Z" },
      { service: "Tapal Server", version: "1", environment: "", generatedAtUtc: "2026-01-01T00:00:00Z" },
      { service: "Tapal Server", version: "1", environment: "Dev", generatedAtUtc: 123 },
    ];
    for (const payload of invalidPayloads) {
      globalThis.fetch = async () => makeJsonResponse(JSON.stringify(payload));
      await assert.rejects(() => getTapalServerVersion(), /invalid \/api\/version response\./);
    }
  });

  it("enforces the 16 KiB response size limit, cancels oversized streams, and honors AbortSignal", async () => {
    setEnv("NODE_ENV", "development");
    setEnv("TAPAL_API_BASE_URL", "http://localhost:8080");

    const base = '{"service":"Tapal Server","version":"1.0.0","environment":"Development","generatedAtUtc":"2026-01-01T00:00:00Z","pad":"';
    const suffix = '"}';
    const exactPadLength = 16 * 1024 - base.length - suffix.length;
    const exactPayload = new TextEncoder().encode(`${base}${"a".repeat(exactPadLength)}${suffix}`);
    assert.equal(exactPayload.byteLength, 16 * 1024);

    globalThis.fetch = async () =>
      makeJsonResponse([exactPayload.subarray(0, 8192), exactPayload.subarray(8192)]);
    const exactResult = await getTapalServerVersion();
    assert.equal(exactResult.version, "1.0.0");

    let cancelled = false;
    globalThis.fetch = async () => {
      const oversizedStream = new ReadableStream<Uint8Array>({
        pull(controller) {
          controller.enqueue(new Uint8Array(8192));
          controller.enqueue(new Uint8Array(8193));
        },
        cancel() {
          cancelled = true;
        },
      });
      return new Response(oversizedStream, {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };
    await assert.rejects(() => getTapalServerVersion(), /exceeded the size limit\./);
    assert.equal(cancelled, true);

    const controller = new AbortController();
    controller.abort(new Error("caller-cancelled"));
    globalThis.fetch = async (_input, init) => {
      assert.equal(init?.signal?.aborted, true);
      throw init?.signal?.reason;
    };
    await assert.rejects(() => getTapalServerVersion(controller.signal), /caller-cancelled/);
  });
});

describe("/api/health", () => {
  it("forces dynamic rendering and returns non-cached self-liveness JSON", async () => {
    assert.equal(healthDynamic, "force-dynamic");
    const response = getHealth();
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    assert.deepEqual(await response.json(), {
      status: "healthy",
      service: "Tapal Website",
    });
  });
});

describe("next.config security headers", () => {
  it("sets standalone/hardened defaults and static CSP/security headers", async () => {
    assert.equal(nextConfig.output, "standalone");
    assert.equal(nextConfig.poweredByHeader, false);
    assert.equal(nextConfig.reactStrictMode, true);

    const rules = await nextConfig.headers?.();
    assert.ok(rules && rules.length === 1);
    const rootRule = rules[0];
    assert.equal(rootRule?.source, "/(.*)");

    const headerMap = new Map(rootRule?.headers.map((entry) => [entry.key, entry.value]));
    const csp = headerMap.get("Content-Security-Policy") ?? "";
    assert.match(csp, /default-src 'self'/);
    assert.match(csp, /object-src 'none'/);
    assert.match(csp, /frame-ancestors 'none'/);
    assert.match(csp, /base-uri 'self'/);
    assert.match(csp, /form-action 'self'/);
    assert.equal(headerMap.get("X-Content-Type-Options"), "nosniff");
    assert.equal(headerMap.get("X-Frame-Options"), "DENY");
    assert.equal(headerMap.get("Referrer-Policy"), "strict-origin-when-cross-origin");
    assert.equal(
      headerMap.get("Permissions-Policy"),
      "camera=(), microphone=(), geolocation=(), browsing-topics=()",
    );
  });
});

describe("canonical Innvt site URL & Dockerfile contract", () => {
  it("defaults NEXT_PUBLIC_SITE_URL to https://dev.tapal.innvt.in with noindex/nofollow on dev.* and supports prod override", () => {
    setEnv("NEXT_PUBLIC_SITE_URL", undefined);
    const devUrl = resolveSiteUrl();
    assert.equal(devUrl.origin, DEFAULT_DEV_SITE_URL);
    assert.equal(devUrl.origin, "https://dev.tapal.innvt.in");
    assert.equal(isPreviewHost(devUrl), true);
    assert.deepEqual(resolveRobotsPolicy(devUrl), { index: false, follow: false });

    setEnv("NEXT_PUBLIC_SITE_URL", "https://tapal.innvt.in");
    const prodUrl = resolveSiteUrl();
    assert.equal(prodUrl.origin, CANONICAL_PROD_SITE_URL);
    assert.equal(prodUrl.origin, "https://tapal.innvt.in");
    assert.equal(isPreviewHost(prodUrl), false);
    assert.deepEqual(resolveRobotsPolicy(prodUrl), { index: true, follow: true });

    assert.throws(() => resolveSiteUrl("https://dev.tapal.innvt.in/subpath"), /origin without/);
    assert.throws(() => resolveSiteUrl("http://dev.tapal.innvt.in"), /HTTPS/);
  });

  it("enforces Dockerfile hardening, canonical dev/prod metadata defaults, and /api/health", () => {
    const websiteRoot = resolve(import.meta.dirname, "..");
    const dockerfile = readFileSync(resolve(websiteRoot, "Dockerfile"), "utf8");
    assert.match(dockerfile, /^FROM node:22-alpine AS base/m);
    assert.match(dockerfile, /^RUN npm ci$/m);
    assert.match(dockerfile, /^ARG NEXT_PUBLIC_SITE_URL=https:\/\/dev\.tapal\.innvt\.in$/m);
    assert.match(dockerfile, /^ENV NEXT_PUBLIC_SITE_URL=\$\{NEXT_PUBLIC_SITE_URL\}$/m);
    assert.match(dockerfile, /^USER nextjs$/m);
    assert.match(dockerfile, /^ENV PORT=3000$/m);
    assert.match(dockerfile, /^EXPOSE 3000$/m);
    assert.match(dockerfile, /http:\/\/127\.0\.0\.1:3000\/api\/health/);

    const pkg = JSON.parse(readFileSync(resolve(websiteRoot, "package.json"), "utf8")) as {
      homepage?: string;
    };
    assert.equal(pkg.homepage, "https://tapal.innvt.in");

    const envExample = readFileSync(resolve(websiteRoot, ".env.example"), "utf8");
    assert.match(envExample, /^NEXT_PUBLIC_SITE_URL=https:\/\/dev\.tapal\.innvt\.in$/m);
  });
});
