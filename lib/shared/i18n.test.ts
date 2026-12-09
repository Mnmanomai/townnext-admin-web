import { describe, expect, it } from "vitest";
import { createT, pickLang } from "./i18n";

describe("pickLang", () => {
  it.each([
    [undefined, "th-TH,th;q=0.9,en;q=0.8", "th"],
    [undefined, "en-US,en;q=0.9,th;q=0.8", "en"],
    [undefined, "en;q=0.5,th;q=0.9", "th"],
    [undefined, "fr-FR,th;q=0.2", "th"],
    [undefined, null, "en"],
    ["en", "th-TH", "en"],
    ["th", "en-US", "th"],
    ["xx", "th-TH", "th"],
  ])("cookie %s, header %s gives %s", (cookie, header, want) => {
    expect(pickLang(cookie, header)).toBe(want);
  });
});

describe("createT", () => {
  it("looks up the message in the language", () => {
    const t = createT({ th: { hello: "สวัสดี" }, en: { hello: "Hello" } });
    expect(t("th", "hello")).toBe("สวัสดี");
    expect(t("en", "hello")).toBe("Hello");
  });
});
