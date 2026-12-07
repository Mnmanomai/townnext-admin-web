// Keep this small: language redirect and headers only (S1-00 §3, D-082).
import { pickLang } from "@townnext/shared";
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const lang = pickLang(request.cookies.get("lang")?.value, request.headers.get("accept-language"));
  return NextResponse.redirect(new URL(`/${lang}`, request.url), 307);
}

export const config = { matcher: "/" };
