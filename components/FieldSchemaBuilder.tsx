"use client";

import { useState } from "react";
import type { FieldDef, FieldType } from "@/types/collection";
import type { MessageKey } from "@/lib/i18n";
import { useT } from "@/lib/i18n/client";

const FIELD_TYPES: { value: FieldType; label: MessageKey }[] = [
  { value: "text", label: "fieldType.text" },
  { value: "number", label: "fieldType.number" },
  { value: "date", label: "fieldType.date" },
  { value: "select", label: "fieldType.select" },
  { value: "rating", label: "fieldType.rating" },
  { value: "location", label: "fieldType.location" },
];

// Convert any label (incl. non-English) into a valid, unique key.
// "Airline" -> "airline", "航空公司" -> "field_1"
function labelToKey(label: string, existingKeys: string[]): string {
  let base = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  if (!base) base = "field";
  let key = base;
  let i = 1;
  while (existingKeys.includes(key)) {
    key = `${base}_${i++}`;
  }
  return key;
}

interface Props {
  fields: FieldDef[];
  onChange: (fields: FieldDef[]) => void;
}

export default function FieldSchemaBuilder({ fields, onChange }: Props) {
  const t = useT();
  const [newLabel, setNewLabel] = useState("");
  const [newType, setNewType] = useState<FieldType>("text");

  function addField() {
    if (!newLabel.trim()) return;
    const key = labelToKey(
      newLabel,
      fields.map((f) => f.key)
    );
    const field: FieldDef = {
      key,
      label: newLabel.trim(),
      type: newType,
      ...(newType === "select" ? { options: [] } : {}),
    };
    onChange([...fields, field]);
    setNewLabel("");
  }

  function removeField(key: string) {
    onChange(fields.filter((f) => f.key !== key));
  }

  function updateOptions(key: string, raw: string) {
    onChange(
      fields.map((f) =>
        f.key === key
          ? {
              ...f,
              options: raw
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            }
          : f
      )
    );
  }

  return (
    <div className="space-y-3">
      {/* Existing fields */}
      {fields.map((f) => (
        <div key={f.key} className="bg-[var(--card)] rounded-xl p-3 flex flex-col gap-2" style={{ border: "1px solid var(--border)" }}>
          <div className="flex items-center justify-between">
            <div>
              <span className="font-medium text-sm" style={{ color: "var(--foreground)" }}>{f.label}</span>
              <span className="ml-2 text-xs" style={{ color: "var(--muted)" }}>
                {t(FIELD_TYPES.find((ft) => ft.value === f.type)?.label ?? "fieldType.text")}
              </span>
            </div>
            <button
              onClick={() => removeField(f.key)}
              className="text-xs text-red-400 hover:text-red-600 transition-colors"
            >
              {t("common.remove")}
            </button>
          </div>
          {f.type === "select" && (
            <input
              className="px-2 py-1 text-sm"
              placeholder={t("fields.optionsPlaceholder")}
              defaultValue={f.options?.join(", ")}
              onBlur={(e) => updateOptions(f.key, e.target.value)}
            />
          )}
        </div>
      ))}

      {/* Add new field */}
      <div className="flex gap-2">
        <input
          className="px-3 py-2 flex-1 text-sm"
          placeholder={t("fields.namePlaceholder")}
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addField()}
        />
        <select
          className="px-2 text-sm"
          value={newType}
          onChange={(e) => setNewType(e.target.value as FieldType)}
        >
          {FIELD_TYPES.map((ft) => (
            <option key={ft.value} value={ft.value}>
              {t(ft.label)}
            </option>
          ))}
        </select>
        <button
          onClick={addField}
          className="btn-primary cursor-pointer"
        >
          {t("common.add")}
        </button>
      </div>
    </div>
  );
}