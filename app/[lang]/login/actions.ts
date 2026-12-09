"use server";

import { isLang, type Lang } from "@/lib/shared";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { apiRequest } from "@/lib/api";
import { errorState, str, type FormState } from "@/lib/form";
import { LOGIN_COOKIE, setSession } from "@/lib/session";

type Step = "change_password" | "setup_totp" | "totp";
export type LoginState = FormState & { step?: Step; qr?: string; secret?: string };

const langOf = (fd: FormData): Lang => {
  const l = str(fd, "lang");
  return isLang(l) ? l : "th";
};

async function keepLoginToken(token: string) {
  (await cookies()).set(LOGIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 300, // the login token lives 5 minutes (S1-06 §3)
  });
}

async function loginToken() {
  return (await cookies()).get(LOGIN_COOKIE)?.value ?? "";
}

async function next(lang: Lang, step: Step, token: string): Promise<LoginState> {
  await keepLoginToken(token);
  if (step !== "setup_totp") return { ok: true, step };
  const { apiFetch } = await apiRequest(lang);
  const r = await apiFetch<{ secret: string; otpauth_url: string }>(
    "/v1/public/admin-auth/totp/setup",
    {
      method: "POST",
      body: { login_token: token },
    },
  );
  const qr = await QRCode.toDataURL(r.data.otpauth_url, { margin: 1, width: 200 });
  return { ok: true, step, qr, secret: r.data.secret };
}

export async function loginAction(_: LoginState, fd: FormData): Promise<LoginState> {
  const lang = langOf(fd);
  const intent = str(fd, "intent");
  const { apiFetch } = await apiRequest(lang);
  let session: { token: string; expires_at: string } | undefined;
  try {
    if (intent === "password") {
      const r = await apiFetch<{ step: Step; login_token: string }>("/v1/public/admin-auth/login", {
        method: "POST",
        // Turnstile is checked by the API; locally the fake verifier accepts any token (FAKE_EXTERNAL).
        body: {
          email: str(fd, "email"),
          password: String(fd.get("password") ?? ""),
          turnstile_token: str(fd, "turnstile_token") || "local",
        },
      });
      return await next(lang, r.data.step, r.data.login_token);
    }
    if (intent === "change_password") {
      const r = await apiFetch<{ step: Step; login_token: string }>(
        "/v1/public/admin-auth/change-password",
        {
          method: "POST",
          body: {
            login_token: await loginToken(),
            new_password: String(fd.get("new_password") ?? ""),
          },
        },
      );
      return await next(lang, r.data.step, r.data.login_token);
    }
    const path =
      intent === "setup_totp" ? "/v1/public/admin-auth/totp/confirm" : "/v1/public/admin-auth/totp";
    const r = await apiFetch<{ token: string; expires_at: string }>(path, {
      method: "POST",
      body: { login_token: await loginToken(), code: str(fd, "code") },
    });
    session = r.data;
  } catch (error) {
    const s = errorState(error) as LoginState;
    s.step = intent === "password" ? undefined : (intent as Step);
    if (s.step === "setup_totp") {
      s.qr = str(fd, "qr");
      s.secret = str(fd, "secret");
    }
    return s;
  }
  (await cookies()).delete(LOGIN_COOKIE);
  await setSession(session.token, session.expires_at);
  redirect(`/${lang}`);
}
