"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteEntry, updateEntry } from "@/app/actions/entries";
import { FieldInput } from "@/components/DynamicEntryForm";
import type { FieldDef } from "@/types/collection";
import { useT } from "@/lib/i18n/client";

interface Props {
  collectionId: string;
  entry: {
    id: string;
    data: Record<string, unknown>;
  };
  fields: FieldDef[];
}

export default function EntryTableRow({ collectionId, entry, fields }: Props) {
  const router = useRouter();
  const t = useT();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Record<string, unknown>>(entry.data);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function setValue(key: string, value: unknown) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function cancelEdit() {
    setDraft(entry.data);
    setError("");
    setEditing(false);
  }

  async function saveEdit() {
    setSaving(true);
    setError("");
    const result = await updateEntry({
      collectionId,
      entryId: entry.id,
      data: draft,
    });
    if (result.error) {
      setError(result.error);
      setSaving(false);
      return;
    }
    setSaving(false);
    setEditing(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm(t("entries.confirmDelete"))) return;
    await deleteEntry({ entryId: entry.id, collectionId });
    router.refresh();
  }

  return (
    <>
      <tr
        className="entry-row transition-colors"
        style={{ borderTop: "1px solid var(--border)" }}
      >
        {fields.map((field) => (
          <td key={field.key} className="px-4 py-3 align-middle">
            {renderCell(entry.data[field.key], field)}
          </td>
        ))}
        <td className="px-4 py-3 align-middle">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditing((value) => !value)}
              className="text-xs text-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
            >
              {editing ? t("entries.close") : t("entries.edit")}
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="text-xs text-orange-400 hover:text-red-700 cursor-pointer"
            >
              {t("common.delete")}
            </button>
          </div>
        </td>
      </tr>

      {editing && (
        <tr style={{ borderTop: "1px solid var(--border)" }}>
          <td colSpan={fields.length + 1} className="px-4 py-4">
            <div
              className="rounded-lg p-4"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fields.map((field) => (
                  <FieldInput
                    key={field.key}
                    field={field}
                    value={draft[field.key]}
                    onChange={(value) => setValue(field.key, value)}
                  />
                ))}
              </div>

              {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={saveEdit}
                  disabled={saving}
                  className="btn-primary"
                >
                  {saving ? t("common.saving") : t("entries.saveChanges")}
                </button>
                <button
                  type="button"
                  onClick={cancelEdit}
                  disabled={saving}
                  className="text-sm text-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer disabled:opacity-50"
                >
                  {t("common.cancel")}
                </button>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function renderCell(value: unknown, field: FieldDef): string {
  if (value === undefined || value === null) return "-";
  if (field.type === "rating") return "★".repeat(value as number);
  if (field.type === "location") {
    const v = value as { label?: string };
    return v.label ?? "-";
  }
  return String(value);
}
