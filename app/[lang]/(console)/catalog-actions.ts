"use server";

import { isLang, type Lang } from "@/lib/shared";
import { revalidatePath } from "next/cache";
import { errorState, str, type FormState } from "@/lib/form";
import { adminFetch } from "@/lib/session";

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

const name = (fd: FormData, prefix = "name") => ({
  th: str(fd, `${prefix}_th`),
  en: str(fd, `${prefix}_en`),
});
const numOrNull = (v: string) => (v === "" ? null : Number(v));
const list = (v: string, sep: RegExp) =>
  v
    .split(sep)
    .map((x) => x.trim())
    .filter(Boolean);

export async function renamePlaceAction(_: FormState, fd: FormData): Promise<FormState> {
  return run(fd, async (lang) => {
    await adminFetch(lang, `/v1/admin/locations/${str(fd, "level")}/${str(fd, "id")}`, {
      method: "PATCH",
      body: { name: name(fd) },
    });
  });
}

export async function saveFacilityAction(_: FormState, fd: FormData): Promise<FormState> {
  const id = str(fd, "id");
  return run(fd, async (lang) => {
    const body = {
      code: str(fd, "code"),
      name: name(fd),
      icon: str(fd, "icon"),
      property_types: fd.getAll("property_types").map(String),
      sort_order: Number(str(fd, "sort_order") || "0"),
      active: fd.get("active") === "on",
    };
    if (id) await adminFetch(lang, `/v1/admin/facilities/${id}`, { method: "PATCH", body });
    else await adminFetch(lang, "/v1/admin/facilities", { method: "POST", body });
  });
}

function projectBody(fd: FormData) {
  const desc = name(fd, "description");
  const year = str(fd, "year_completed");
  return {
    name: name(fd),
    property_type: str(fd, "property_type"),
    extra_property_types: fd.getAll("extra_property_types").map(String),
    subdistrict_id: Number(str(fd, "subdistrict_id") || "0"),
    lat: Number(str(fd, "lat")),
    lng: Number(str(fd, "lng")),
    description: desc.th || desc.en ? desc : null,
    developer: str(fd, "developer"),
    developer_verified: fd.get("developer_verified") === "on",
    year_completed: numOrNull(year),
    year_kind: year ? str(fd, "year_kind") || "completed" : null,
    unit_types: list(str(fd, "unit_types"), /,/),
    source_urls: list(str(fd, "source_urls"), /\n/),
  };
}

export async function saveProjectAction(_: FormState, fd: FormData): Promise<FormState> {
  const id = str(fd, "id");
  return run(fd, async (lang) => {
    if (id) {
      await adminFetch(lang, `/v1/admin/projects/${id}`, {
        method: "PATCH",
        body: projectBody(fd),
      });
      return;
    }
    const r = await adminFetch<{ id: number }>(lang, "/v1/admin/projects", {
      method: "POST",
      body: projectBody(fd),
    });
    return { data: { id: String(r.data.id) } };
  });
}

export async function projectOpAction(_: FormState, fd: FormData): Promise<FormState> {
  const id = str(fd, "id");
  const op = str(fd, "op");
  return run(fd, async (lang) => {
    if (op === "merge") {
      await adminFetch(lang, `/v1/admin/projects/${id}/merge`, {
        method: "POST",
        body: { into_project_id: Number(str(fd, "into_project_id")) },
      });
    } else if (op === "confirm-developer") {
      await adminFetch(lang, `/v1/admin/projects/${id}/confirm-developer`, { method: "POST" });
    } else throw new Error("bad op");
  });
}

/** AD-16: create a project at the first pin and link the group, link to an existing one, or dismiss. */
export async function resolveRequestsAction(_: FormState, fd: FormData): Promise<FormState> {
  const ids = list(str(fd, "request_ids"), /,/).map(Number);
  const action = str(fd, "action");
  return run(fd, async (lang) => {
    let projectID = Number(str(fd, "project_id") || "0");
    if (action === "create") {
      const r = await adminFetch<{ id: number }>(lang, "/v1/admin/projects", {
        method: "POST",
        body: {
          name: name(fd),
          property_type: str(fd, "property_type"),
          lat: Number(str(fd, "lat")),
          lng: Number(str(fd, "lng")),
          subdistrict_id: 0,
        },
      });
      projectID = r.data.id;
    }
    await adminFetch(lang, "/v1/admin/project-requests/resolve", {
      method: "POST",
      body: { request_ids: ids, action, project_id: projectID },
    });
  });
}

export async function saveStationAction(_: FormState, fd: FormData): Promise<FormState> {
  const id = str(fd, "id");
  return run(fd, async (lang) => {
    const body = {
      line_id: Number(str(fd, "line_id")),
      code: str(fd, "code"),
      name: name(fd),
      lat: Number(str(fd, "lat")),
      lng: Number(str(fd, "lng")),
      active: fd.get("active") === "on",
    };
    if (id) await adminFetch(lang, `/v1/admin/stations/${id}`, { method: "PATCH", body });
    else await adminFetch(lang, "/v1/admin/stations", { method: "POST", body });
  });
}
