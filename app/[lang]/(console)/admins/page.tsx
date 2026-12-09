import { isLang, type Lang } from "@/lib/shared";
import { X } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionDialog } from "@/components/ActionDialog";
import { AddAdmin } from "@/components/AddAdmin";
import { FormCard } from "@/components/FormCard";
import { Badge, Card, Field, LinkButton, PageHeader, cx } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { t, td, tf } from "@/lib/i18n";
import { adminFetch } from "@/lib/session";
import { adminOpAction, deleteRoleAction, saveRoleAction, updateAdminAction } from "../actions";

type Admin = {
  id: number;
  name: string;
  email: string;
  role_id: number;
  role_name: string;
  status: string;
  totp_enabled: boolean;
  last_signed_in_at: string | null;
  is_self: boolean;
};
type Role = {
  id: number;
  name: string;
  description: string;
  is_system: boolean;
  pages: Record<string, string>;
  actions: string[];
  admin_count: number;
};
type Roles = { roles: Role[]; page_codes: string[]; action_codes: string[] };
type SP = { tab?: string; id?: string; role?: string };

export default async function AdminsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<SP>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const sp = await searchParams;
  const tab = sp.tab === "roles" ? "roles" : "admins";
  const base = `/${lang}/admins`;
  const roles = (await adminFetch<Roles>(lang, "/v1/admin/roles")).data;

  return (
    <>
      <PageHeader
        title={t(lang, "admins.title")}
        actions={
          tab === "admins" ? (
            <AddAdmin
              lang={lang}
              roles={roles.roles}
              tx={{
                add: t(lang, "admins.add"),
                name: t(lang, "admins.name"),
                email: t(lang, "admins.email"),
                role: t(lang, "admins.role"),
                created: t(lang, "admins.created"),
                cancel: t(lang, "common.cancel"),
                save: t(lang, "common.save"),
                close: t(lang, "common.close"),
              }}
            />
          ) : (
            <LinkButton href={`${base}?tab=roles&role=new`} variant="primary">
              {t(lang, "roles.add")}
            </LinkButton>
          )
        }
      />
      <div className="mb-5 flex gap-1 border-b border-zinc-200">
        {(["admins", "roles"] as const).map((k) => (
          <Link
            key={k}
            href={k === "admins" ? base : `${base}?tab=roles`}
            className={cx(
              "-mb-px border-b-2 px-3 py-2 text-sm",
              tab === k
                ? "border-zinc-900 font-medium"
                : "border-transparent text-zinc-500 hover:text-zinc-900",
            )}
          >
            {t(lang, k === "admins" ? "admins.tab.admins" : "admins.tab.roles")}
          </Link>
        ))}
      </div>
      {tab === "admins" ? (
        <AdminsTab lang={lang} sp={sp} roles={roles.roles} />
      ) : (
        <RolesTab lang={lang} sp={sp} roles={roles} />
      )}
    </>
  );
}

async function AdminsTab({ lang, sp, roles }: { lang: Lang; sp: SP; roles: Role[] }) {
  const admins = (await adminFetch<Admin[]>(lang, "/v1/admin/admins")).data;
  const sel = admins.find((a) => String(a.id) === sp.id);
  const base = `/${lang}/admins`;
  const common = { cancelLabel: t(lang, "common.cancel"), confirmLabel: t(lang, "common.confirm") };
  return (
    <div className="flex gap-6">
      <div className="min-w-0 flex-1 overflow-x-auto rounded-xl border border-zinc-200 bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-left text-xs text-zinc-500">
            <tr>
              <th className="px-4 py-2.5 font-medium">{t(lang, "admins.col.name")}</th>
              <th className="px-4 py-2.5 font-medium">{t(lang, "admins.col.email")}</th>
              <th className="px-4 py-2.5 font-medium">{t(lang, "admins.col.role")}</th>
              <th className="px-4 py-2.5 font-medium">{t(lang, "admins.col.status")}</th>
              <th className="px-4 py-2.5 font-medium">{t(lang, "admins.col.last")}</th>
            </tr>
          </thead>
          <tbody>
            {admins.map((a) => (
              <tr
                key={a.id}
                className={cx(
                  "border-b border-zinc-100 last:border-0",
                  sel?.id === a.id && "bg-zinc-50",
                )}
              >
                <td className="px-4 py-2.5">
                  <Link href={`${base}?id=${a.id}`} className="font-medium hover:underline">
                    {a.name}
                  </Link>
                  {a.is_self && (
                    <span className="ml-1.5 text-xs text-zinc-500">({t(lang, "admins.you")})</span>
                  )}
                </td>
                <td className="px-4 py-2.5 break-all text-zinc-600">{a.email}</td>
                <td className="px-4 py-2.5">{a.role_name}</td>
                <td className="px-4 py-2.5">
                  <Badge tone={a.status === "active" ? "green" : "gray"}>
                    {td(lang, `admins.status.${a.status}`, a.status)}
                  </Badge>
                  {!a.totp_enabled && (
                    <span className="ml-1.5 text-xs text-amber-700">
                      {t(lang, "admins.2fa.off")}
                    </span>
                  )}
                </td>
                <td className="px-4 py-2.5 text-zinc-600">
                  {fmtDate(lang, a.last_signed_in_at, true)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sel && (
        <aside className="fixed inset-0 z-40 overflow-y-auto bg-white p-5 lg:static lg:z-auto lg:w-[380px] lg:shrink-0 lg:self-start lg:rounded-xl lg:border lg:border-zinc-200">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-semibold">{sel.name}</h2>
              <div className="text-xs break-all text-zinc-500">{sel.email}</div>
            </div>
            <Link
              href={base}
              aria-label={t(lang, "common.close")}
              className="rounded-md p-1 hover:bg-zinc-100"
            >
              <X className="size-5" />
            </Link>
          </div>
          <div className="mt-2 text-xs text-zinc-500">
            {t(lang, "admins.2fa")}:{" "}
            {sel.totp_enabled ? t(lang, "admins.2fa.on") : t(lang, "admins.2fa.off")}
          </div>
          <div className="mt-5">
            <FormCard
              key={sel.id}
              action={updateAdminAction}
              hidden={{ lang, id: sel.id }}
              submitLabel={t(lang, "common.save")}
              savedLabel={t(lang, "common.saved")}
            >
              <Field
                label={t(lang, "admins.name")}
                name="name"
                defaultValue={sel.name}
                required
                maxLength={100}
              />
              <label className="block space-y-1.5">
                <span className="text-sm font-medium">{t(lang, "admins.role")}</span>
                <select
                  name="role_id"
                  defaultValue={sel.role_id}
                  disabled={sel.is_self}
                  className="block h-9 w-full rounded-md border border-zinc-200 bg-white px-2 text-sm disabled:bg-zinc-50"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </label>
            </FormCard>
          </div>
          {!sel.is_self && (
            <div className="mt-6 flex flex-wrap gap-2 border-t border-zinc-200 pt-4">
              {sel.status === "active" ? (
                <ActionDialog
                  action={adminOpAction}
                  hidden={{ lang, id: sel.id, op: "disable" }}
                  label={t(lang, "admins.disable")}
                  text={t(lang, "admins.disable.confirm")}
                  confirmVariant="danger"
                  {...common}
                />
              ) : (
                <ActionDialog
                  action={adminOpAction}
                  hidden={{ lang, id: sel.id, op: "enable" }}
                  label={t(lang, "admins.enable")}
                  {...common}
                />
              )}
              <ActionDialog
                action={adminOpAction}
                hidden={{ lang, id: sel.id, op: "reset-2fa" }}
                label={t(lang, "admins.reset2fa")}
                text={t(lang, "admins.reset2fa.confirm")}
                confirmVariant="danger"
                {...common}
              />
            </div>
          )}
        </aside>
      )}
    </div>
  );
}

function RolesTab({ lang, sp, roles }: { lang: Lang; sp: SP; roles: Roles }) {
  const base = `/${lang}/admins?tab=roles`;
  const editing = sp.role === "new" ? null : roles.roles.find((r) => String(r.id) === sp.role);
  const showEditor = sp.role === "new" || (editing && !editing.is_system);
  const common = { cancelLabel: t(lang, "common.cancel"), confirmLabel: t(lang, "common.confirm") };

  return (
    <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
      <ul className="space-y-2">
        {roles.roles.map((r) => (
          <li key={r.id}>
            <Link
              href={`${base}&role=${r.id}`}
              className={cx(
                "block rounded-lg border bg-white p-3 hover:border-zinc-300",
                String(r.id) === sp.role ? "border-zinc-900" : "border-zinc-200",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{r.name}</span>
                <span className="text-xs text-zinc-500">
                  {tf(lang, "roles.count", { n: r.admin_count })}
                </span>
              </div>
              {r.is_system ? (
                <div className="mt-1 text-xs text-zinc-500">{t(lang, "roles.system")}</div>
              ) : (
                r.description && <div className="mt-1 text-xs text-zinc-500">{r.description}</div>
              )}
            </Link>
          </li>
        ))}
      </ul>
      {showEditor && (
        <Card>
          <FormCard
            key={sp.role}
            action={saveRoleAction}
            hidden={{ lang, id: editing?.id ?? "" }}
            submitLabel={t(lang, "common.save")}
            savedLabel={t(lang, "common.saved")}
          >
            <Field
              label={t(lang, "roles.name")}
              name="name"
              defaultValue={editing?.name}
              required
              maxLength={60}
            />
            <Field
              label={t(lang, "roles.description")}
              name="description"
              defaultValue={editing?.description}
              maxLength={300}
            />
            <div>
              <div className="mb-2 text-sm font-medium">{t(lang, "roles.pages")}</div>
              <div className="overflow-x-auto rounded-lg border border-zinc-200">
                <table className="w-full min-w-[420px] text-sm">
                  <thead className="bg-zinc-50 text-xs text-zinc-500">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium" />
                      {(["none", "read", "write"] as const).map((l) => (
                        <th key={l} className="w-20 px-2 py-2 font-medium">
                          {t(lang, `common.${l}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {roles.page_codes.map((p) => {
                      const cur = editing?.pages[p] ?? "none";
                      return (
                        <tr key={p} className="border-t border-zinc-100">
                          <td className="px-3 py-1.5">{td(lang, `page.${p}`, p)}</td>
                          {(["none", "read", "write"] as const).map((l) => (
                            <td key={l} className="text-center">
                              <input
                                type="radio"
                                name={`page:${p}`}
                                value={l}
                                defaultChecked={cur === l}
                                aria-label={`${p} ${l}`}
                              />
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <div className="mb-2 text-sm font-medium">{t(lang, "roles.actions")}</div>
              <div className="grid gap-2 sm:grid-cols-2">
                {roles.action_codes.map((a) => (
                  <label key={a} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="action"
                      value={a}
                      defaultChecked={editing?.actions.includes(a)}
                    />
                    {td(lang, `action.${a}`, a)}
                  </label>
                ))}
              </div>
            </div>
          </FormCard>
          {editing && (
            <div className="mt-6 border-t border-zinc-200 pt-4">
              <ActionDialog
                action={deleteRoleAction}
                hidden={{ lang, id: editing.id }}
                label={t(lang, "roles.delete")}
                text={t(lang, "roles.delete.confirm")}
                variant="danger"
                {...common}
              />
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
