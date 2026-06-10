"use client";

import { useState } from "react";
import type { FieldDef, FieldType } from "@/types/collection";

const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
  { value: "select", label: "Select" },
  { value: "rating", label: "Rating" },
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
        <div key={f.key} className="border rounded-lg p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-medium">{f.label}</span>
              <span className="ml-2 text-xs text-gray-500">
                {FIELD_TYPES.find((t) => t.value === f.type)?.label}
              </span>
            </div>
            <button
              onClick={() => removeField(f.key)}
              className="text-sm text-red-500 hover:text-red-700"
            >
              Remove
            </button>
          </div>
          {f.type === "select" && (
            <input
              className="border rounded px-2 py-1 text-sm"
              placeholder="Options, comma-separated, e.g. Economy, Business, First"
              defaultValue={f.options?.join(", ")}
              onBlur={(e) => updateOptions(f.key, e.target.value)}
            />
          )}
        </div>
      ))}

      {/* Add new field */}
      <div className="flex gap-2">
        <input
          className="border rounded px-3 py-2 flex-1"
          placeholder="Field name, e.g. Airline"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addField()}
        />
        <select
          className="border rounded px-2"
          value={newType}
          onChange={(e) => setNewType(e.target.value as FieldType)}
        >
          {FIELD_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <button
          onClick={addField}
          className="bg-black text-white rounded px-4 py-2 hover:bg-gray-800"
        >
          Add
        </button>
      </div>
    </div>
  );
}