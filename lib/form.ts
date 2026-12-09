// Result of a Server Action, shown next to the form (S1-00 §3 Forms).
import { ApiError } from "@/lib/shared/server";

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  traceRef?: string;
  data?: Record<string, string>;
};

export function errorState(error: unknown): FormState {
  if (error instanceof ApiError) {
    return {
      ok: false,
      message: error.message,
      errors: error.errors,
      traceRef: error.trace_id.slice(0, 8),
    };
  }
  throw error; // redirects and unknown errors
}

export const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
