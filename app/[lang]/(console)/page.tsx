import { isLang } from "@/lib/shared";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { t, td, tf } from "@/lib/i18n";
import { adminFetch } from "@/lib/session";

type Queue = { key: string; page: string; count: number; oldest: string | null };

const pageHref: Record<string, string> = { "AD-02": "pending", "AD-16": "project-requests" };

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const queues = (await adminFetch<Queue[]>(lang, "/v1/admin/queues")).data;
  // waiting items first, oldest first (S1-06 §4)
  const sorted = [...queues].sort((a, b) => {
    if (!!a.count !== !!b.count) return a.count ? -1 : 1;
    return (a.oldest ?? "9").localeCompare(b.oldest ?? "9");
  });

  return (
    <>
      <PageHeader title={t(lang, "home.title")} sub={t(lang, "home.sub")} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sorted.map((q) => {
          const href = pageHref[q.page];
          const body = (
            <Card className={href ? "transition-colors hover:border-zinc-300" : ""}>
              <div className="flex items-start justify-between gap-2">
                <div className="text-sm text-zinc-600">{td(lang, `queue.${q.key}`)}</div>
                {href && <ChevronRight className="size-4 text-zinc-400" aria-hidden />}
              </div>
              <div
                className={`mt-2 text-3xl font-semibold ${q.count ? "text-zinc-900" : "text-zinc-300"}`}
              >
                {q.count}
              </div>
              <div className="mt-1 text-xs text-zinc-500">
                {q.count
                  ? tf(lang, "home.oldest", { date: fmtDate(lang, q.oldest, true) })
                  : t(lang, "home.clear")}
              </div>
            </Card>
          );
          return href ? (
            <Link key={q.key} href={`/${lang}/${href}`}>
              {body}
            </Link>
          ) : (
            <div key={q.key}>{body}</div>
          );
        })}
      </div>
    </>
  );
}
