"use client";

import { useState } from "react";
import { Field } from "@/components/ui";

export function ResetPasswordFields({
  typedLabel,
  passwordLabel,
}: {
  typedLabel: string;
  passwordLabel: string;
}) {
  const [typed, setTyped] = useState(false);
  return (
    <div className="space-y-3">
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="mode"
          value="typed"
          checked={typed}
          onChange={(e) => setTyped(e.target.checked)}
        />
        {typedLabel}
      </label>
      {typed && (
        <Field
          label={passwordLabel}
          name="password"
          type="password"
          minLength={8}
          maxLength={72}
          required
          autoComplete="new-password"
        />
      )}
    </div>
  );
}
