import { isLang } from "@/lib/shared";
import Link from "next/link";
import { notFound } from "next/navigation";
import en from "@/messages/en.json";
import th from "@/messages/th.json";
import { LoginForm } from "./LoginForm";

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ expired?: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { expired } = await searchParams;
  return (
    <main className="flex min-h-dvh items-center justify-center bg-zinc-50 p-4">
      <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="mb-5 text-sm font-semibold tracking-wide text-zinc-500">TownNext Admin</div>
        <LoginForm lang={lang} tx={lang === "th" ? th : en} expired={expired === "1"} />
        <div className="mt-6 flex justify-center gap-3 text-xs text-zinc-500">
          <Link href="/th/login" className={lang === "th" ? "font-semibold text-zinc-900" : ""}>
            ไทย
          </Link>
          <Link href="/en/login" className={lang === "en" ? "font-semibold text-zinc-900" : ""}>
            English
          </Link>
        </div>
      </div>
    </main>
  );
}
