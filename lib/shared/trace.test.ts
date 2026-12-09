import { expect, it } from "vitest";
import { newTraceId } from "./trace";

it("makes 32 lower-case hex characters, different each time", () => {
  const ids = new Set(Array.from({ length: 100 }, newTraceId));
  expect(ids.size).toBe(100);
  for (const id of ids) expect(id).toMatch(/^(?!0{32})[0-9a-f]{32}$/);
});
