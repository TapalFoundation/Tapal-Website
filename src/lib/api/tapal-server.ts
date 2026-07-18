import "server-only";
import type { components } from "@/generated/tapal-server";
import { readServerEnvironment } from "@/lib/env/server";

export type ServiceVersionResponse =
  components["schemas"]["ServiceVersionResponse"];

export async function getTapalServerVersion(signal?: AbortSignal) {
  const { tapalApiBaseUrl } = readServerEnvironment();
  const endpoint = new URL("/api/version", tapalApiBaseUrl);
  const response = await fetch(endpoint, {
    cache: "no-store",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Tapal Server returned ${response.status} for ${endpoint.pathname}.`);
  }

  return (await response.json()) as ServiceVersionResponse;
}
