"use client";

import type { Lang } from "@/lib/shared";
import { useActionState } from "react";
import { Button, Field, Note } from "@/components/ui";
import type { MsgKey } from "@/lib/i18n";
import { loginAction, type LoginState } from "./actions";

type Texts = Record<MsgKey, string>;

export function LoginForm({ lang, tx, expired }: { lang: Lang; tx: Texts; expired: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  const step = state.step;
  const err = (k: string) =>
    state.errors?.[k] ? (tx[`err.${state.errors[k]}` as MsgKey] ?? tx["err.generic"]) : undefined;

  const title = !step
    ? tx["login.title"]
    : step === "change_password"
      ? tx["login.change.title"]
      : step === "setup_totp"
        ? tx["login.setup.title"]
        : tx["login.totp.title"];

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="intent" value={step ?? "password"} />
      <h1 className="text-lg font-semibold">{title}</h1>
      {expired && !step && !state.message && <Note tone="amber">{tx["login.expired"]}</Note>}
      {state.message && state.ok === false && (
        <Note tone="red">
          {state.message}
          {state.traceRef && (
            <span className="ml-1 text-xs opacity-70">
              ({tx["common.ref"]} {state.traceRef})
            </span>
          )}
        </Note>
      )}

      {!step && (
        <>
          <Field
            label={tx["login.email"]}
            name="email"
            type="email"
            autoComplete="username"
            required
            error={err("email")}
          />
          <Field
            label={tx["login.password"]}
            name="password"
            type="password"
            autoComplete="current-password"
            required
            error={err("password")}
          />
          <Button type="submit" className="w-full" disabled={pending}>
            {tx["login.submit"]}
          </Button>
        </>
      )}

      {step === "change_password" && (
        <>
          <p className="text-sm text-zinc-600">{tx["login.change.hint"]}</p>
          <Field
            label={tx["login.change.new"]}
            name="new_password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
            error={err("new_password") ?? err("password")}
          />
          <Button type="submit" className="w-full" disabled={pending}>
            {tx["login.change.submit"]}
          </Button>
        </>
      )}

      {step === "setup_totp" && (
        <>
          <p className="text-sm text-zinc-600">{tx["login.setup.hint"]}</p>
          {state.qr && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={state.qr}
              alt="QR"
              width={200}
              height={200}
              className="mx-auto rounded-md border border-zinc-200"
            />
          )}
          <div className="text-center text-xs text-zinc-500">
            {tx["login.setup.secret"]}
            <code className="mt-1 block font-mono text-sm tracking-wider break-all text-zinc-900">
              {state.secret}
            </code>
          </div>
          <input type="hidden" name="qr" value={state.qr ?? ""} />
          <input type="hidden" name="secret" value={state.secret ?? ""} />
        </>
      )}

      {(step === "setup_totp" || step === "totp") && (
        <>
          {step === "totp" && <p className="text-sm text-zinc-600">{tx["login.totp.hint"]}</p>}
          <Field
            label={tx["login.code"]}
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            autoFocus
          />
          <Button type="submit" className="w-full" disabled={pending}>
            {tx["login.verify"]}
          </Button>
        </>
      )}

      {step && (
        <a
          href={`/${lang}/login`}
          className="block text-center text-sm text-zinc-500 hover:underline"
        >
          {tx["login.restart"]}
        </a>
      )}
    </form>
  );
}
