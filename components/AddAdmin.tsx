"use client";

import { useActionState, useRef } from "react";
import { createAdminAction } from "@/app/[lang]/(console)/actions";
import type { FormState } from "@/lib/form";
import { CreatedPassword } from "./CreateAdminResult";
import { Button, Field, Note } from "./ui";

export function AddAdmin({
  lang,
  roles,
  tx,
}: {
  lang: string;
  roles: { id: number; name: string }[];
  tx: {
    add: string;
    name: string;
    email: string;
    role: string;
    created: string;
    cancel: string;
    save: string;
    close: string;
  };
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [state, run, pending] = useActionState<FormState, FormData>(createAdminAction, {});
  const done = state.ok && state.data?.password;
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
            <CreatedPassword state={state} label={tx.created} />
          ) : (
            <>
              <Field label={tx.name} name="name" required maxLength={100} />
              <Field label={tx.email} name="email" type="email" required />
              <label className="block space-y-1.5">
                <span className="text-sm font-medium">{tx.role}</span>
                <select
                  name="role_id"
                  required
                  className="block h-9 w-full rounded-md border border-zinc-200 bg-white px-2 text-sm"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </label>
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
