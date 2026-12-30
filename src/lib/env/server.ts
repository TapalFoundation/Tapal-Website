import "server-only";

export interface ServerEnvironment {
  tapalApiBaseUrl: URL;
}

export function readServerEnvironment(): ServerEnvironment {
  const rawApiBaseUrl = process.env.TAPAL_API_BASE_URL;
  if (!rawApiBaseUrl) {
    throw new Error("TAPAL_API_BASE_URL is required for server API requests.");
  }

  let tapalApiBaseUrl: URL;
  try {
    tapalApiBaseUrl = new URL(rawApiBaseUrl);
  } catch {
    // The parser error can retain the configured input; do not expose it.
    throw new Error("TAPAL_API_BASE_URL must be an absolute URL.");
  }

  // The adapter constructs /api/version from the origin. Reject URL parts
  // that would otherwise be silently ignored, and never accept URL credentials.
  // A serialized origin comparison also catches bare ? or # delimiters.
  if (
    tapalApiBaseUrl.username ||
    tapalApiBaseUrl.password ||
    tapalApiBaseUrl.pathname !== "/" ||
    tapalApiBaseUrl.search ||
    tapalApiBaseUrl.hash ||
    tapalApiBaseUrl.href !== `${tapalApiBaseUrl.origin}/`
  ) {
    throw new Error("TAPAL_API_BASE_URL must be an origin without credentials, path, query, or fragment.");
  }

  if (
    tapalApiBaseUrl.protocol !== "https:" &&
    !(tapalApiBaseUrl.protocol === "http:" &&
      tapalApiBaseUrl.hostname === "localhost" &&
      process.env.NODE_ENV === "development")
  ) {
    throw new Error("TAPAL_API_BASE_URL must use HTTPS, or HTTP on localhost for local development.");
  }

  return { tapalApiBaseUrl };
}
