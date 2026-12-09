import { isLang, type Lang } from "@/lib/shared";
import { notFound } from "next/navigation";
import { ActionDialog } from "@/components/ActionDialog";
import { NameFields } from "@/components/NameFields";
import { Badge, Field, PageHeader } from "@/components/ui";
import { t, td } from "@/lib/i18n";
import { adminFetch, getMe, level } from "@/lib/session";
import { saveFacilityAction } from "../catalog-actions";

type Facility = {
  id: number;
  code: string;
  name: { th: string; en: string };
  property_types: string[];
  icon: string;
  sort_order: number;
  active: boolean;
};

const TYPES = [
  "condominium",
  "detached_house",
  "semi_detached_house",
  "villa",
  "townhouse",
  "land",
  "apartment",
];
// Keys of the fixed outline icon set (Figma "1 Components" › Icons, S1-07 §4)
const ICONS = [
  "waves",
  "dumbbell",
  "shield-check",
  "cctv",
  "parking",
  "lift",
  "key-card",
  "tree",
  "playground",
  "laptop",
  "washing-machine",
  "paw",
  "snowflake",
  "droplet",
  "wifi",
  "ev-charger",
  "sparkles",
];

export default async function FacilitiesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const me = await getMe(lang);
  const canEdit = level(me, "AD-06") === "write";
  const list = (await adminFetch<Facility[]>(lang, "/v1/admin/facilities")).data;
  const common = { cancelLabel: t(lang, "common.cancel"), confirmLabel: t(lang, "common.save") };

  return (
    <>
      <PageHeader
        title={t(lang, "fac.title")}
        sub={t(lang, "fac.sub")}
        actions={
          canEdit && (
            <ActionDialog
              action={saveFacilityAction}
              hidden={{ lang, id: "" }}
              label={t(lang, "md.add")}
              variant="primary"
              {...common}
            >
              <FacilityFields lang={lang} />
            </ActionDialog>
          )
        }
      />
      <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-left text-xs text-zinc-500">
            <tr>
              <th className="px-4 py-2.5 font-medium">{t(lang, "fac.sort")}</th>
              <th className="px-4 py-2.5 font-medium">{t(lang, "md.name_th")}</th>
              <th className="px-4 py-2.5 font-medium">{t(lang, "fac.icon")}</th>
              <th className="px-4 py-2.5 font-medium">{t(lang, "fac.types")}</th>
              <th className="px-4 py-2.5 font-medium" />
            </tr>
          </thead>
          <tbody>
            {list.map((f) => (
              <tr key={f.id} className="border-b border-zinc-100 last:border-0">
                <td className="px-4 py-2.5 text-zinc-500 tabular-nums">{f.sort_order}</td>
                <td className="px-4 py-2.5">
                  <div className="font-medium">{f.name[lang]}</div>
                  <div className="text-xs text-zinc-500">
                    {f.name[lang === "th" ? "en" : "th"]} · {f.code}
                  </div>
                </td>
                <td className="px-4 py-2.5 font-mono text-xs">{f.icon}</td>
                <td className="px-4 py-2.5 text-xs text-zinc-600">
                  {f.property_types.length === TYPES.length - 1 &&
                  !f.property_types.includes("land")
                    ? `${t(lang, "common.all")} − ${td(lang, "pt.land")}`
                    : f.property_types.map((p) => td(lang, `pt.${p}`)).join(", ")}
                </td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center justify-end gap-2">
                    {!f.active && <Badge>{t(lang, "md.inactive")}</Badge>}
                    {canEdit && (
                      <ActionDialog
                        action={saveFacilityAction}
                        hidden={{ lang, id: f.id, code: f.code }}
                        label={t(lang, "md.edit")}
                        variant="ghost"
                        small
                        {...common}
                      >
                        <FacilityFields lang={lang} f={f} />
                      </ActionDialog>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function FacilityFields({ lang, f }: { lang: Lang; f?: Facility }) {
  return (
    <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-1">
      {!f && (
        <Field
          label={t(lang, "md.code")}
          name="code"
          required
          pattern="[a-z][a-z0-9_]{1,39}"
          placeholder="rooftop_garden"
        />
      )}
      <NameFields
        labels={{ th: t(lang, "md.name_th"), en: t(lang, "md.name_en") }}
        value={f?.name}
      />
      <label className="block space-y-1.5">
        <span className="text-sm font-medium">{t(lang, "fac.icon")}</span>
        <select
          name="icon"
          defaultValue={f?.icon ?? "sparkles"}
          className="block h-9 w-full rounded-md border border-zinc-200 bg-white px-2 text-sm"
        >
          {ICONS.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">{t(lang, "fac.types")}</legend>
        <div className="grid grid-cols-2 gap-1.5">
          {TYPES.map((p) => (
            <label key={p} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="property_types"
                value={p}
                defaultChecked={f?.property_types.includes(p)}
              />
              {td(lang, `pt.${p}`)}
            </label>
          ))}
        </div>
      </fieldset>
      <Field
        label={t(lang, "fac.sort")}
        name="sort_order"
        type="number"
        defaultValue={f?.sort_order ?? 200}
      />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={f?.active ?? true} />
        {t(lang, "md.active")}
      </label>
    </div>
  );
}
