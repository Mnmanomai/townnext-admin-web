"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import type { FormState } from "@/lib/form";
import { Button, Note, TextArea } from "./ui";

type Variant = "primary" | "outline" | "ghost" | "danger";

/** A button that opens a confirm dialog and runs a Server Action (S1-06 §5 confirm dialogs). */
export function ActionDialog({
  action,
  hidden,
  label,
  title,
  text,
  variant = "outline",
  confirmVariant,
  reasonLabel,
  cancelLabel,
  confirmLabel,
  children,
  errTexts,
  small,
}: {
  action: (s: FormState, fd: FormData) => Promise<FormState>;
  hidden: Record<string, string | number>;
  label: string;
  title?: string;
  text?: string;
  variant?: Variant;
  confirmVariant?: Variant;
  reasonLabel?: string;
  cancelLabel: string;
  confirmLabel: string;
  children?: ReactNode;
  /** Field error texts by API code (functions cannot cross to client components). */
  errTexts?: Record<string, string>;
  small?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [state, run, pending] = useActionState<FormState, FormData>(action, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) {
      ref.current?.close();
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <>
      <Button
        type="button"
        variant={variant}
        className={small ? "h-8 px-3 text-xs" : ""}
        onClick={() => ref.current?.showModal()}
      >
        {label}
      </Button>
      <dialog
        ref={ref}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl p-0 backdrop:bg-black/40"
      >
        <form ref={formRef} action={run} className="space-y-4 p-5">
          {Object.entries(hidden).map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
          <h2 className="text-base font-semibold">{title ?? label}</h2>
          {text && <p className="text-sm text-zinc-600">{text}</p>}
          {state.ok === false && state.message && <Note tone="red">{state.message}</Note>}
          {reasonLabel && (
            <TextArea
              label={reasonLabel}
              name="reason"
              required
              maxLength={500}
              error={
                state.errors?.reason
                  ? (errTexts?.[state.errors.reason] ?? state.errors.reason)
                  : undefined
              }
            />
          )}
          {children}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => ref.current?.close()}>
              {cancelLabel}
            </Button>
            <Button
              type="submit"
              variant={confirmVariant ?? (variant === "danger" ? "danger" : "primary")}
              disabled={pending}
            >
              {confirmLabel}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
