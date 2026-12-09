import { isLang } from "@/lib/shared";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Sidebar, type NavItem } from "@/components/Sidebar";
import { t } from "@/lib/i18n";
import { getMe, level } from "@/lib/session";
import { logoutAction } from "./actions";

export default async function ConsoleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const me = await getMe(lang);
  const can = (p: string) => level(me, p) !== "none";

  // Only pages that are built and that the role can read (D-075). Hiding is for comfort; the API checks.
  const items: NavItem[] = [{ href: `/${lang}`, label: t(lang, "nav.home"), icon: "Home" }];
  if (can("AD-01"))
    items.push({ href: `/${lang}/agents`, label: t(lang, "nav.agents"), icon: "Users" });
  if (can("AD-02"))
    items.push({ href: `/${lang}/pending`, label: t(lang, "nav.pending"), icon: "UserCheck" });
  if (can("AD-05"))
    items.push({ href: `/${lang}/locations`, label: t(lang, "nav.locations"), icon: "MapPin" });
  if (can("AD-07"))
    items.push({ href: `/${lang}/projects`, label: t(lang, "nav.projects"), icon: "Building2" });
  if (can("AD-16"))
    items.push({
      href: `/${lang}/project-requests`,
      label: t(lang, "nav.project_requests"),
      icon: "FileQuestion",
    });
  if (can("AD-06"))
    items.push({ href: `/${lang}/facilities`, label: t(lang, "nav.facilities"), icon: "Shapes" });
  if (can("AD-17"))
    items.push({ href: `/${lang}/transit`, label: t(lang, "nav.transit"), icon: "TrainFront" });
  if (can("AD-03"))
    items.push({ href: `/${lang}/settings`, label: t(lang, "nav.settings"), icon: "Settings" });
  if (can("AD-20"))
    items.push({ href: `/${lang}/admins`, label: t(lang, "nav.admins"), icon: "ShieldCheck" });
  items.push({ href: `/${lang}/profile`, label: t(lang, "nav.profile"), icon: "UserRound" });

  return (
    <div className="min-h-dvh bg-zinc-50 text-zinc-900 lg:flex">
      <Sidebar
        items={items}
        lang={lang}
        me={{ name: me.name, role: me.role_name }}
        logout={logoutAction}
        logoutLabel={t(lang, "nav.logout")}
        menuLabel={t(lang, "nav.menu")}
      />
      <main className="min-w-0 flex-1 p-4 lg:p-8">{children}</main>
    </div>
  );
}
