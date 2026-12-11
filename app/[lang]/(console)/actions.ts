"use server";

import { isLang, type Lang } from "@/lib/shared";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { errorState, str, type FormState } from "@/lib/form";
import { adminFetch, clearSession } from "@/lib/session";

const langOf = (fd: FormData): Lang => {
  const l = str(fd, "lang");
  return isLang(l) ? l : "th";
};

async function run(
  fd: FormData,
  fn: (lang: Lang) => Promise<FormState | void>,
): Promise<FormState> {
  const lang = langOf(fd);
  try {
    const out = await fn(lang);
    revalidatePath(`/${lang}`, "layout");
    return { ok: true, ...(out ?? {}) };
  } catch (error) {
    return errorState(error);
  }
}

export async function logoutAction(fd: FormData) {
  const lang = langOf(fd);
  try {
    await adminFetch(lang, "/v1/admin/logout", { method: "POST" });
  } catch {
    // the session is cleared below either way
  }
  await clearSession();
  redirect(`/${lang}/login`);
}

// ---- agents (AD-01, AD-02)

export async function agentAction(_: FormState, fd: FormData): Promise<FormState> {
  const id = Number(str(fd, "id"));
  const op = str(fd, "op");
  return run(fd, async (lang) => {
    if (!["approve", "reject", "suspend", "unsuspend"].includes(op)) throw new Error("bad op");
    await adminFetch(lang, `/v1/admin/agents/${id}/${op}`, {
      method: "POST",
      body: { reason: str(fd, "reason") },
    });
  });
}

export async function resetPasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const id = Number(str(fd, "id"));
  return run(fd, async (lang) => {
    const typed = str(fd, "mode") === "typed";
    await adminFetch(lang, `/v1/admin/agents/${id}/reset-password`, {
      method: "POST",
      body: typed
        ? { mode: "typed", password: String(fd.get("password") ?? "") }
        : { mode: "generate" },
    });
  });
}

export type Contact = {
  name: string;
  email: string;
  phone: string;
  phone_display: string;
  contact_channels: { type: string; value: string }[];
};

/** Full contact data; each call writes a view_contact audit row in the API. */
export async function showContactAction(
  lang: Lang,
  id: number,
): Promise<Contact | { error: string }> {
  try {
    return (await adminFetch<Contact>(lang, `/v1/admin/agents/${id}/contact`)).data;
  } catch (error) {
    return { error: errorState(error).message ?? "error" };
  }
}

export async function editContactAction(_: FormState, fd: FormData): Promise<FormState> {
  const id = Number(str(fd, "id"));
  return run(fd, async (lang) => {
    const body: Record<string, unknown> = { reason: str(fd, "reason") };
    // Empty fields mean "no change".
    if (str(fd, "email")) body.email = str(fd, "email");
    if (str(fd, "phone")) body.phone = str(fd, "phone");
    const channels = str(fd, "channels");
    if (channels) {
      body.contact_channels = channels
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => {
          const i = l.indexOf(":");
          return i < 0
            ? { type: "other", value: l }
            : { type: l.slice(0, i).trim(), value: l.slice(i + 1).trim() };
        });
    }
    await adminFetch(lang, `/v1/admin/agents/${id}/contact`, { method: "PATCH", body });
  });
}

// ---- settings (AD-03)

export async function settingsAction(_: FormState, fd: FormData): Promise<FormState> {
  return run(fd, async (lang) => {
    const msg = str(fd, "maintenance_message");
    await adminFetch(lang, "/v1/admin/settings", {
      method: "PATCH",
      body: {
        agent_approval_enabled: fd.get("agent_approval_enabled") === "on",
        company_approval_enabled: fd.get("company_approval_enabled") === "on",
        asset_approval_enabled: fd.get("asset_approval_enabled") === "on",
        companies_enabled: fd.get("companies_enabled") === "on",
        maintenance_message: msg === "" ? null : msg,
      },
    });
  });
}

// ---- my account (AD-04)

export async function myPasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  return run(fd, async (lang) => {
    await adminFetch(lang, "/v1/admin/me/password", {
      method: "POST",
      body: {
        current_password: String(fd.get("current_password") ?? ""),
        new_password: String(fd.get("new_password") ?? ""),
      },
    });
  });
}

// ---- admins and roles (AD-20)

export async function createAdminAction(_: FormState, fd: FormData): Promise<FormState> {
  return run(fd, async (lang) => {
    const r = await adminFetch<{ id: number; one_time_password: string }>(
      lang,
      "/v1/admin/admins",
      {
        method: "POST",
        body: {
          email: str(fd, "email"),
          name: str(fd, "name"),
          role_id: Number(str(fd, "role_id")),
        },
      },
    );
    return { data: { password: r.data.one_time_password } };
  });
}

/** Create agent (UC-002, D-095): the password goes to the agent by SMS; the admin never sees it. */
export async function createAgentAction(_: FormState, fd: FormData): Promise<FormState> {
  return run(fd, async (lang) => {
    const r = await adminFetch<{ id: number; sms_sent: boolean }>(lang, "/v1/admin/agents", {
      method: "POST",
      body: { name: str(fd, "name"), phone: str(fd, "phone"), email: str(fd, "email") },
    });
    return { data: { sms_sent: String(r.data.sms_sent) } };
  });
}

export async function updateAdminAction(_: FormState, fd: FormData): Promise<FormState> {
  const id = Number(str(fd, "id"));
  return run(fd, async (lang) => {
    const body: Record<string, unknown> = { name: str(fd, "name") };
    if (fd.get("role_id")) body.role_id = Number(str(fd, "role_id"));
    await adminFetch(lang, `/v1/admin/admins/${id}`, { method: "PATCH", body });
  });
}

export async function adminOpAction(_: FormState, fd: FormData): Promise<FormState> {
  const id = Number(str(fd, "id"));
  const op = str(fd, "op");
  return run(fd, async (lang) => {
    if (!["disable", "enable", "reset-2fa"].includes(op)) throw new Error("bad op");
    await adminFetch(lang, `/v1/admin/admins/${id}/${op}`, { method: "POST" });
  });
}

export async function saveRoleAction(_: FormState, fd: FormData): Promise<FormState> {
  const id = str(fd, "id");
  const pages: Record<string, string> = {};
  for (const [k, v] of fd.entries()) {
    if (k.startsWith("page:") && v !== "none") pages[k.slice(5)] = String(v);
  }
  const body = {
    name: str(fd, "name"),
    description: str(fd, "description"),
    pages,
    actions: fd.getAll("action").map(String),
  };
  return run(fd, async (lang) => {
    if (id) await adminFetch(lang, `/v1/admin/roles/${id}`, { method: "PUT", body });
    else await adminFetch(lang, "/v1/admin/roles", { method: "POST", body });
  });
}

export async function deleteRoleAction(_: FormState, fd: FormData): Promise<FormState> {
  const id = Number(str(fd, "id"));
  return run(fd, async (lang) => {
    await adminFetch(lang, `/v1/admin/roles/${id}`, { method: "DELETE" });
  });
}
