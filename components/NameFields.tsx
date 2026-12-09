import { Field } from "./ui";

export function NameFields({
  labels,
  value,
  prefix = "name",
  required = true,
}: {
  labels: { th: string; en: string };
  value?: { th: string; en: string } | null;
  prefix?: string;
  required?: boolean;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field
        label={labels.th}
        name={`${prefix}_th`}
        defaultValue={value?.th}
        required={required}
        maxLength={150}
      />
      <Field
        label={labels.en}
        name={`${prefix}_en`}
        defaultValue={value?.en}
        required={required}
        maxLength={150}
      />
    </div>
  );
}
