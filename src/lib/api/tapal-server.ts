import "server-only";
import type { components } from "@/generated/tapal-server";
import { readServerEnvironment } from "@/lib/env/server";

export type ServiceVersionResponse =
  components["schemas"]["ServiceVersionResponse"];

const MAX_VERSION_RESPONSE_BYTES = 16 * 1024;
const VERSION_REQUEST_TIMEOUT_MS = 5_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidDateTime(value: string): boolean {
  const parts = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|[+-]\d{2}:\d{2})$/.exec(value);
  if (!parts) return false;

  const year = Number(parts[1]);
  const month = Number(parts[2]);
  const day = Number(parts[3]);
  const hour = Number(parts[4]);
  const minute = Number(parts[5]);
  const second = Number(parts[6]);
  const offset = parts[7] ?? "";
  const offsetHour = offset === "Z" ? 0 : Number(offset.slice(1, 3));
  const offsetMinute = offset === "Z" ? 0 : Number(offset.slice(4, 6));
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  // Date.parse normalizes some impossible calendar dates instead of rejecting them.
  return (
    month >= 1 && month <= 12 &&
    day >= 1 && day <= (daysInMonth[month - 1] ?? 0) &&
    hour <= 23 && minute <= 59 && second <= 59 &&
    offsetHour <= 23 && offsetMinute <= 59 &&
    Number.isFinite(Date.parse(value))
  );
}

function parseServiceVersionResponse(value: unknown): ServiceVersionResponse {
  if (
    !isRecord(value) ||
    value.service !== "Tapal Server" ||
    !isNonEmptyString(value.version) ||
    !isNonEmptyString(value.environment) ||
    !isNonEmptyString(value.generatedAtUtc) ||
    !isValidDateTime(value.generatedAtUtc)
  ) {
    throw new Error("Tapal Server returned an invalid /api/version response.");
  }

  return {
    service: value.service,
    version: value.version,
    environment: value.environment,
    generatedAtUtc: value.generatedAtUtc,
  };
}

async function readBoundedVersionPayload(response: Response): Promise<unknown> {
  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error("Tapal Server returned an empty /api/version response.");
  }

  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_VERSION_RESPONSE_BYTES) {
        try {
          await reader.cancel();
        } catch {
          // Preserve the size error even if the upstream stream cannot cancel.
        }
        throw new Error("Tapal Server /api/version response exceeded the size limit.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as unknown;
  } catch {
    // JSON.parse errors can quote untrusted response text; never retain that cause.
    throw new Error("Tapal Server returned malformed /api/version JSON.");
  }
}

export async function getTapalServerVersion(signal?: AbortSignal) {
  const { tapalApiBaseUrl } = readServerEnvironment();
  const endpoint = new URL("/api/version", tapalApiBaseUrl);
  const requestSignal = signal
    ? AbortSignal.any([signal, AbortSignal.timeout(VERSION_REQUEST_TIMEOUT_MS)])
    : AbortSignal.timeout(VERSION_REQUEST_TIMEOUT_MS);
  const response = await fetch(endpoint, {
    cache: "no-store",
    redirect: "error",
    headers: { Accept: "application/json" },
    signal: requestSignal,
  });

  if (!response.ok) {
    throw new Error(`Tapal Server returned ${response.status} for ${endpoint.pathname}.`);
  }
  if (response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") {
    throw new Error("Tapal Server returned a non-JSON /api/version response.");
  }

  const payload = await readBoundedVersionPayload(response);
  return parseServiceVersionResponse(payload);
}
