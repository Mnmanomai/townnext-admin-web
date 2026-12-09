"use client";

import type { Lang } from "@/lib/shared";
import { Eye } from "lucide-react";
import { useState, useTransition } from "react";
import { showContactAction, type Contact } from "@/app/[lang]/(console)/actions";

/** Masked values with a "Show" button; every show is audited by the API (S1-00 §4.6). */
export function ContactReveal({
  lang,
  id,
  masked,
  canShow,
  labels,
}: {
  lang: Lang;
  id: number;
  masked: { email: string; phone: string; channels: number };
  canShow: boolean;
  labels: { email: string; phone: string; channels: string; show: string; logged: string };
}) {
  const [full, setFull] = useState<Contact | null>(null);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();

  const show = () =>
    start(async () => {
      const r = await showContactAction(lang, id);
      if ("error" in r) setErr(r.error);
      else setFull(r);
    });

  return (
    <div className="space-y-2 text-sm">
      <Row label={labels.email} value={full ? full.email : masked.email} />
      <Row label={labels.phone} value={full ? full.phone_display || full.phone : masked.phone} />
      <Row
        label={labels.channels}
        value={
          full
            ? full.contact_channels.map((c) => `${c.type}: ${c.value}`).join(", ") || "—"
            : `${masked.channels}`
        }
      />
      {canShow && !full && (
        <button
          onClick={show}
          disabled={pending}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline"
        >
          <Eye className="size-4" aria-hidden /> {labels.show}
        </button>
      )}
      {canShow && <p className="text-xs text-zinc-500">{labels.logged}</p>}
      {err && <p className="text-xs text-red-600">{err}</p>}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="w-28 shrink-0 text-zinc-500">{label}</span>
      <span className="min-w-0 break-words">{value}</span>
    </div>
  );
}
