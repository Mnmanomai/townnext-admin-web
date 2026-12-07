// Server only: the browser never calls the Go API (S1-00 §3).
import type { Lang } from "@townnext/shared";
import { createApiRequest, serverEnv } from "@townnext/shared/server";
import { headers } from "next/headers";
import { cache } from "react";

/**
 * The API client of one request: its calls share one trace ID.
 * Pages and layouts: `cache` gives the whole render the same client.
 * Server Actions and route handlers: call it once and reuse the result,
 * because `cache` does not work outside rendering.
 */
export const apiRequest = cache(async (lang: Lang) =>
  createApiRequest({
    baseUrl: serverEnv("API_BASE_URL"),
    internalKey: serverEnv("INTERNAL_KEY"),
    clientIp: (await headers()).get("cf-connecting-ip") ?? "127.0.0.1",
    lang,
  }),
);
