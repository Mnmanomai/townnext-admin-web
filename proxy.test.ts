import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { config, proxy } from "./proxy";

describe("language redirect", () => {
  it.each([
    ["th-TH,th;q=0.9,en;q=0.8", undefined, "/th"],
    ["en-US,en;q=0.9,th;q=0.8", undefined, "/en"],
    ["th-TH,th;q=0.9", "lang=en", "/en"],
  ])("Accept-Language %s, cookie %s goes to %s", (language, cookie, path) => {
    const headers = new Headers({ "accept-language": language });
    if (cookie) headers.set("cookie", cookie);

    const response = proxy(new NextRequest("http://localhost/", { headers }));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`http://localhost${path}`);
  });

  it("only runs for /", () => {
    expect(config.matcher).toBe("/");
  });
});
