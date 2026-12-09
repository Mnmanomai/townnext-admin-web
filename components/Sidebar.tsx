"use client";

import {
  Building2,
  FileQuestion,
  Home,
  LogOut,
  MapPin,
  Menu,
  Settings,
  Shapes,
  TrainFront,
  ShieldCheck,
  UserCheck,
  UserRound,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cx } from "./ui";

const icons = {
  Home,
  Users,
  UserCheck,
  Settings,
  UserRound,
  ShieldCheck,
  MapPin,
  Building2,
  Shapes,
  TrainFront,
  FileQuestion,
};
export type NavItem = { href: string; label: string; icon: keyof typeof icons; badge?: number };

export function Sidebar({
  items,
  lang,
  me,
  logout,
  logoutLabel,
  menuLabel,
}: {
  items: NavItem[];
  lang: string;
  me: { name: string; role: string };
  logout: (fd: FormData) => Promise<void>;
  logoutLabel: string;
  menuLabel: string;
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === `/${lang}` ? path === href : path.startsWith(href));
  const other = lang === "th" ? "en" : "th";

  const nav = (
    <nav className="flex h-full flex-col">
      <div className="px-4 py-4 text-sm font-semibold">TownNext Admin</div>
      <ul className="flex-1 space-y-0.5 px-2">
        {items.map((it) => {
          const Icon = icons[it.icon];
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                onClick={() => setOpen(false)}
                className={cx(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm",
                  active(it.href)
                    ? "bg-zinc-100 font-medium text-zinc-900"
                    : "text-zinc-600 hover:bg-zinc-50",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                <span className="flex-1">{it.label}</span>
                {!!it.badge && (
                  <span className="rounded-full bg-amber-100 px-1.5 text-xs font-medium text-amber-800">
                    {it.badge}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="border-t border-zinc-200 p-3 text-sm">
        <div className="truncate font-medium">{me.name}</div>
        <div className="truncate text-xs text-zinc-500">{me.role}</div>
        <div className="mt-2 flex items-center justify-between">
          <form action={logout}>
            <input type="hidden" name="lang" value={lang} />
            <button className="inline-flex items-center gap-1.5 text-zinc-600 hover:text-zinc-900">
              <LogOut className="size-4" aria-hidden /> {logoutLabel}
            </button>
          </form>
          <Link
            href={path.replace(/^\/(th|en)/, `/${other}`)}
            className="text-xs text-zinc-500 hover:underline"
          >
            {other === "th" ? "ไทย" : "English"}
          </Link>
        </div>
      </div>
    </nav>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r border-zinc-200 bg-white lg:block">
        {nav}
      </aside>
      <div className="sticky top-0 z-30 flex items-center gap-2 border-b border-zinc-200 bg-white px-3 py-2 lg:hidden">
        <button
          aria-label={menuLabel}
          onClick={() => setOpen(true)}
          className="rounded-md p-2 hover:bg-zinc-100"
        >
          <Menu className="size-5" />
        </button>
        <span className="text-sm font-semibold">TownNext Admin</span>
      </div>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">
            <button
              aria-label="close"
              onClick={() => setOpen(false)}
              className="absolute top-3 right-3 rounded-md p-1 hover:bg-zinc-100"
            >
              <X className="size-5" />
            </button>
            {nav}
          </div>
        </div>
      )}
    </>
  );
}
