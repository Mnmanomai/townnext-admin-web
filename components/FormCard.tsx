"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import type { FormState } from "@/lib/form";
import { Button, Note } from "./ui";

/** A form bound to a Server Action, with the result shown above the button. */
export function FormCard({
  action,
  hidden,
  submitLabel,
  savedLabel,
  children,
  resetOnOk,
  disabled,
  render,
}: {
  action: (s: FormState, fd: FormData) => Promise<FormState>;
  hidden: Record<string, string | number>;
  submitLabel: string;
  savedLabel: string;
  children?: ReactNode;
  resetOnOk?: boolean;
  disabled?: boolean;
  render?: (s: FormState) => ReactNode;
}) {
  const [state, run, pending] = useActionState<FormState, FormData>(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok && resetOnOk) ref.current?.reset();
  }, [state, resetOnOk]);
  return (
    <form ref={ref} action={run} className="space-y-4">
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <fieldset disabled={disabled} className="space-y-4">
        {children}
      </fieldset>
      {render?.(state)}
      {state.ok === false && state.message && (
        <Note tone="red">
          {state.message}
          {state.errors && Object.keys(state.errors).length > 0 && (
            <span className="block text-xs">
              {Object.entries(state.errors)
                .map(([k, v]) => `${k}: ${v}`)
                .join(", ")}
            </span>
          )}
        </Note>
      )}
      {state.ok && !render && <Note>{savedLabel}</Note>}
      {!disabled && (
        <Button type="submit" disabled={pending}>
          {submitLabel}
        </Button>
      )}
    </form>
  );
}
