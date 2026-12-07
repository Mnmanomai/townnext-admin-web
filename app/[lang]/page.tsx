import { isLang } from "@townnext/shared";
import { notFound } from "next/navigation";
import { t } from "@/lib/i18n";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();

  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="text-2xl font-bold">{t(lang, "app.name")}</h1>
      <p className="mt-2">{t(lang, "home.description")}</p>
    </main>
  );
}
