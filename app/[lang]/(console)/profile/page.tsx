import { isLang } from "@/lib/shared";
import { notFound } from "next/navigation";
import { FormCard } from "@/components/FormCard";
import { Card, Field, PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { t } from "@/lib/i18n";
import { getMe } from "@/lib/session";
import { myPasswordAction } from "../actions";

export default async function ProfilePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const me = await getMe(lang);
  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title={t(lang, "profile.title")} />
      <Card>
        <dl className="grid grid-cols-[9rem_1fr] gap-y-2 text-sm">
          <dt className="text-zinc-500">{t(lang, "admins.name")}</dt>
          <dd>{me.name}</dd>
          <dt className="text-zinc-500">{t(lang, "admins.email")}</dt>
          <dd className="break-all">{me.email}</dd>
          <dt className="text-zinc-500">{t(lang, "profile.role")}</dt>
          <dd>{me.role_name}</dd>
          <dt className="text-zinc-500">{t(lang, "profile.last_sign_in")}</dt>
          <dd>{fmtDate(lang, me.last_signed_in_at, true)}</dd>
        </dl>
      </Card>
      <Card>
        <h2 className="mb-4 text-base font-semibold">{t(lang, "profile.change_password")}</h2>
        <FormCard
          action={myPasswordAction}
          hidden={{ lang }}
          submitLabel={t(lang, "common.save")}
          savedLabel={t(lang, "common.saved")}
          resetOnOk
        >
          <Field
            label={t(lang, "profile.current")}
            name="current_password"
            type="password"
            autoComplete="current-password"
            required
          />
          <Field
            label={t(lang, "profile.new")}
            name="new_password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
          />
        </FormCard>
      </Card>
    </div>
  );
}
