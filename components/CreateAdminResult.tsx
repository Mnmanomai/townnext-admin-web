"use client";

import type { FormState } from "@/lib/form";
import { Note } from "./ui";

export function CreatedPassword({ state, label }: { state: FormState; label: string }) {
  if (!state.ok || !state.data?.password) return null;
  return (
    <Note tone="amber">
      {label}
      <code className="mt-2 block font-mono text-base tracking-wider">{state.data.password}</code>
    </Note>
  );
}
