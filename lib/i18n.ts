import { createT, type Lang } from "@/lib/shared";
import en from "@/messages/en.json";
import th from "@/messages/th.json";

export type MsgKey = keyof typeof en;

export const t = createT<typeof en>({ th, en });

/** t with {name} placeholders. */
export function tf(lang: Lang, key: MsgKey, vars: Record<string, string | number>): string {
  return t(lang, key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
}

/** For keys built at run time (status, page and action codes); falls back to the raw code. */
export function td(lang: Lang, key: string, fallback = key): string {
  const all = (lang === "th" ? th : en) as Record<string, string>;
  return all[key] ?? fallback;
}

/** Text for a field error code from the API. */
export function fieldError(lang: Lang, code: string | undefined): string | undefined {
  if (!code) return undefined;
  return td(lang, `err.${code}`, t(lang, "err.generic"));
}
