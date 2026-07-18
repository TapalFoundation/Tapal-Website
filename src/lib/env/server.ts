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
  } catch (error) {
    throw new Error("TAPAL_API_BASE_URL must be an absolute URL.", { cause: error });
  }

  if (tapalApiBaseUrl.protocol !== "https:" && tapalApiBaseUrl.hostname !== "localhost") {
    throw new Error("TAPAL_API_BASE_URL must use HTTPS outside local development.");
  }

  return { tapalApiBaseUrl };
}
