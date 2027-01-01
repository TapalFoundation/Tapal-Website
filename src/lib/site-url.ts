export const DEFAULT_DEV_SITE_URL = "https://dev.tapal.innvt.in";
export const CANONICAL_PROD_SITE_URL = "https://tapal.innvt.in";

export function resolveSiteUrl(raw?: string): URL {
  const candidate = (raw ?? process.env.NEXT_PUBLIC_SITE_URL)?.trim();
  const effective = candidate && candidate.length > 0 ? candidate : DEFAULT_DEV_SITE_URL;

  let parsed: URL;
  try {
    parsed = new URL(effective);
  } catch {
    throw new Error("NEXT_PUBLIC_SITE_URL must be an absolute origin URL.");
  }

  if (
    parsed.username ||
    parsed.password ||
    parsed.pathname !== "/" ||
    parsed.search ||
    parsed.hash ||
    parsed.href !== `${parsed.origin}/`
  ) {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must be an origin without credentials, path, query, or fragment.",
    );
  }

  const isLoopbackHttp =
    parsed.protocol === "http:" &&
    (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1");
  if (parsed.protocol !== "https:" && !isLoopbackHttp) {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTPS (except localhost development).");
  }

  return new URL(parsed.origin);
}

export function isPreviewHost(siteUrl: URL): boolean {
  const host = siteUrl.hostname.toLowerCase();
  return host.startsWith("dev.") || host === "localhost" || host === "127.0.0.1";
}

export function resolveRobotsPolicy(siteUrl: URL): { index: boolean; follow: boolean } {
  return isPreviewHost(siteUrl) ? { index: false, follow: false } : { index: true, follow: true };
}
