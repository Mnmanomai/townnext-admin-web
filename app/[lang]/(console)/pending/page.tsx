import { isLang } from "@/lib/shared";
import { notFound } from "next/navigation";
import { AgentsView, type Search } from "@/components/agents/AgentsView";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Search>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <AgentsView lang={lang} sp={await searchParams} mode="pending" />;
}
