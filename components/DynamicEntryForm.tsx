"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createEntry } from "@/app/actions/entries";
import type { FieldDef } from "@/types/collection";
import LocationInput from "@/components/LocationInput";
import type { LocationValue } from "@/types/collection";
import { useT } from "@/lib/i18n/client";

interface Props {
  collectionId: string;
  fields: FieldDef[];
}

export default function DynamicEntryForm({ collectionId, fields }: Props) {
  const router = useRouter();
  const t = useT();
  const [data, setData] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function setValue(key: string, value: unknown) {
    setData((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit() {
    setSaving(true);
    setError("");
    const result = await createEntry({ collectionId, data });
    if (result.error) {
      setError(result.error);
      setSaving(false);
      return;
    }
    setData({}); // reset form for quick consecutive entries
    setSaving(false);
    router.refresh();
  }

  return (
    <div className="bg-[var(--card)] rounded-2xl p-5 space-y-4" style={{ border: "1px solid var(--border)" }}>
      <h2 className="font-display text-lg font-semibold" style={{ color: "var(--foreground)" }}>{t("entries.addTitle")}</h2>

      {fields.map((f) => (
        <FieldInput
          key={f.key}
          field={f}
          value={data[f.key]}
          onChange={(v) => setValue(f.key, v)}
        />
      ))}

      {error && <p className="text-sm text-red-500">{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={saving}
        className="btn-primary"
      >
        {saving ? t("common.saving") : t("common.add")}
      </button>
    </div>
  );
}

// Renders the right input control for a given field type.
// This switch is the heart of the dynamic form.
export function FieldInput({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const t = useT();
  const base = "mt-1 rounded-lg px-3 py-2 w-full bg-[var(--card)] transition-colors";

  switch (field.type) {
    case "text":
      return (
        <label className="block">
          <span className="text-sm font-medium">{field.label}</span>
          <input
            className={base}
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
          />
        </label>
      );

    case "number":
      return (
        <label className="block">
          <span className="text-sm font-medium">{field.label}</span>
          <input
            type="number"
            className={base}
            value={(value as number) ?? ""}
            onChange={(e) =>
              onChange(e.target.value === "" ? "" : Number(e.target.value))
            }
          />
        </label>
      );

    case "date":
      return (
        <label className="block">
          <span className="text-sm font-medium">{field.label}</span>
          <input
            type="date"
            className={base}
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
          />
        </label>
      );
    
    case "location":
      return (
        <div>
          <span className="text-sm font-medium">{field.label}</span>
          <LocationInput
            value={value as LocationValue | undefined}
            onChange={(v) => onChange(v)}
          />
        </div>
      );

    case "select":
      return (
        <label className="block">
          <span className="text-sm font-medium">{field.label}</span>
          <select
            className={base}
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
          >
            <option value="">{t("entries.selectPlaceholder")}</option>
            {field.options?.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      );

    case "rating":
      return (
        <div>
          <span className="text-sm font-medium">{field.label}</span>
          <div className="mt-1 flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onChange(n === value ? null : n)}
                className={`text-2xl ${
                  (value as number) >= n ? "text-yellow-400" : "text-[var(--border)]"
                }`}
              >
                ★
              </button>
            ))}
          </div>
        </div>
      );

    default:
      return null;
  }
}
