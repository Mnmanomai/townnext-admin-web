/** 32 lower-case hex characters, not all zeros (S1-00 §4.4). */
export function newTraceId(): string {
  const bytes = new Uint8Array(16);
  do crypto.getRandomValues(bytes);
  while (bytes.every((b) => b === 0));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
