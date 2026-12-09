import { isLang, type Lang } from "@/lib/shared";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionDialog } from "@/components/ActionDialog";
import { NameFields } from "@/components/NameFields";
import { PageHeader, cx } from "@/components/ui";
import { t } from "@/lib/i18n";
import { adminFetch, getMe, level } from "@/lib/session";
import { renamePlaceAction } from "../catalog-actions";

type Place = {
  id: number;
  code: string;
  name: { th: string; en: string };
  postcode?: string;
  children?: number;
};

export default async function LocationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ p?: string; d?: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const sp = await searchParams;
  const me = await getMe(lang);
  const canEdit = level(me, "AD-05") === "write";
  const provinces = (await adminFetch<Place[]>(lang, "/v1/admin/locations/provinces")).data;
  const districts = sp.p
    ? (await adminFetch<Place[]>(lang, `/v1/admin/locations/provinces/${Number(sp.p)}/districts`))
        .data
    : [];
  const subs = sp.d
    ? (
        await adminFetch<Place[]>(
          lang,
          `/v1/admin/locations/districts/${Number(sp.d)}/subdistricts`,
        )
      ).data
    : [];
  const base = `/${lang}/locations`;

  return (
    <>
      <PageHeader title={t(lang, "loc.title")} sub={t(lang, "loc.sub")} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Column
          title={t(lang, "loc.provinces")}
          items={provinces}
          lang={lang}
          level="province"
          active={sp.p}
          href={(x) => `${base}?p=${x.id}`}
          canEdit={canEdit}
        />
        <Column
          title={t(lang, "loc.districts")}
          items={districts}
          lang={lang}
          level="district"
          active={sp.d}
          href={(x) => `${base}?p=${sp.p}&d=${x.id}`}
          canEdit={canEdit}
          empty={!sp.p}
        />
        <Column
          title={t(lang, "loc.subdistricts")}
          items={subs}
          lang={lang}
          level="subdistrict"
          canEdit={canEdit}
          empty={!sp.d}
        />
      </div>
    </>
  );
}

function Column({
  title,
  items,
  lang,
  level,
  active,
  href,
  canEdit,
  empty,
}: {
  title: string;
  items: Place[];
  lang: Lang;
  level: string;
  active?: string;
  href?: (p: Place) => string;
  canEdit: boolean;
  empty?: boolean;
}) {
  const other = lang === "th" ? "en" : "th";
  return (
    <section className="rounded-xl border border-zinc-200 bg-white">
      <h2 className="border-b border-zinc-200 px-4 py-2.5 text-sm font-medium">
        {title} {!empty && <span className="text-zinc-400">({items.length})</span>}
      </h2>
      {empty ? (
        <p className="px-4 py-6 text-sm text-zinc-500">{t(lang, "loc.pick")}</p>
      ) : (
        <ul className="max-h-[70vh] divide-y divide-zinc-100 overflow-y-auto">
          {items.map((x) => (
            <li
              key={x.id}
              className={cx(
                "flex items-center gap-2 px-4 py-2 text-sm",
                String(x.id) === active && "bg-zinc-100",
              )}
            >
              <div className="min-w-0 flex-1">
                {href ? (
                  <Link href={href(x)} className="font-medium hover:underline">
                    {x.name[lang]}
                  </Link>
                ) : (
                  <span className="font-medium">{x.name[lang]}</span>
                )}
                <div className="truncate text-xs text-zinc-500">
                  {x.name[other]} · {x.code}
                  {x.postcode ? ` · ${x.postcode}` : ""}
                  {x.children ? ` · ${x.children}` : ""}
                </div>
              </div>
              {canEdit && (
                <ActionDialog
                  action={renamePlaceAction}
                  hidden={{ lang, level, id: x.id }}
                  label={t(lang, "md.edit")}
                  title={`${t(lang, "md.edit")}: ${x.name[lang]}`}
                  variant="ghost"
                  small
                  cancelLabel={t(lang, "common.cancel")}
                  confirmLabel={t(lang, "common.save")}
                >
                  <NameFields
                    labels={{ th: t(lang, "md.name_th"), en: t(lang, "md.name_en") }}
                    value={x.name}
                  />
                </ActionDialog>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
