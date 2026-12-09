import { isLang, type Lang } from "@/lib/shared";
import { notFound } from "next/navigation";
import { ActionDialog } from "@/components/ActionDialog";
import { NameFields } from "@/components/NameFields";
import { Badge, Card, Field, PageHeader } from "@/components/ui";
import { t } from "@/lib/i18n";
import { adminFetch, getMe, level } from "@/lib/session";
import { saveStationAction } from "../catalog-actions";

type N = { th: string; en: string };
type Station = {
  id: number;
  line_id: number;
  code: string;
  name: N;
  lat: number;
  lng: number;
  active: boolean;
};
type Line = {
  id: number;
  system: string;
  code: string;
  name: N;
  colour: string;
  stations: Station[];
};

export default async function TransitPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const me = await getMe(lang);
  const canEdit = level(me, "AD-17") === "write";
  const lines = (await adminFetch<Line[]>(lang, "/v1/admin/transit")).data;
  const common = { cancelLabel: t(lang, "common.cancel"), confirmLabel: t(lang, "common.save") };

  return (
    <>
      <PageHeader title={t(lang, "tr.title")} sub={t(lang, "tr.sub")} />
      {lines.length === 0 && <p className="text-sm text-zinc-500">{t(lang, "tr.empty")}</p>}
      <div className="space-y-4">
        {lines.map((l) => (
          <Card key={l.id}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-semibold">
                <span
                  className="inline-block size-3 rounded-full"
                  style={{ background: l.colour }}
                />
                {l.system} · {l.name[lang]}
              </h2>
              {canEdit && (
                <ActionDialog
                  action={saveStationAction}
                  hidden={{ lang, id: "", line_id: l.id }}
                  label={t(lang, "tr.add_station")}
                  small
                  {...common}
                >
                  <StationFields lang={lang} />
                </ActionDialog>
              )}
            </div>
            <ul className="mt-3 divide-y divide-zinc-100 text-sm">
              {l.stations.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2 py-2">
                  <span>
                    <span className="font-mono text-xs text-zinc-500">{s.code}</span> {s.name[lang]}{" "}
                    <span className="text-xs text-zinc-500">
                      ({s.name[lang === "th" ? "en" : "th"]})
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    {!s.active && <Badge>{t(lang, "md.inactive")}</Badge>}
                    {canEdit && (
                      <ActionDialog
                        action={saveStationAction}
                        hidden={{ lang, id: s.id, line_id: l.id, code: s.code }}
                        label={t(lang, "md.edit")}
                        variant="ghost"
                        small
                        {...common}
                      >
                        <StationFields lang={lang} s={s} />
                      </ActionDialog>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </>
  );
}

function StationFields({ lang, s }: { lang: Lang; s?: Station }) {
  return (
    <div className="space-y-3">
      {!s && <Field label={t(lang, "md.code")} name="code" required maxLength={20} />}
      <NameFields
        labels={{ th: t(lang, "md.name_th"), en: t(lang, "md.name_en") }}
        value={s?.name}
      />
      <div className="grid grid-cols-2 gap-3">
        <Field
          label={t(lang, "md.lat")}
          name="lat"
          type="number"
          step="0.000001"
          defaultValue={s?.lat}
          required
        />
        <Field
          label={t(lang, "md.lng")}
          name="lng"
          type="number"
          step="0.000001"
          defaultValue={s?.lng}
          required
        />
      </div>
      <p className="text-xs text-zinc-500">{t(lang, "md.pin_hint")}</p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={s?.active ?? true} />
        {t(lang, "md.active")}
      </label>
    </div>
  );
}
