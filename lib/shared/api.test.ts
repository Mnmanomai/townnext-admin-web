import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, createApiRequest } from "./api";

const settings = {
  baseUrl: "http://127.0.0.1:8080/",
  internalKey: "test-key",
  clientIp: "203.0.113.7",
  lang: "th",
} as const;

const answer = (status: number, body: unknown) =>
  new Response(typeof body === "string" ? body : JSON.stringify(body), { status });

const ok = (data: unknown, meta?: unknown) =>
  answer(200, { trace_id: "x", code: "ok", message: "ok", data, meta });

const fetchMock = vi.fn<typeof fetch>();
const sentHeaders = (call: number) => new Headers(fetchMock.mock.calls[call][1]?.headers);

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("apiFetch", () => {
  it("sends the headers, with one trace ID for all calls of a request", async () => {
    fetchMock.mockImplementation(async () => ok({}));
    const { apiFetch } = createApiRequest(settings);

    await apiFetch("/v1/health");
    await apiFetch("/v1/public/things", { method: "POST", body: { a: 1 }, token: "t0" });

    for (const call of [0, 1]) {
      const headers = sentHeaders(call);
      expect(headers.get("X-Internal-Key")).toBe("test-key");
      expect(headers.get("X-Client-IP")).toBe("203.0.113.7");
      expect(headers.get("Accept-Language")).toBe("th");
      expect(headers.get("X-Trace-ID")).toMatch(/^[0-9a-f]{32}$/);
    }
    expect(sentHeaders(0).get("X-Trace-ID")).toBe(sentHeaders(1).get("X-Trace-ID"));
    expect(fetchMock.mock.calls[0][0]).toBe("http://127.0.0.1:8080/v1/health");
    expect(sentHeaders(1).get("Authorization")).toBe("Bearer t0");
    expect(fetchMock.mock.calls[1][1]?.body).toBe('{"a":1}');
  });

  it("gives separate requests separate trace IDs", () => {
    expect(createApiRequest(settings).traceId).not.toBe(createApiRequest(settings).traceId);
  });

  it("returns data and the list meta", async () => {
    fetchMock.mockResolvedValue(ok([1, 2], { page: 1, page_size: 20, total: 2 }));
    const result = await createApiRequest(settings).apiFetch<number[]>("/v1/public/things");
    expect(result.data).toEqual([1, 2]);
    expect(result.meta).toEqual({ page: 1, page_size: 20, total: 2 });
  });

  it("throws a typed error for an error envelope", async () => {
    fetchMock.mockResolvedValue(
      answer(404, {
        trace_id: "4bf92f3577b34da6a3ce929d0e0e4736",
        code: "not_found",
        message: "ไม่พบข้อมูลที่ต้องการ",
        data: null,
        errors: { code: "unknown" },
      }),
    );
    const error = await createApiRequest(settings)
      .apiFetch("/v1/public/things/1")
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 404,
      code: "not_found",
      message: "ไม่พบข้อมูลที่ต้องการ",
      errors: { code: "unknown" },
      trace_id: "4bf92f3577b34da6a3ce929d0e0e4736",
    });
  });

  it.each([
    ["a network error", () => Promise.reject(new TypeError("refused")), 0],
    ["an answer that is not JSON", async () => answer(502, "<html>"), 502],
    ["JSON that is not an envelope", async () => answer(200, null), 200],
  ])("reports %s as unreachable", async (_name, reply, status) => {
    fetchMock.mockImplementation(reply);
    const { apiFetch, traceId } = createApiRequest(settings);
    await expect(apiFetch("/v1/health")).rejects.toMatchObject({
      status,
      code: "unreachable",
      trace_id: traceId,
    });
  });

  it("fails clearly without an API address", async () => {
    const { apiFetch } = createApiRequest({ ...settings, baseUrl: undefined });
    await expect(apiFetch("/v1/health")).rejects.toThrow("API_BASE_URL is not set");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
