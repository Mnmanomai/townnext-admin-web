// Server only. The admin session token lives in an HttpOnly cookie on the admin domain and is
// sent to the API as a bearer token (S1-00 §3).
import { ApiError, type ApiFetchOptions } from "@/lib/shared/server";
import type { Lang } from "@/lib/shared";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiRequest } from "./api";

export const SESSION_COOKIE = "tn_admin";
export const LOGIN_COOKIE = "tn_admin_login";

export type Me = {
  id: number;
  name: string;
  email: string;
  role_id: number;
  role_name: string;
  is_super_admin: boolean;
  pages: Record<string, "read" | "write">;
  actions: string[];
  last_signed_in_at: string | null;
};

export async function sessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

export async function setSession(token: string, expiresAt: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Calls the API as the signed-in admin; a 401 sends the admin to sign-in. */
export async function adminFetch<T>(lang: Lang, path: string, options: ApiFetchOptions = {}) {
  const token = await sessionToken();
  if (!token) redirect(`/${lang}/login`);
  const { apiFetch } = await apiRequest(lang);
  try {
    return await apiFetch<T>(path, { ...options, token });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect(`/${lang}/login?expired=1`);
    throw error;
  }
}

export async function getMe(lang: Lang): Promise<Me> {
  return (await adminFetch<Me>(lang, "/v1/admin/me")).data;
}

export function level(me: Me, page: string): "none" | "read" | "write" {
  return me.pages[page] ?? "none";
}

export function can(me: Me, action: string): boolean {
  return me.actions.includes(action);
}
