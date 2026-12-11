// Basic building blocks in the shadcn/ui look (D-071, 08-ui-design-guide.md §3).
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

type Variant = "primary" | "outline" | "ghost" | "danger";
const variants: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-strong",
  outline: "border border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50",
  ghost: "text-zinc-700 hover:bg-zinc-100",
  danger: "bg-red-600 text-white hover:bg-red-700",
};
const btnBase =
  "inline-flex h-9 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium whitespace-nowrap transition-colors disabled:opacity-50";

export function Button({
  variant = "primary",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={cx(btnBase, variants[variant], className)} {...props} />;
}

export function LinkButton({
  variant = "outline",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={cx(btnBase, variants[variant], className)} {...props} />;
}

type Tone = "amber" | "green" | "red" | "gray" | "blue";
const tones: Record<Tone, string> = {
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  green: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  red: "bg-red-50 text-red-700 ring-red-200",
  gray: "bg-zinc-100 text-zinc-700 ring-zinc-200",
  blue: "bg-blue-50 text-blue-700 ring-blue-200",
};

export function Badge({ tone = "gray", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

export const statusTone: Record<string, Tone> = {
  pending_verification: "amber",
  pending_interview: "amber",
  pending_approval: "amber",
  rejected: "red",
  active: "green",
  suspended: "red",
  disabled: "gray",
  terminated: "gray",
  closed: "gray",
};

export function Field({
  label,
  name,
  error,
  hint,
  className,
  ...props
}: ComponentProps<"input"> & { label: string; error?: string; hint?: string }) {
  return (
    <label className={cx("block space-y-1.5", className)}>
      <span className="text-sm font-medium text-zinc-900">{label}</span>
      <input
        name={name}
        aria-invalid={error ? true : undefined}
        className={cx(
          "block h-9 w-full rounded-md border bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-zinc-400",
          error ? "border-red-500" : "border-zinc-200",
        )}
        {...props}
      />
      {hint && !error && <span className="block text-xs text-zinc-500">{hint}</span>}
      {error && <span className="block text-xs text-red-600">{error}</span>}
    </label>
  );
}

export function TextArea({
  label,
  name,
  error,
  ...props
}: ComponentProps<"textarea"> & { label: string; error?: string }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-zinc-900">{label}</span>
      <textarea
        name={name}
        className={cx(
          "block w-full rounded-md border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-400",
          error ? "border-red-500" : "border-zinc-200",
        )}
        rows={3}
        {...props}
      />
      {error && <span className="block text-xs text-red-600">{error}</span>}
    </label>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cx("rounded-xl border border-zinc-200 bg-white p-5", className)}>
      {children}
    </div>
  );
}

export function Note({
  tone = "blue",
  children,
}: {
  tone?: "blue" | "amber" | "red";
  children: ReactNode;
}) {
  const c = {
    blue: "border-blue-200 bg-blue-50 text-blue-900",
    amber: "border-amber-200 bg-amber-50 text-amber-900",
    red: "border-red-200 bg-red-50 text-red-900",
  }[tone];
  return <div className={cx("rounded-lg border px-4 py-3 text-sm", c)}>{children}</div>;
}

export function PageHeader({
  title,
  sub,
  actions,
}: {
  title: string;
  sub?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold text-zinc-900">{title}</h1>
        {sub && <p className="mt-1 text-sm text-zinc-500">{sub}</p>}
      </div>
      {actions}
    </div>
  );
}

export { cx };
