import { isLang } from "@/lib/shared";
import { notFound } from "next/navigation";
import { ActionDialog } from "@/components/ActionDialog";
import { NameFields } from "@/components/NameFields";
import { Card, Field, PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { t, td, tf } from "@/lib/i18n";
import { adminFetch, can, getMe, level } from "@/lib/session";
import { resolveRequestsAction } from "../catalog-actions";

type Req = {
  id: number;
  asset_id: number;
  asset_code: string;
  typed_name: string;
  lat: number | null;
  lng: number | null;
  created_at: string;
};
type Group = { name: string; requests: Req[] };
const TYPES = [
  "condominium",
  "detached_house",
  "semi_detached_house",
  "villa",
  "townhouse",
  "land",
  "apartment",
];

export default async function RequestsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const me = await getMe(lang);
  const canAct = level(me, "AD-16") === "write" && can(me, "approve_reject");
  const groups = (await adminFetch<Group[]>(lang, "/v1/admin/project-requests")).data;
  const common = { cancelLabel: t(lang, "common.cancel"), confirmLabel: t(lang, "common.confirm") };

  return (
    <>
      <PageHeader title={t(lang, "req.title")} sub={t(lang, "req.sub")} />
      {groups.length === 0 && <p className="text-sm text-zinc-500">{t(lang, "common.empty")}</p>}
      <div className="space-y-4">
        {groups.map((g) => {
          const ids = g.requests.map((r) => r.id).join(",");
          const pin = g.requests.find((r) => r.lat !== null);
          return (
            <Card key={ids}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{g.name}</h2>
                  <div className="text-xs text-zinc-500">
                    {tf(lang, "req.count", { n: g.requests.length })}
                  </div>
                </div>
                {canAct && (
                  <div className="flex flex-wrap gap-2">
                    {pin && (
                      <ActionDialog
                        action={resolveRequestsAction}
                        hidden={{
                          lang,
                          request_ids: ids,
                          action: "create",
                          lat: pin.lat!,
                          lng: pin.lng!,
                        }}
                        label={t(lang, "req.create")}
                        text={t(lang, "req.create.text")}
                        variant="primary"
                        small
                        {...common}
                      >
                        <NameFields
                          labels={{ th: t(lang, "md.name_th"), en: t(lang, "md.name_en") }}
                          value={{ th: g.name, en: "" }}
                        />
                        <select
                          name="property_type"
                          defaultValue="condominium"
                          aria-label={t(lang, "prj.type")}
                          className="block h-9 w-full rounded-md border border-zinc-200 bg-white px-2 text-sm"
                        >
                          {TYPES.map((x) => (
                            <option key={x} value={x}>
                              {td(lang, `pt.${x}`)}
                            </option>
                          ))}
                        </select>
                      </ActionDialog>
                    )}
                    <ActionDialog
                      action={resolveRequestsAction}
                      hidden={{ lang, request_ids: ids, action: "merge" }}
                      label={t(lang, "req.merge")}
                      small
                      {...common}
                    >
                      <Field
                        label={t(lang, "prj.merge.into")}
                        name="project_id"
                        type="number"
                        min={1}
                        required
                      />
                    </ActionDialog>
                    <ActionDialog
                      action={resolveRequestsAction}
                      hidden={{ lang, request_ids: ids, action: "dismiss" }}
                      label={t(lang, "req.dismiss")}
                      text={t(lang, "req.dismiss.text")}
                      variant="ghost"
                      small
                      {...common}
                    />
                  </div>
                )}
              </div>
              <ul className="mt-3 divide-y divide-zinc-100 text-sm">
                {g.requests.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <span>
                      <span className="font-mono text-xs text-zinc-500">{r.asset_code}</span> ·{" "}
                      {r.typed_name}
                    </span>
                    <span className="text-xs text-zinc-500">
                      {r.lat !== null && (
                        <a
                          className="mr-3 text-blue-700 hover:underline"
                          target="_blank"
                          rel="noreferrer"
                          href={`https://www.google.com/maps/search/?api=1&query=${r.lat},${r.lng}`}
                        >
                          {r.lat.toFixed(5)}, {r.lng!.toFixed(5)}
                        </a>
                      )}
                      {fmtDate(lang, r.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </>
  );
}
