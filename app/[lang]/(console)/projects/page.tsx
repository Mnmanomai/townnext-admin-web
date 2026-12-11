import { isLang, type Lang } from "@/lib/shared";
import type { ListMeta } from "@/lib/shared/server";
import { X } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionDialog } from "@/components/ActionDialog";
import { FormCard } from "@/components/FormCard";
import { NameFields } from "@/components/NameFields";
import { Badge, Field, LinkButton, Note, PageHeader, TextArea, cx } from "@/components/ui";
import { t, td, tf } from "@/lib/i18n";
import { adminFetch, getMe, level } from "@/lib/session";
import { projectOpAction, saveProjectAction } from "../catalog-actions";

type N = { th: string; en: string };
export type Project = {
  id: number;
  public_id: string;
  slug: string;
  name: N;
  property_type: string;
  extra_property_types: string[];
  subdistrict_id: number;
  subdistrict: N;
  district: N;
  province: N;
  lat: number;
  lng: number;
  description: N | null;
  developer: string;
  developer_verified: boolean;
  year_completed: number | null;
  year_kind: string | null;
  unit_types: string[];
  data_source: string;
  source_urls: string[];
  status: string;
};
type SP = { q?: string; dev?: string; page?: string; id?: string };

const TYPES = [
  "condominium",
  "detached_house",
  "semi_detached_house",
  "villa",
  "townhouse",
  "land",
  "apartment",
];

export default async function ProjectsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<SP>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const sp = await searchParams;
  const me = await getMe(lang);
  const canEdit = level(me, "AD-07") === "write";
  const qs = new URLSearchParams({ page: sp.page ?? "1", page_size: "20" });
  if (sp.q) qs.set("q", sp.q);
  if (sp.dev === "1") qs.set("developer_unverified", "1");
  const res = await adminFetch<Project[]>(lang, `/v1/admin/projects?${qs}`);
  const meta = res.meta as ListMeta;
  const pages = Math.max(1, Math.ceil(meta.total / meta.page_size));
  const base = `/${lang}/projects`;
  const link = (o: Partial<SP>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...sp, ...o })) if (v) p.set(k, v);
    return `${base}?${p}`;
  };
  const sel =
    sp.id && sp.id !== "new"
      ? (await adminFetch<Project>(lang, `/v1/admin/projects/${Number(sp.id)}`)).data
      : undefined;

  return (
    <div className="flex gap-6">
      <div className="min-w-0 flex-1">
        <PageHeader
          title={t(lang, "prj.title")}
          actions={
            canEdit && (
              <LinkButton href={link({ id: "new" })} variant="primary">
                {t(lang, "prj.add")}
              </LinkButton>
            )
          }
        />
        <form className="mb-4 flex flex-wrap items-center gap-2" action={base}>
          <input
            name="q"
            defaultValue={sp.q}
            placeholder={t(lang, "prj.search")}
            className="h-9 min-w-0 flex-1 basis-48 rounded-md border border-zinc-200 bg-white px-3 text-sm"
          />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="dev" value="1" defaultChecked={sp.dev === "1"} />
            {t(lang, "prj.unverified")}
          </label>
          <button className="h-9 rounded-md bg-brand px-4 text-sm font-medium text-white hover:bg-brand-strong">
            {t(lang, "common.search")}
          </button>
        </form>
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-left text-xs text-zinc-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">{t(lang, "prj.col.name")}</th>
                <th className="px-4 py-2.5 font-medium">{t(lang, "prj.col.area")}</th>
                <th className="px-4 py-2.5 font-medium">{t(lang, "prj.col.type")}</th>
                <th className="px-4 py-2.5 font-medium">{t(lang, "prj.col.developer")}</th>
              </tr>
            </thead>
            <tbody>
              {res.data.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-zinc-500">
                    {t(lang, "common.empty")}
                  </td>
                </tr>
              )}
              {res.data.map((p) => (
                <tr
                  key={p.id}
                  className={cx(
                    "border-b border-zinc-100 last:border-0",
                    String(p.id) === sp.id && "bg-zinc-50",
                  )}
                >
                  <td className="px-4 py-2.5">
                    <Link href={link({ id: String(p.id) })} className="font-medium hover:underline">
                      {p.name[lang]}
                    </Link>
                    <div className="text-xs text-zinc-500">
                      #{p.id} · {p.name[lang === "th" ? "en" : "th"]}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-zinc-600">
                    {p.district[lang]}, {p.province[lang]}
                  </td>
                  <td className="px-4 py-2.5 text-xs">{td(lang, `pt.${p.property_type}`)}</td>
                  <td className="px-4 py-2.5 text-xs">
                    {p.developer || "—"}
                    {p.developer && !p.developer_verified && (
                      <span className="ml-1.5">
                        <Badge tone="amber">?</Badge>
                      </span>
                    )}
                    {p.data_source === "osm" && (
                      <div className="text-[11px] text-zinc-400">© OpenStreetMap contributors</div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex items-center justify-between text-sm text-zinc-600">
          <span>{tf(lang, "common.page", { page: meta.page, pages, total: meta.total })}</span>
          <div className="flex gap-2">
            {meta.page > 1 && (
              <LinkButton href={link({ page: String(meta.page - 1), id: undefined })}>
                {t(lang, "common.prev")}
              </LinkButton>
            )}
            {meta.page < pages && (
              <LinkButton href={link({ page: String(meta.page + 1), id: undefined })}>
                {t(lang, "common.next")}
              </LinkButton>
            )}
          </div>
        </div>
      </div>
      {sp.id && (sel || (sp.id === "new" && canEdit)) && (
        <ProjectPanel lang={lang} p={sel} canEdit={canEdit} close={link({ id: undefined })} />
      )}
    </div>
  );
}

function ProjectPanel({
  lang,
  p,
  canEdit,
  close,
}: {
  lang: Lang;
  p?: Project;
  canEdit: boolean;
  close: string;
}) {
  const common = { cancelLabel: t(lang, "common.cancel"), confirmLabel: t(lang, "common.confirm") };
  return (
    <aside className="fixed inset-0 z-40 overflow-y-auto bg-white p-5 lg:sticky lg:inset-auto lg:top-8 lg:z-auto lg:h-[calc(100dvh-4rem)] lg:w-[460px] lg:shrink-0 lg:rounded-xl lg:border lg:border-zinc-200">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{p ? p.name[lang] : t(lang, "prj.add")}</h2>
          {p && (
            <div className="mt-1 text-xs text-zinc-500">
              {t(lang, "prj.number")} {p.id} · /{p.slug} · {p.subdistrict[lang]}, {p.district[lang]}
              , {p.province[lang]}
            </div>
          )}
        </div>
        <Link
          href={close}
          aria-label={t(lang, "common.close")}
          className="rounded-md p-1 hover:bg-zinc-100"
        >
          <X className="size-5" />
        </Link>
      </div>
      {p?.data_source === "osm" && (
        <p className="mt-2 text-xs text-zinc-500">{t(lang, "prj.osm")}</p>
      )}
      {p && canEdit && (
        <div className="mt-4 flex flex-wrap gap-2">
          {p.developer && !p.developer_verified && (
            <ActionDialog
              action={projectOpAction}
              hidden={{ lang, id: p.id, op: "confirm-developer" }}
              label={t(lang, "prj.confirm_dev")}
              text={`${t(lang, "prj.confirm_dev.text")} (${p.developer})`}
              {...common}
            />
          )}
          <ActionDialog
            action={projectOpAction}
            hidden={{ lang, id: p.id, op: "merge" }}
            label={t(lang, "prj.merge")}
            text={t(lang, "prj.merge.text")}
            confirmVariant="danger"
            {...common}
          >
            <Field
              label={t(lang, "prj.merge.into")}
              name="into_project_id"
              type="number"
              required
              min={1}
            />
          </ActionDialog>
        </div>
      )}
      <div className="mt-5">
        <FormCard
          key={p?.id ?? "new"}
          action={saveProjectAction}
          hidden={{ lang, id: p?.id ?? "" }}
          submitLabel={t(lang, "common.save")}
          savedLabel={t(lang, "common.saved")}
          disabled={!canEdit}
        >
          <NameFields
            labels={{ th: t(lang, "md.name_th"), en: t(lang, "md.name_en") }}
            value={p?.name}
          />
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">{t(lang, "prj.type")}</span>
            <select
              name="property_type"
              defaultValue={p?.property_type ?? "condominium"}
              className="block h-9 w-full rounded-md border border-zinc-200 bg-white px-2 text-sm"
            >
              {TYPES.map((x) => (
                <option key={x} value={x}>
                  {td(lang, `pt.${x}`)}
                </option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium">{t(lang, "prj.extra")}</legend>
            <div className="grid grid-cols-2 gap-1.5">
              {TYPES.map((x) => (
                <label key={x} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="extra_property_types"
                    value={x}
                    defaultChecked={p?.extra_property_types.includes(x)}
                  />
                  {td(lang, `pt.${x}`)}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid grid-cols-2 gap-3">
            <Field
              label={t(lang, "md.lat")}
              name="lat"
              type="number"
              step="0.000001"
              defaultValue={p?.lat}
              required
            />
            <Field
              label={t(lang, "md.lng")}
              name="lng"
              type="number"
              step="0.000001"
              defaultValue={p?.lng}
              required
            />
          </div>
          <p className="text-xs text-zinc-500">{t(lang, "md.pin_hint")}</p>
          {/* Blank: the API uses the subdistrict nearest to the pin */}
          <input type="hidden" name="subdistrict_id" value="0" />
          <p className="text-xs text-zinc-500">
            {t(lang, "prj.subdistrict")}:{" "}
            {p
              ? `${p.subdistrict[lang]} (${t(lang, "prj.subdistrict_hint")})`
              : t(lang, "prj.subdistrict_hint")}
          </p>
          <Field
            label={t(lang, "prj.developer")}
            name="developer"
            defaultValue={p?.developer}
            maxLength={120}
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="developer_verified"
              defaultChecked={p?.developer_verified}
            />
            {t(lang, "prj.developer_verified")}
          </label>
          <div className="grid grid-cols-2 gap-3">
            <Field
              label={t(lang, "prj.year")}
              name="year_completed"
              type="number"
              min={1950}
              max={2100}
              defaultValue={p?.year_completed ?? ""}
            />
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">{t(lang, "prj.year_kind")}</span>
              <select
                name="year_kind"
                defaultValue={p?.year_kind ?? "completed"}
                className="block h-9 w-full rounded-md border border-zinc-200 bg-white px-2 text-sm"
              >
                <option value="completed">{t(lang, "prj.year.completed")}</option>
                <option value="launched">{t(lang, "prj.year.launched")}</option>
              </select>
            </label>
          </div>
          <Field
            label={t(lang, "prj.unit_types")}
            name="unit_types"
            defaultValue={p?.unit_types.join(", ")}
            placeholder="studio, 1br, 2br"
          />
          <TextArea
            label={t(lang, "prj.description_th")}
            name="description_th"
            defaultValue={p?.description?.th}
            maxLength={2000}
          />
          <TextArea
            label={t(lang, "prj.description_en")}
            name="description_en"
            defaultValue={p?.description?.en}
            maxLength={2000}
          />
          <TextArea
            label={t(lang, "prj.sources")}
            name="source_urls"
            defaultValue={p?.source_urls.join("\n")}
          />
          {p?.status === "merged" && <Note tone="amber">{t(lang, "prj.merged")}</Note>}
        </FormCard>
      </div>
    </aside>
  );
}
