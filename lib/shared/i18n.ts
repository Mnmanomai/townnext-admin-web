export const LANGS = ["th", "en"] as const;
export type Lang = (typeof LANGS)[number];

export const isLang = (value: string): value is Lang =>
  (LANGS as readonly string[]).includes(value);

/** Builds an app's `t(lang, key)` from its message files; th and en must have the same keys. */
export function createT<M extends Record<string, string>>(messages: Record<Lang, M>) {
  return (lang: Lang, key: keyof M & string): string => messages[lang][key];
}

/** Language of `/`: the `lang` cookie, else the first of th/en in Accept-Language (D-066). */
export function pickLang(cookie: string | undefined, header: string | null): Lang {
  if (cookie && isLang(cookie)) return cookie;
  const preferred = (header ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { lang: tag.split("-")[0], q: q ? Number(q.slice(2)) : 1 };
    })
    .filter((x) => isLang(x.lang) && x.q > 0)
    .sort((a, b) => b.q - a.q); // stable: equal q keeps header order
  return preferred[0]?.lang === "th" ? "th" : "en";
}
