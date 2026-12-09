import { isLang } from "@/lib/shared";
import { notFound } from "next/navigation";
import { FormCard } from "@/components/FormCard";
import { Card, Field, Note, PageHeader } from "@/components/ui";
import { t, type MsgKey } from "@/lib/i18n";
import { adminFetch, getMe, level } from "@/lib/session";
import { settingsAction } from "../actions";

type Settings = Record<string, boolean | string | null>;
const BOOLS = [
  "agent_approval_enabled",
  "asset_approval_enabled",
  "company_approval_enabled",
  "companies_enabled",
];

export default async function SettingsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const me = await getMe(lang);
  const s = (await adminFetch<Settings>(lang, "/v1/admin/settings")).data;
  const readonly = level(me, "AD-03") !== "write";

  return (
    <div className="max-w-2xl">
      <PageHeader title={t(lang, "settings.title")} sub={t(lang, "settings.sub")} />
      {readonly && (
        <div className="mb-4">
          <Note tone="amber">{t(lang, "settings.readonly")}</Note>
        </div>
      )}
      <Card>
        <FormCard
          action={settingsAction}
          hidden={{ lang }}
          submitLabel={t(lang, "common.save")}
          savedLabel={t(lang, "common.saved")}
          disabled={readonly}
        >
          {BOOLS.map((k) => (
            <label key={k} className="flex items-start gap-3">
              <input
                type="checkbox"
                name={k}
                defaultChecked={s[k] === true}
                className="mt-1 size-4"
              />
              <span>
                <span className="block text-sm font-medium">
                  {t(lang, `settings.${k}` as MsgKey)}
                </span>
                {k === "agent_approval_enabled" && (
                  <span className="block text-xs text-zinc-500">
                    {t(lang, "settings.agent_approval_enabled.hint")}
                  </span>
                )}
              </span>
            </label>
          ))}
          <Field
            label={t(lang, "settings.maintenance_message")}
            hint={t(lang, "settings.maintenance_message.hint")}
            name="maintenance_message"
            defaultValue={typeof s.maintenance_message === "string" ? s.maintenance_message : ""}
            maxLength={300}
          />
        </FormCard>
      </Card>
    </div>
  );
}
