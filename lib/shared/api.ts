// Server only: the browser never calls the Go API (S1-00 §3).
import type { Lang } from "./i18n";
import { newTraceId } from "./trace";

export type ListMeta = { page: number; page_size: number; total: number };

export type ApiResponse<T> = { data: T; meta?: ListMeta; traceId: string };

export type ApiFetchOptions = {
  method?: string;
  body?: unknown;
  token?: string;
  /** Overrides the trace ID of the request. */
  traceId?: string;
};

export type ApiRequestSettings = {
  baseUrl: string | undefined;
  internalKey: string | undefined;
  /** The visitor's IP, from CF-Connecting-IP. */
  clientIp: string;
  /** The page language. */
  lang: Lang;
  traceId?: string;
};

export type ApiRequest = {
  traceId: string;
  apiFetch: <T>(path: string, options?: ApiFetchOptions) => Promise<ApiResponse<T>>;
};

/**
 * An error answer of the API (S1-00 §4.2). Without a usable answer (network
 * error, timeout, not an envelope) the code is `unreachable`.
 */
export class ApiError extends Error {
  readonly status: number; // 0 = no response
  readonly code: string;
  readonly errors: Record<string, string>;
  readonly trace_id: string;

  constructor(init: {
    status: number;
    code: string;
    message: string;
    errors?: Record<string, string>;
    trace_id: string;
  }) {
    super(init.message);
    this.name = "ApiError";
    this.status = init.status;
    this.code = init.code;
    this.errors = init.errors ?? {};
    this.trace_id = init.trace_id;
  }
}

type Envelope = {
  trace_id?: string;
  code: string;
  message: string;
  data: unknown;
  meta?: ListMeta;
  errors?: Record<string, string>;
};

const TIMEOUT_MS = 5000;

/**
 * Create one per page request, route handler or Server Action: all its
 * `apiFetch` calls share one trace ID (S1-00 §4.4).
 */
export function createApiRequest(settings: ApiRequestSettings): ApiRequest {
  const requestTraceId = settings.traceId ?? newTraceId();

  async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<ApiResponse<T>> {
    const method = options.method ?? "GET";
    const traceId = options.traceId ?? requestTraceId;

    const fail = (status: number, cause: string): ApiError => {
      console.error(`trace_id=${traceId} api ${method} ${path} status=${status} error=${cause}`);
      return new ApiError({ status, code: "unreachable", message: cause, trace_id: traceId });
    };

    if (!settings.baseUrl) throw fail(0, "API_BASE_URL is not set");

    const headers: Record<string, string> = {
      "X-Internal-Key": settings.internalKey ?? "",
      "X-Client-IP": settings.clientIp,
      "X-Trace-ID": traceId,
      "Accept-Language": settings.lang,
    };
    if (options.token) headers.Authorization = `Bearer ${options.token}`;
    if (options.body !== undefined) headers["Content-Type"] = "application/json";

    let response: Response;
    let envelope: Envelope;
    try {
      response = await fetch(`${settings.baseUrl.replace(/\/$/, "")}${path}`, {
        method,
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        cache: "no-store",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      throw fail(0, String(error));
    }
    try {
      envelope = (await response.json()) as Envelope;
      if (typeof envelope?.code !== "string") throw new Error("not an envelope");
    } catch (error) {
      throw fail(response.status, String(error));
    }

    if (!response.ok) {
      console.error(
        `trace_id=${traceId} api ${method} ${path} status=${response.status} code=${envelope.code}`,
      );
      throw new ApiError({
        status: response.status,
        code: envelope.code,
        message: envelope.message,
        errors: envelope.errors,
        trace_id: envelope.trace_id ?? traceId,
      });
    }
    return { data: envelope.data as T, meta: envelope.meta, traceId };
  }

  return { traceId: requestTraceId, apiFetch };
}
