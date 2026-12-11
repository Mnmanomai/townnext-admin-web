"use client";

import { createAgentAction } from "@/app/[lang]/(console)/actions";
import type { FormState } from "@/lib/form";
import { useActionState, useRef } from "react";
import { Button, Field, Note } from "../ui";

export function AddAgent({
  lang,
  tx,
  errText,
}: {
  lang: string;
  errText: Record<string, string>;
  tx: {
    add: string;
    name: string;
    phone: string;
    email: string;
    hint: string;
    done: string;
    smsFailed: string;
    cancel: string;
    save: string;
    close: string;
  };
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [state, run, pending] = useActionState<FormState, FormData>(createAgentAction, {});
  const done = state.ok === true;
  const err = (field: string) => {
    const code = state.errors?.[field];
    return code ? (errText[code] ?? code) : undefined;
  };
  return (
    <>
      <Button onClick={() => ref.current?.showModal()}>{tx.add}</Button>
      <dialog
        ref={ref}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl p-0 backdrop:bg-black/40"
      >
        <form action={run} className="space-y-4 p-5">
          <input type="hidden" name="lang" value={lang} />
          <h2 className="text-base font-semibold">{tx.add}</h2>
          {state.ok === false && state.message && <Note tone="red">{state.message}</Note>}
          {done ? (
            <Note tone={state.data?.sms_sent === "false" ? "amber" : "blue"}>
              {state.data?.sms_sent === "false" ? tx.smsFailed : tx.done}
            </Note>
          ) : (
            <>
              <p className="text-sm text-zinc-500">{tx.hint}</p>
              <Field
                label={tx.name}
                name="name"
                required
                minLength={2}
                maxLength={100}
                error={err("name")}
              />
              <Field label={tx.phone} name="phone" type="tel" required error={err("phone")} />
              <Field label={tx.email} name="email" type="email" error={err("email")} />
            </>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                ref.current?.close();
                if (done) window.location.reload();
              }}
            >
              {done ? tx.close : tx.cancel}
            </Button>
            {!done && (
              <Button type="submit" disabled={pending}>
                {tx.save}
              </Button>
            )}
          </div>
        </form>
      </dialog>
    </>
  );
}
