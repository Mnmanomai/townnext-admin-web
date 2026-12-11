import type { Lang } from "@/lib/shared";
import { X } from "lucide-react";
import Link from "next/link";
import { ActionDialog } from "@/components/ActionDialog";
import { AddAgent } from "@/components/agents/AddAgent";
import { ContactReveal } from "@/components/ContactReveal";
import {
  Badge,
  Card,
  Field,
  LinkButton,
  PageHeader,
  statusTone,
  TextArea,
  cx,
} from "@/components/ui";
import {
  agentAction,
  editContactAction,
  resetPasswordAction,
} from "@/app/[lang]/(console)/actions";
import { fmtDate } from "@/lib/format";
import { t, td, tf } from "@/lib/i18n";
import { adminFetch, can, getMe, level } from "@/lib/session";
import type { ListMeta } from "@/lib/shared/server";
import { ResetPasswordFields } from "./ResetPasswordFields";

type Agent = {
  id: number;
  public_id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  kind: string;
  company: string;
  created_at: string;
};
type Detail = Agent & {
  email_verified_at: string | null;
  phone_verified_at: string | null;
  provider: string;
  reject_reason: string;
  approved_at: string | null;
  contact_channel_count: number;
  asset_counts: Record<string, number>;
};
type Log = {
  id: number;
  action: string;
  actor_type: string;
  actor_name: string;
  details: Record<string, unknown>;
  created_at: string;
};

const errTexts = (lang: Lang) => ({
  reason_length: t(lang, "err.reason_length"),
  required: t(lang, "err.required"),
  invalid_email: t(lang, "err.invalid_email"),
  name_length: t(lang, "err.name_length"),
  invalid_thai_mobile: t(lang, "err.invalid_thai_mobile"),
  invalid_channel: t(lang, "err.invalid_channel"),
});

export type Search = {
  q?: string;
  status?: string;
  kind?: string;
  page?: string;
  id?: string;
  tab?: string;
};

const STATUSES = [
  "pending_verification",
  "pending_interview",
  "pending_approval",
  "rejected",
  "active",
  "suspended",
  "disabled",
  "terminated",
  "closed",
];

export async function AgentsView({
  lang,
  sp,
  mode,
}: {
  lang: Lang;
  sp: Search;
  mode: "all" | "pending";
}) {
  const me = await getMe(lang);
  const base = `/${lang}/${mode === "all" ? "agents" : "pending"}`;
  const qs = new URLSearchParams();
  if (mode === "pending") qs.set("status", "pending_approval");
  else {
    if (sp.q) qs.set("q", sp.q);
    if (sp.status) qs.set("status", sp.status);
    if (sp.kind) qs.set("kind", sp.kind);
  }
  qs.set("page", sp.page ?? "1");
  qs.set("page_size", "20");
  const res = await adminFetch<Agent[]>(lang, `/v1/admin/agents?${qs}`);
  const list = res.data;
  const meta = res.meta as ListMeta;
  const pages = Math.max(1, Math.ceil(meta.total / meta.page_size));

  const link = (over: Partial<Search>) => {
    const p = new URLSearchParams();
    const all = { ...sp, ...over };
    for (const [k, v] of Object.entries(all)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `${base}?${s}` : base;
  };
  const canDecide =
    can(me, "approve_reject") && (level(me, "AD-02") === "write" || level(me, "AD-01") === "write");
  const canOpen = level(me, "AD-01") !== "none";
  const common = { cancelLabel: t(lang, "common.cancel"), confirmLabel: t(lang, "common.confirm") };
  const errText = errTexts(lang);

  return (
    <div className="flex gap-6">
      <div className="min-w-0 flex-1">
        <PageHeader
          title={t(lang, mode === "all" ? "agents.title" : "agents.pending.title")}
          sub={mode === "pending" ? t(lang, "agents.pending.sub") : undefined}
          actions={
            mode === "all" && level(me, "AD-01") === "write" ? (
              <AddAgent
                lang={lang}
                errText={errText}
                tx={{
                  add: t(lang, "agents.create"),
                  name: t(lang, "agents.create.name"),
                  phone: t(lang, "agents.create.phone"),
                  email: t(lang, "agents.create.email"),
                  hint: t(lang, "agents.create.hint"),
                  done: t(lang, "agents.create.done"),
                  smsFailed: t(lang, "agents.create.smsFailed"),
                  cancel: t(lang, "common.cancel"),
                  save: t(lang, "common.save"),
                  close: t(lang, "common.close"),
                }}
              />
            ) : undefined
          }
        />
        {mode === "all" && (
          <form className="mb-4 flex flex-wrap items-end gap-2" action={base}>
            <input
              name="q"
              defaultValue={sp.q}
              placeholder={t(lang, "agents.search")}
              className="h-9 min-w-0 flex-1 basis-48 rounded-md border border-zinc-200 bg-white px-3 text-sm"
            />
            <select
              name="status"
              defaultValue={sp.status ?? ""}
              aria-label={t(lang, "agents.filter.status")}
              className="h-9 rounded-md border border-zinc-200 bg-white px-2 text-sm"
            >
              <option value="">
                {t(lang, "agents.filter.status")}: {t(lang, "common.all")}
              </option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {td(lang, `status.${s}`)}
                </option>
              ))}
            </select>
            <select
              name="kind"
              defaultValue={sp.kind ?? ""}
              aria-label={t(lang, "agents.filter.kind")}
              className="h-9 rounded-md border border-zinc-200 bg-white px-2 text-sm"
            >
              <option value="">
                {t(lang, "agents.filter.kind")}: {t(lang, "common.all")}
              </option>
              <option value="standalone">{t(lang, "kind.standalone")}</option>
              <option value="company">{t(lang, "kind.company")}</option>
            </select>
            <button className="h-9 rounded-md bg-brand px-4 text-sm font-medium text-white hover:bg-brand-strong">
              {t(lang, "common.search")}
            </button>
          </form>
        )}

        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-left text-xs text-zinc-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">{t(lang, "agents.col.name")}</th>
                <th className="px-4 py-2.5 font-medium">{t(lang, "agents.col.number")}</th>
                <th className="px-4 py-2.5 font-medium">{t(lang, "agents.col.status")}</th>
                <th className="px-4 py-2.5 font-medium">{t(lang, "agents.col.contact")}</th>
                <th className="px-4 py-2.5 font-medium">{t(lang, "agents.col.created")}</th>
                {mode === "pending" && canDecide && <th className="px-4 py-2.5" />}
              </tr>
            </thead>
            <tbody>
              {list.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-zinc-500">
                    {t(lang, "common.empty")}
                  </td>
                </tr>
              )}
              {list.map((a) => (
                <tr
                  key={a.id}
                  className={cx(
                    "border-b border-zinc-100 last:border-0",
                    String(a.id) === sp.id && "bg-zinc-50",
                  )}
                >
                  <td className="px-4 py-2.5">
                    {canOpen ? (
                      <Link
                        href={link({ id: String(a.id), tab: undefined })}
                        className="font-medium hover:underline"
                      >
                        {a.name}
                      </Link>
                    ) : (
                      <span className="font-medium">{a.name}</span>
                    )}
                    <div className="text-xs text-zinc-500">
                      {a.kind ? td(lang, `kind.${a.kind}`) : "—"}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 tabular-nums text-zinc-600">{a.id}</td>
                  <td className="px-4 py-2.5">
                    <Badge tone={statusTone[a.status]}>{td(lang, `status.${a.status}`)}</Badge>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-zinc-600">
                    <div>{a.phone}</div>
                    <div>{a.email}</div>
                  </td>
                  <td className="px-4 py-2.5 text-zinc-600">{fmtDate(lang, a.created_at)}</td>
                  {mode === "pending" && canDecide && (
                    <td className="px-4 py-2.5">
                      <div className="flex justify-end gap-2">
                        <ActionDialog
                          action={agentAction}
                          hidden={{ lang, id: a.id, op: "approve" }}
                          label={t(lang, "act.approve")}
                          text={t(lang, "act.approve.confirm")}
                          variant="primary"
                          small
                          {...common}
                        />
                        <ActionDialog
                          action={agentAction}
                          hidden={{ lang, id: a.id, op: "reject" }}
                          label={t(lang, "act.reject")}
                          text={t(lang, "act.reject.confirm")}
                          reasonLabel={t(lang, "common.reason")}
                          variant="outline"
                          confirmVariant="danger"
                          errTexts={errText}
                          small
                          {...common}
                        />
                      </div>
                    </td>
                  )}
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
      {sp.id && canOpen && (
        <AgentPanel
          lang={lang}
          id={Number(sp.id)}
          tab={sp.tab ?? "overview"}
          link={link}
          close={link({ id: undefined, tab: undefined })}
        />
      )}
    </div>
  );
}

async function AgentPanel({
  lang,
  id,
  tab,
  link,
  close,
}: {
  lang: Lang;
  id: number;
  tab: string;
  link: (o: Partial<Search>) => string;
  close: string;
}) {
  const me = await getMe(lang);
  const a = (await adminFetch<Detail>(lang, `/v1/admin/agents/${id}`)).data;
  const w01 = level(me, "AD-01") === "write";
  const canDecide = can(me, "approve_reject") && (w01 || level(me, "AD-02") === "write");
  const canSuspend = w01 && can(me, "suspend");
  const canContact = can(me, "show_full_contact");
  const common = { cancelLabel: t(lang, "common.cancel"), confirmLabel: t(lang, "common.confirm") };
  const errText = errTexts(lang);
  const tabs = [
    ["overview", t(lang, "panel.overview")],
    ["assets", t(lang, "panel.assets")],
    ["logs", t(lang, "panel.logs")],
  ];
  const logs =
    tab === "logs"
      ? (await adminFetch<Log[]>(lang, `/v1/admin/agents/${id}/logs?page_size=50`)).data
      : [];

  return (
    <aside className="fixed inset-0 z-40 overflow-y-auto bg-white p-5 lg:sticky lg:top-8 lg:inset-auto lg:z-auto lg:h-[calc(100dvh-4rem)] lg:w-[420px] lg:shrink-0 lg:rounded-xl lg:border lg:border-zinc-200">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{a.name}</h2>
          <div className="mt-1 flex items-center gap-2 text-xs text-zinc-500">
            <span>#{a.id}</span>
            <Badge tone={statusTone[a.status]}>{td(lang, `status.${a.status}`)}</Badge>
          </div>
        </div>
        <Link
          href={close}
          aria-label={t(lang, "common.close")}
          className="rounded-md p-1 hover:bg-zinc-100"
        >
          <X className="size-5" />
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {a.status === "pending_approval" && canDecide && (
          <>
            <ActionDialog
              action={agentAction}
              hidden={{ lang, id, op: "approve" }}
              label={t(lang, "act.approve")}
              text={t(lang, "act.approve.confirm")}
              variant="primary"
              {...common}
            />
            <ActionDialog
              action={agentAction}
              hidden={{ lang, id, op: "reject" }}
              label={t(lang, "act.reject")}
              text={t(lang, "act.reject.confirm")}
              reasonLabel={t(lang, "common.reason")}
              confirmVariant="danger"
              errTexts={errText}
              {...common}
            />
          </>
        )}
        {a.status === "active" && canSuspend && (
          <ActionDialog
            action={agentAction}
            hidden={{ lang, id, op: "suspend" }}
            label={t(lang, "act.suspend")}
            text={t(lang, "act.suspend.confirm")}
            reasonLabel={t(lang, "common.reason")}
            confirmVariant="danger"
            errTexts={errText}
            {...common}
          />
        )}
        {a.status === "suspended" && canSuspend && (
          <ActionDialog
            action={agentAction}
            hidden={{ lang, id, op: "unsuspend" }}
            label={t(lang, "act.unsuspend")}
            text={t(lang, "act.unsuspend.confirm")}
            {...common}
          />
        )}
        {w01 && canContact && (
          <>
            <ActionDialog
              action={editContactAction}
              hidden={{ lang, id }}
              label={t(lang, "act.edit_contact")}
              text={t(lang, "act.edit.hint")}
              reasonLabel={t(lang, "common.reason")}
              errTexts={errText}
              {...common}
            >
              <p className="text-xs text-zinc-500">{t(lang, "act.edit.empty")}</p>
              <Field
                label={t(lang, "panel.email")}
                name="email"
                type="email"
                placeholder={a.email}
              />
              <Field
                label={t(lang, "panel.phone")}
                name="phone"
                inputMode="tel"
                placeholder={a.phone}
              />
              <TextArea
                label={t(lang, "panel.channels")}
                name="channels"
                placeholder="line: @myid"
              />
            </ActionDialog>
            <ActionDialog
              action={resetPasswordAction}
              hidden={{ lang, id }}
              label={t(lang, "act.reset_password")}
              text={t(lang, "act.reset.confirm")}
              confirmVariant="danger"
              {...common}
            >
              <ResetPasswordFields
                typedLabel={t(lang, "act.reset.typed")}
                passwordLabel={t(lang, "act.reset.password")}
              />
            </ActionDialog>
          </>
        )}
      </div>

      <div className="mt-5 flex gap-1 border-b border-zinc-200">
        {tabs.map(([k, label]) => (
          <Link
            key={k}
            href={link({ id: String(id), tab: k })}
            className={cx(
              "-mb-px border-b-2 px-3 py-2 text-sm",
              tab === k
                ? "border-brand font-medium"
                : "border-transparent text-zinc-500 hover:text-zinc-900",
            )}
          >
            {label}
          </Link>
        ))}
      </div>

      {tab === "overview" && (
        <div className="mt-4 space-y-5">
          <Card className="p-4">
            <div className="mb-3 text-sm font-medium">{t(lang, "panel.contact")}</div>
            <ContactReveal
              lang={lang}
              id={id}
              masked={{ email: a.email, phone: a.phone, channels: a.contact_channel_count }}
              canShow={canContact}
              labels={{
                email: t(lang, "panel.email"),
                phone: t(lang, "panel.phone"),
                channels: t(lang, "panel.channels"),
                show: t(lang, "panel.show"),
                logged: t(lang, "panel.shown_logged"),
              }}
            />
          </Card>
          <dl className="grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
            <dt className="text-zinc-500">{t(lang, "panel.public_id")}</dt>
            <dd className="font-mono text-xs">{a.public_id}</dd>
            <dt className="text-zinc-500">{t(lang, "agents.col.kind")}</dt>
            <dd>{a.kind ? td(lang, `kind.${a.kind}`) : "—"}</dd>
            <dt className="text-zinc-500">{t(lang, "panel.company")}</dt>
            <dd>{a.company || "—"}</dd>
            <dt className="text-zinc-500">{t(lang, "panel.provider")}</dt>
            <dd>{a.provider || "—"}</dd>
            <dt className="text-zinc-500">{t(lang, "panel.email")}</dt>
            <dd>
              {a.email_verified_at
                ? `${t(lang, "panel.verified")} ${fmtDate(lang, a.email_verified_at)}`
                : "—"}
            </dd>
            <dt className="text-zinc-500">{t(lang, "panel.phone")}</dt>
            <dd>
              {a.phone_verified_at
                ? `${t(lang, "panel.verified")} ${fmtDate(lang, a.phone_verified_at)}`
                : "—"}
            </dd>
            <dt className="text-zinc-500">{t(lang, "panel.created")}</dt>
            <dd>{fmtDate(lang, a.created_at, true)}</dd>
            <dt className="text-zinc-500">{t(lang, "panel.approved")}</dt>
            <dd>{fmtDate(lang, a.approved_at, true)}</dd>
            {a.reject_reason && (
              <>
                <dt className="text-zinc-500">{t(lang, "panel.reject_reason")}</dt>
                <dd>{a.reject_reason}</dd>
              </>
            )}
          </dl>
        </div>
      )}

      {tab === "assets" && (
        <div className="mt-4 text-sm text-zinc-600">
          <div className="mb-2 font-medium text-zinc-900">{t(lang, "panel.asset_counts")}</div>
          {Object.keys(a.asset_counts).length === 0 ? (
            <p>{t(lang, "panel.no_assets")}</p>
          ) : (
            <ul>
              {Object.entries(a.asset_counts).map(([s, n]) => (
                <li key={s}>
                  {s}: {n}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === "logs" && (
        <ol className="mt-4 space-y-3">
          {logs.length === 0 && <li className="text-sm text-zinc-500">{t(lang, "logs.empty")}</li>}
          {logs.map((l) => (
            <li key={l.id} className="rounded-lg border border-zinc-200 p-3 text-sm">
              <div className="flex justify-between gap-2">
                <span className="font-medium">{l.action}</span>
                <span className="text-xs text-zinc-500">{fmtDate(lang, l.created_at, true)}</span>
              </div>
              <div className="text-xs text-zinc-500">
                {tf(lang, "logs.by", { name: l.actor_name || l.actor_type })}
              </div>
              {l.details && Object.keys(l.details).length > 0 && (
                <pre className="mt-1.5 overflow-x-auto rounded bg-zinc-50 p-2 text-xs whitespace-pre-wrap text-zinc-700">
                  {JSON.stringify(l.details, null, 1)}
                </pre>
              )}
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
}
